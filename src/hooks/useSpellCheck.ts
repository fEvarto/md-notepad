import { useEffect, useMemo, useState } from 'react'
import type { NSpell } from 'nspell'
import { checkText, type Diagnostic } from '../spellcheck/checker'
import {
  DictionaryUnavailableError,
  loadSpellChecker,
  resolveDictionary,
} from '../spellcheck/dictionaries'

export type SpellCheckStatus = 'disabled' | 'loading' | 'ready' | 'unavailable' | 'error'

export interface SpellCheckResult {
  diagnostics: Diagnostic[]
  status: SpellCheckStatus
  dictionaryLabel: string | null
  error: string | null
}

interface LoadedChecker {
  language: string
  checker: NSpell
}

interface CheckResult {
  value: string
  language: string
  checker: NSpell | null
  diagnostics: Diagnostic[]
}

interface LoadError {
  language: string
  message: string
}

function describeLoadError(reason: unknown, label: string): string {
  if (reason instanceof DictionaryUnavailableError) return reason.message

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return `The ${label} dictionary could not be loaded while offline.`
  }

  if (reason instanceof Error && /fetch|network|download|HTTP/i.test(reason.message)) {
    return `The ${label} dictionary could not be downloaded. Check your connection and try again.`
  }

  return `The ${label} dictionary could not be loaded.`
}

export function useSpellCheck(
  value: string,
  enabled: boolean,
  languageTag: string
): SpellCheckResult {
  const resolution = useMemo(() => resolveDictionary(languageTag), [languageTag])
  const [loaded, setLoaded] = useState<LoadedChecker | null>(null)
  const [loadError, setLoadError] = useState<LoadError | null>(null)
  const [result, setResult] = useState<CheckResult | null>(null)

  // Load the dictionary separately from checking so a large word list only
  // has to be parsed once per language, not after every pause in typing.
  useEffect(() => {
    if (!enabled || !resolution) return

    let cancelled = false
    loadSpellChecker(languageTag)
      .then((checker) => {
        if (cancelled) return
        setLoaded({ language: languageTag, checker })
      })
      .catch((reason: unknown) => {
        if (cancelled) return
        console.error('Failed to load spell-check dictionary:', reason)
        setLoadError({
          language: languageTag,
          message: describeLoadError(reason, resolution.label),
        })
      })

    return () => {
      cancelled = true
    }
  }, [enabled, languageTag, resolution])

  const activeChecker =
    enabled && loaded?.language === languageTag ? loaded.checker : null
  const activeError =
    !enabled
      ? null
      : !resolution
        ? `No dictionary is available for "${languageTag}".`
        : loadError?.language === languageTag
          ? loadError.message
          : null
  const status: SpellCheckStatus = !enabled
    ? 'disabled'
    : !resolution
      ? 'unavailable'
      : activeError
        ? 'error'
        : activeChecker
          ? 'ready'
          : 'loading'

  // Debounce checks so typing stays responsive. Results are keyed by the
  // document text and checker; until a fresh result arrives the returned
  // diagnostics are empty, so stale offsets are never rendered.
  useEffect(() => {
    if (!enabled) return

    const timeout = window.setTimeout(
      () =>
        setResult({
          value,
          language: languageTag,
          checker: activeChecker,
          diagnostics: checkText(value, languageTag, activeChecker),
        }),
      activeChecker ? 250 : 100
    )

    return () => window.clearTimeout(timeout)
  }, [value, enabled, languageTag, activeChecker])

  const resultIsCurrent =
    result !== null &&
    result.value === value &&
    result.language === languageTag &&
    result.checker === activeChecker

  return {
    diagnostics: enabled && resultIsCurrent ? result.diagnostics : [],
    status,
    dictionaryLabel: resolution?.label ?? null,
    error: activeError,
  }
}
