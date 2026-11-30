import type { NSpell } from 'nspell'
import { languageKey } from './dictionaries'

export type DiagnosticCategory = 'spelling' | 'grammar' | 'syntax'

export interface Diagnostic {
  start: number
  end: number
  category: DiagnosticCategory
  message: string
}

interface TextRange {
  start: number
  end: number
}

const MAX_DIAGNOSTICS = 2000

const ENGLISH_PROJECT_WORDS = [
  'api',
  'apis',
  'autocomplete',
  'autocorrect',
  'autocapitalize',
  'backend',
  'changelog',
  'codeblock',
  'css',
  'dropdown',
  'emoji',
  'filename',
  'frontend',
  'frontmatter',
  'github',
  'html',
  'javascript',
  'json',
  'js',
  'localhost',
  'markdown',
  'md',
  'node',
  'notepad',
  'npm',
  'ok',
  'okay',
  'opencode',
  'react',
  'rehype',
  'remark',
  'statusbar',
  'toolbar',
  'tooltip',
  'typescript',
  'unicode',
  'url',
  'urls',
  'vite',
  'webview',
  'yaml',
]

const initializedCheckers = new WeakSet<NSpell>()

function prepareChecker(spell: NSpell, languageTag: string): NSpell {
  if (initializedCheckers.has(spell)) return spell
  initializedCheckers.add(spell)

  if (languageKey(languageTag).startsWith('en')) {
    for (const word of ENGLISH_PROJECT_WORDS) spell.add(word)
  }

  return spell
}

function addRange(ranges: TextRange[], start: number, end: number): void {
  if (end > start) ranges.push({ start, end })
}

function normalizeRanges(ranges: TextRange[]): TextRange[] {
  if (ranges.length < 2) return ranges

  const sorted = [...ranges].sort((a, b) => a.start - b.start || a.end - b.end)
  const merged: TextRange[] = [sorted[0]]

  for (let index = 1; index < sorted.length; index += 1) {
    const range = sorted[index]
    const previous = merged[merged.length - 1]

    if (range.start <= previous.end) {
      previous.end = Math.max(previous.end, range.end)
    } else {
      merged.push({ ...range })
    }
  }

  return merged
}

function isInsideRange(ranges: TextRange[], index: number): boolean {
  let low = 0
  let high = ranges.length - 1

  while (low <= high) {
    const middle = (low + high) >> 1
    const range = ranges[middle]

    if (index < range.start) {
      high = middle - 1
    } else if (index >= range.end) {
      low = middle + 1
    } else {
      return true
    }
  }

  return false
}

function overlaps(a: Diagnostic, b: Diagnostic): boolean {
  return a.start < b.end && b.start < a.end
}

interface IgnoredContent {
  ranges: TextRange[]
  syntax: Diagnostic[]
}

/**
 * Find parts of the document that are code, URLs, or markup and therefore
 * must not be spell checked. This also reports structural Markdown mistakes.
 */
function findIgnoredContent(text: string): IgnoredContent {
  const syntax: Diagnostic[] = []
  const rawRanges: TextRange[] = []
  const fenceRanges: TextRange[] = []

  // YAML front matter at the very start of the document.
  if (text.startsWith('---')) {
    const firstLineEnd = text.indexOf('\n')
    if (firstLineEnd !== -1) {
      const closing = /^(?:---|\.\.\.)\s*$/m.exec(text.slice(firstLineEnd + 1))
      if (closing) {
        addRange(
          rawRanges,
          0,
          firstLineEnd + 1 + closing.index + closing[0].length
        )
      }
    }
  }

  // Fenced code blocks. Track an unclosed fence so it can be reported.
  const lines = text.split('\n')
  let offset = 0
  let openFence: { marker: string; start: number } | null = null

  for (const line of lines) {
    const lineStart = offset
    const lineEnd = offset + line.length
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line)

    if (openFence) {
      addRange(rawRanges, lineStart, lineEnd)
      addRange(fenceRanges, lineStart, lineEnd)
      if (
        fenceMatch &&
        fenceMatch[1][0] === openFence.marker[0] &&
        fenceMatch[1].length >= openFence.marker.length
      ) {
        openFence = null
      }
    } else if (fenceMatch) {
      openFence = { marker: fenceMatch[1], start: lineStart }
      addRange(rawRanges, lineStart, lineEnd)
      addRange(fenceRanges, lineStart, lineEnd)
    }

    offset = lineEnd + 1
  }

  if (openFence) {
    syntax.push({
      start: openFence.start,
      end: openFence.start + openFence.marker.length,
      category: 'syntax',
      message: 'This code fence is never closed.',
    })
  }

  // Inline code. Do not let a stray backtick inside a fenced block pair up
  // with one in the surrounding prose.
  const normalizedFences = normalizeRanges(fenceRanges)
  const inlineCode = /(`+)([^`\n]*?)\1/g
  let match: RegExpExecArray | null
  while ((match = inlineCode.exec(text)) !== null) {
    if (match[1].length >= 3) continue
    if (isInsideRange(normalizedFences, match.index)) continue
    addRange(rawRanges, match.index, match.index + match[0].length)
  }

  // Link and image destinations. The visible link text is still checked.
  const linkDestination = /\]\(([^)\n]*)\)/g
  while ((match = linkDestination.exec(text)) !== null) {
    addRange(rawRanges, match.index + 2, match.index + 2 + match[1].length)
  }

  // Reference-style link definitions.
  const referenceDefinition = /^[ \t]*\[[^\]\n]+\]:[ \t]*(\S+)/gm
  while ((match = referenceDefinition.exec(text)) !== null) {
    const urlStart = match.index + match[0].indexOf(match[1])
    addRange(rawRanges, urlStart, urlStart + match[1].length)
  }

  // URLs, e-mail addresses, autolinks, and raw HTML tags.
  const urlPattern = /https?:\/\/[^\s<>"')\]]+/g
  while ((match = urlPattern.exec(text)) !== null) {
    addRange(rawRanges, match.index, match.index + match[0].length)
  }

  const emailPattern = /\b[\w.+-]+@[\w.-]+\.[\p{L}]{2,}\b/gu
  while ((match = emailPattern.exec(text)) !== null) {
    addRange(rawRanges, match.index, match.index + match[0].length)
  }

  const tagPattern = /<[^>\n]+>/g
  while ((match = tagPattern.exec(text)) !== null) {
    addRange(rawRanges, match.index, match.index + match[0].length)
  }

  const ranges = normalizeRanges(rawRanges)

  // Markdown heading marker without a following space.
  const headingPattern = /^(#{1,6})([^\s#].*)$/gm
  while ((match = headingPattern.exec(text)) !== null) {
    if (isInsideRange(ranges, match.index)) continue
    syntax.push({
      start: match.index,
      end: match.index + match[1].length,
      category: 'syntax',
      message: 'Add a space after the heading marker.',
    })
  }

  // Links with an empty destination or an unclosed destination.
  const emptyLink = /!?\[[^\]\n]*\]\(\s*\)/g
  while ((match = emptyLink.exec(text)) !== null) {
    if (isInsideRange(ranges, match.index)) continue
    syntax.push({
      start: match.index,
      end: match.index + match[0].length,
      category: 'syntax',
      message: 'This link has an empty destination.',
    })
  }

  const unclosedLink = /!?\[[^\]\n]*\]\([^)\n]*$/gm
  while ((match = unclosedLink.exec(text)) !== null) {
    if (isInsideRange(ranges, match.index)) continue
    syntax.push({
      start: match.index,
      end: match.index + match[0].length,
      category: 'syntax',
      message: 'This link URL is missing its closing parenthesis.',
    })
  }

  return { ranges, syntax }
}

function checkPunctuation(text: string, ignored: TextRange[]): Diagnostic[] {
  const diagnostics: Diagnostic[] = []

  // Missing space after sentence punctuation.
  const missingSpace = /([,;:!?])(?=[\p{L}])/gu
  let match: RegExpExecArray | null
  while ((match = missingSpace.exec(text)) !== null) {
    if (isInsideRange(ignored, match.index)) continue
    diagnostics.push({
      start: match.index,
      end: match.index + 1,
      category: 'grammar',
      message: 'Add a space after this punctuation mark.',
    })
  }

  // Space before punctuation. Only spaces and tabs, not line breaks.
  const extraSpace = /[ \t]+([,.;:!?])/g
  while ((match = extraSpace.exec(text)) !== null) {
    const punctuationStart = match.index + match[0].length - 1
    if (isInsideRange(ignored, punctuationStart)) continue
    diagnostics.push({
      start: match.index,
      end: punctuationStart + 1,
      category: 'grammar',
      message: 'Remove the space before this punctuation mark.',
    })
  }

  // Doubled commas and semicolons are almost always accidental.
  const doubled = /([,;:])\1/g
  while ((match = doubled.exec(text)) !== null) {
    if (isInsideRange(ignored, match.index)) continue
    diagnostics.push({
      start: match.index,
      end: match.index + match[0].length,
      category: 'grammar',
      message: 'This punctuation mark is repeated.',
    })
  }

  return diagnostics
}

function checkRepeatedWords(text: string, ignored: TextRange[]): Diagnostic[] {
  const diagnostics: Diagnostic[] = []
  const repeated = /(?<![\p{L}\p{M}])([\p{L}\p{M}][\p{L}\p{M}'’-]*)(\s+)\1(?![\p{L}\p{M}])/giu
  let match: RegExpExecArray | null

  while ((match = repeated.exec(text)) !== null) {
    const secondStart = match.index + match[1].length + match[2].length
    if (isInsideRange(ignored, secondStart)) continue
    diagnostics.push({
      start: secondStart,
      end: secondStart + match[1].length,
      category: 'grammar',
      message: `"${match[1]}" is repeated.`,
    })
  }

  return diagnostics
}

const A_EXCEPTIONS = new Set([
  'one',
  'once',
  'uniform',
  'union',
  'unique',
  'unit',
  'united',
  'universal',
  'university',
  'user',
  'useful',
  'usual',
  'european',
  'ewe',
  'ubiquitous',
  'ukulele',
])

const AN_EXCEPTIONS = new Set([
  'heir',
  'honest',
  'honor',
  'honour',
  'hour',
  'herb',
])

function checkEnglishArticles(
  text: string,
  ignored: TextRange[],
  languageTag: string
): Diagnostic[] {
  if (!languageKey(languageTag).startsWith('en')) return []

  const diagnostics: Diagnostic[] = []
  const article = /(?<![\p{L}])(a|an)[ \t]+([\p{L}][\p{L}'’-]*)/giu
  let match: RegExpExecArray | null

  while ((match = article.exec(text)) !== null) {
    if (isInsideRange(ignored, match.index)) continue

    const used = match[1].toLowerCase()
    const nextWord = match[2].toLocaleLowerCase()
    const startsWithVowelLetter = /^[aeiou]/i.test(nextWord)
    const vowelSound = AN_EXCEPTIONS.has(nextWord)
      ? true
      : A_EXCEPTIONS.has(nextWord)
        ? false
        : startsWithVowelLetter

    if (used === 'a' && vowelSound) {
      diagnostics.push({
        start: match.index,
        end: match.index + match[1].length,
        category: 'grammar',
        message: `Use "an" before "${match[2]}".`,
      })
    } else if (used === 'an' && !vowelSound) {
      diagnostics.push({
        start: match.index,
        end: match.index + match[1].length,
        category: 'grammar',
        message: `Use "a" before "${match[2]}".`,
      })
    }
  }

  return diagnostics
}

function checkEnglishConfusions(text: string, ignored: TextRange[]): Diagnostic[] {
  const diagnostics: Diagnostic[] = []
  const replacements: Array<{ pattern: RegExp; message: string }> = [
    {
      pattern: /(?<![\p{L}])(should|would|could|must|might)\s+of(?![\p{L}])/giu,
      message: 'Use "have" instead of "of" after this modal verb.',
    },
    {
      pattern: /(?<![\p{L}])alot(?![\p{L}])/giu,
      message: 'Write "a lot" as two words.',
    },
  ]

  for (const { pattern, message } of replacements) {
    let match: RegExpExecArray | null
    while ((match = pattern.exec(text)) !== null) {
      if (isInsideRange(ignored, match.index)) continue
      diagnostics.push({
        start: match.index,
        end: match.index + match[0].length,
        category: 'grammar',
        message,
      })
    }
  }

  return diagnostics
}

function tokenizeWords(text: string, languageTag: string): Array<{ word: string; start: number }> {
  const tokens: Array<{ word: string; start: number }> = []

  try {
    const segmenter = new Intl.Segmenter(languageTag, { granularity: 'word' })
    for (const segment of segmenter.segment(text)) {
      if (segment.isWordLike) {
        tokens.push({ word: segment.segment, start: segment.index })
      }
    }
    return tokens
  } catch {
    // Intl.Segmenter is unavailable in some older browsers.
  }

  const fallback = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu
  let match: RegExpExecArray | null
  while ((match = fallback.exec(text)) !== null) {
    tokens.push({ word: match[0], start: match.index })
  }

  return tokens
}

function isCorrectWord(spell: NSpell, word: string): boolean {
  const normalized = word.replace(/’/g, "'")

  if (spell.correct(word) || spell.correct(normalized)) return true

  const lower = normalized.toLocaleLowerCase()
  if (lower !== normalized && spell.correct(lower)) return true

  // Accept a capitalized form for languages (notably German) where nouns are
  // capitalized. This avoids flagging every lower-case noun in a sentence.
  if (/^[\p{Ll}\p{M}]/u.test(normalized)) {
    const capitalized = normalized.charAt(0).toLocaleUpperCase() + normalized.slice(1)
    if (spell.correct(capitalized)) return true
  }

  // Possessives such as "editor's" and plural possessives such as "editors'".
  if (/['’]s$/i.test(normalized)) {
    const stem = normalized.slice(0, -2)
    if (spell.correct(stem) || spell.correct(stem.toLocaleLowerCase())) return true
  }
  if (/'$/i.test(normalized)) {
    const stem = normalized.slice(0, -1)
    if (spell.correct(stem) || spell.correct(stem.toLocaleLowerCase())) return true
  }

  // Hyphenated and apostrophised compounds are accepted when every part is
  // a known word. This avoids flagging names like "re-entrant".
  const parts = normalized.split(/[-']/).filter(Boolean)
  if (parts.length > 1) {
    const allKnown = parts.every((part) => {
      if (spell.correct(part)) return true
      const partLower = part.toLocaleLowerCase()
      return partLower !== part && spell.correct(partLower)
    })
    if (allKnown) return true
  }

  return false
}

function checkSpelling(
  text: string,
  ignored: TextRange[],
  languageTag: string,
  spell: NSpell
): Diagnostic[] {
  const diagnostics: Diagnostic[] = []
  const seen = new Set<string>()

  for (const { word, start } of tokenizeWords(text, languageTag)) {
    if (isInsideRange(ignored, start)) continue
    if (word.length === 0) continue
    if (/\d|[_@/\\]/.test(word)) continue

    // Acronyms and initialisms are too noisy to check without a user
    // dictionary, so leave them alone.
    if (word.length > 1 && /^[\p{Lu}\p{M}]+$/u.test(word)) continue

    const key = `${start}:${word}`
    if (seen.has(key)) continue
    seen.add(key)

    if (isCorrectWord(spell, word)) continue

    diagnostics.push({
      start,
      end: start + word.length,
      category: 'spelling',
      message: `"${word}" may be misspelled.`,
    })

    if (diagnostics.length >= MAX_DIAGNOSTICS) break
  }

  return diagnostics
}

function combineDiagnostics(groups: Diagnostic[][]): Diagnostic[] {
  const combined: Diagnostic[] = []

  for (const group of groups) {
    for (const diagnostic of group) {
      if (combined.some((existing) => overlaps(existing, diagnostic))) continue
      combined.push(diagnostic)
      if (combined.length >= MAX_DIAGNOSTICS) break
    }
    if (combined.length >= MAX_DIAGNOSTICS) break
  }

  return combined.sort((a, b) => a.start - b.start || a.end - b.end)
}

/**
 * Check a document for spelling, grammar, and Markdown syntax issues.
 * Passing `null` for `spell` runs only the language-independent checks, which
 * lets the editor show structural feedback while a dictionary is loading.
 */
export function checkText(
  text: string,
  languageTag: string,
  spell: NSpell | null
): Diagnostic[] {
  if (!text) return []

  const { ranges, syntax } = findIgnoredContent(text)
  const grammar = [
    ...checkPunctuation(text, ranges),
    ...checkRepeatedWords(text, ranges),
    ...checkEnglishArticles(text, ranges, languageTag),
    ...checkEnglishConfusions(text, ranges),
  ]

  const spelling = spell
    ? checkSpelling(text, ranges, languageTag, prepareChecker(spell, languageTag))
    : []

  return combineDiagnostics([syntax, grammar, spelling])
}

export interface DiagnosticSummary {
  spelling: number
  grammar: number
  syntax: number
  total: number
}

export function summarizeDiagnostics(diagnostics: Diagnostic[]): DiagnosticSummary {
  const summary: DiagnosticSummary = { spelling: 0, grammar: 0, syntax: 0, total: diagnostics.length }
  for (const diagnostic of diagnostics) summary[diagnostic.category] += 1
  return summary
}
