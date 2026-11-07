import nspell, { type NSpell } from 'nspell'

interface DictionaryData {
  aff: string
  dic: string
}

interface DictionaryResolution {
  id: string
  label: string
  packageName: string
  version?: string
  bundled: boolean
}

const BUNDLED_LOADERS: Record<string, () => Promise<{ default: DictionaryData }>> = {
  en: () => import('virtual:dictionary/en'),
  'en-gb': () => import('virtual:dictionary/en-gb'),
  fr: () => import('virtual:dictionary/fr'),
  de: () => import('virtual:dictionary/de'),
  es: () => import('virtual:dictionary/es'),
}

// These dictionaries are downloaded on first use and cached by the browser.
// Keeping them out of the bundle avoids shipping several megabytes of word
// lists for languages most users never select.
//
// Italian, Portuguese, and Hungarian are intentionally absent: their affix
// files make nspell compile for minutes or exhaust the JavaScript heap, which
// would freeze the editor. Those languages fall back to the browser's native
// spell checker instead.
const CDN_DICTIONARIES: Record<string, { packageName: string; version: string }> = {
  nl: { packageName: 'dictionary-nl', version: '2.0.0' },
  ru: { packageName: 'dictionary-ru', version: '3.0.0' },
  pl: { packageName: 'dictionary-pl', version: '2.0.0' },
  uk: { packageName: 'dictionary-uk', version: '4.0.0' },
  sv: { packageName: 'dictionary-sv', version: '4.0.0' },
  cs: { packageName: 'dictionary-cs', version: '4.0.0' },
  da: { packageName: 'dictionary-da', version: '6.0.0' },
  hu: { packageName: 'dictionary-hu', version: '3.0.0' },
  ro: { packageName: 'dictionary-ro', version: '3.0.0' },
  sk: { packageName: 'dictionary-sk', version: '2.0.0' },
  sl: { packageName: 'dictionary-sl', version: '3.0.0' },
  tr: { packageName: 'dictionary-tr', version: '2.0.0' },
  bg: { packageName: 'dictionary-bg', version: '2.0.0' },
}

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  'en-gb': 'English (United Kingdom)',
  fr: 'French',
  de: 'German',
  es: 'Spanish',
  nl: 'Dutch',
  ru: 'Russian',
  pl: 'Polish',
  uk: 'Ukrainian',
  sv: 'Swedish',
  cs: 'Czech',
  da: 'Danish',
  ro: 'Romanian',
  sk: 'Slovak',
  sl: 'Slovenian',
  tr: 'Turkish',
  bg: 'Bulgarian',
}

const DICTIONARY_CACHE = 'md-notepad-dictionaries-v1'
const CDN_BASE = 'https://cdn.jsdelivr.net/npm'

const checkerCache = new Map<string, Promise<NSpell>>()

export class DictionaryUnavailableError extends Error {
  languageTag: string

  constructor(languageTag: string) {
    super(`No dictionary is available for "${languageTag}".`)
    this.name = 'DictionaryUnavailableError'
    this.languageTag = languageTag
  }
}

/** Convert a BCP 47 tag to the lower-case form used by our lookup tables. */
export function languageKey(languageTag: string): string {
  return languageTag.trim().toLowerCase().replace(/_/g, '-')
}

export function resolveDictionary(languageTag: string): DictionaryResolution | null {
  const key = languageKey(languageTag)
  if (!key) return null

  if (BUNDLED_LOADERS[key]) {
    return {
      id: key,
      label: LANGUAGE_LABELS[key] ?? key,
      packageName: key,
      bundled: true,
    }
  }

  const base = key.split('-')[0]
  if (BUNDLED_LOADERS[base]) {
    return {
      id: base,
      label: LANGUAGE_LABELS[base] ?? base,
      packageName: base,
      bundled: true,
    }
  }

  const remote = CDN_DICTIONARIES[base]
  if (remote) {
    return {
      id: base,
      label: LANGUAGE_LABELS[base] ?? base,
      packageName: remote.packageName,
      version: remote.version,
      bundled: false,
    }
  }

  return null
}

export function dictionaryLabel(languageTag: string): string {
  return resolveDictionary(languageTag)?.label ?? languageTag
}

async function readCachedText(url: string): Promise<string> {
  let cache: Cache | null = null

  try {
    if ('caches' in globalThis) {
      cache = await caches.open(DICTIONARY_CACHE)
      const cached = await cache.match(url)
      if (cached) return cached.text()
    }
  } catch {
    // Cache Storage is unavailable (private mode, insecure context, ...).
    // Fetching still works, so continue without a cache.
  }

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to download dictionary (HTTP ${response.status}).`)
  }

  const text = await response.text()

  if (cache) {
    try {
      await cache.put(
        url,
        new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
      )
    } catch {
      // A full or disabled cache should never prevent spell checking.
    }
  }

  return text
}

async function loadBundledDictionary(id: string): Promise<DictionaryData> {
  const loader = BUNDLED_LOADERS[id]
  if (!loader) throw new DictionaryUnavailableError(id)
  const module = await loader()
  return module.default
}

async function loadRemoteDictionary(resolution: DictionaryResolution): Promise<DictionaryData> {
  const baseUrl = `${CDN_BASE}/${resolution.packageName}@${resolution.version}`
  const [aff, dic] = await Promise.all([
    readCachedText(`${baseUrl}/index.aff`),
    readCachedText(`${baseUrl}/index.dic`),
  ])
  return { aff, dic }
}

async function loadDictionaryData(resolution: DictionaryResolution): Promise<DictionaryData> {
  return resolution.bundled
    ? loadBundledDictionary(resolution.id)
    : loadRemoteDictionary(resolution)
}

/**
 * Load (and compile) the Hunspell dictionary for a language tag. Compiled
 * checkers are shared between editor and preview instances.
 */
export function loadSpellChecker(languageTag: string): Promise<NSpell> {
  const resolution = resolveDictionary(languageTag)
  if (!resolution) return Promise.reject(new DictionaryUnavailableError(languageTag))

  let checker = checkerCache.get(resolution.id)
  if (!checker) {
    checker = loadDictionaryData(resolution).then(({ aff, dic }) => nspell(aff, dic))
    checkerCache.set(resolution.id, checker)
    checker.catch(() => checkerCache.delete(resolution.id))
  }

  return checker
}
