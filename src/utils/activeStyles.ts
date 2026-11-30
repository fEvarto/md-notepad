import type { ToolbarStyleButtonId } from './toolbarButtons'

export function getActiveStyles(value: string, start: number, end: number): ToolbarStyleButtonId[] {
  const hasWrap = (before: string, after = before) => {
    const selected = value.slice(start, end)
    const includesMarkers = selected.length > before.length + after.length &&
      selected.startsWith(before) && selected.endsWith(after)
    const opening = value.lastIndexOf(before, Math.max(0, start - before.length))
    const closing = value.indexOf(after, end)
    const wrapsSelection = opening >= 0 && closing >= end &&
      opening + before.length <= start
    return wrapsSelection || includesMarkers
  }

  const hasWrapAtCaret = (before: string, after = before) => {
    if (start !== end) return false

    const lineStart = value.lastIndexOf('\n', start - 1) + 1
    const lineEnd = value.indexOf('\n', start)
    const contentEnd = lineEnd === -1 ? value.length : lineEnd
    const line = value.slice(lineStart, contentEnd)
    const relativePosition = start - lineStart
    const opening = line.lastIndexOf(before, relativePosition - before.length)
    if (opening < 0) return false

    const closing = line.indexOf(after, relativePosition)
    return closing >= relativePosition && opening + before.length <= relativePosition
  }

  const hasStyle = (before: string, after = before) =>
    hasWrap(before, after) || hasWrapAtCaret(before, after)

  const markerRunLength = (position: number, direction: -1 | 1, marker: string) => {
    let length = 0
    while (
      direction === -1
        ? value.slice(position - length - 1, position - length) === marker
        : value.slice(position + length, position + length + 1) === marker
    ) {
      length += 1
    }
    return length
  }

  const lineStart = value.lastIndexOf('\n', start - 1) + 1
  const lineEnd = value.indexOf('\n', start)
  const line = value.slice(lineStart, lineEnd === -1 ? value.length : lineEnd)
  const relativePosition = start - lineStart
  const isItalicAtCaret = () => {
    if (start !== end) return false
    const italicPattern = /(\*+)([^*\n]+?)(\*+)/g
    let match: RegExpExecArray | null
    while ((match = italicPattern.exec(line)) !== null) {
      const openingLength = match[1].length
      const closingLength = match[3].length
      const openingEnd = match.index + openingLength
      const closingStart = openingEnd + match[2].length
      if (relativePosition >= openingEnd && relativePosition <= closingStart && openingLength === closingLength && (openingLength === 1 || openingLength >= 3)) {
        return true
      }
    }
    return false
  }

  const linePrefix = line.match(/^(#{1,6})\s/)?.[1]
  const lineStyle = linePrefix ? (`h${linePrefix.length}` as ToolbarStyleButtonId) : null
  const styles: ToolbarStyleButtonId[] = []
  if (hasStyle('**')) styles.push('bold')
  // Double stars are bold, while triple stars represent both styles.
  const leftStars = markerRunLength(start, -1, '*')
  const rightStars = markerRunLength(end, 1, '*')
  if ((start !== end && hasStyle('*') && leftStars === rightStars && (leftStars === 1 || leftStars >= 3)) || isItalicAtCaret()) {
    styles.push('italic')
  }
  if (hasStyle('`')) styles.push('inlineCode')
  if (hasStyle('~~')) styles.push('strikethrough')
  if (hasStyle('||')) styles.push('spoiler')
  const linkPattern = /!?(?:\[[^\]\n]*\]\([^)]*\))/g
  let linkMatch: RegExpExecArray | null
  while ((linkMatch = linkPattern.exec(line)) !== null) {
    const matchStart = lineStart + linkMatch.index
    const matchEnd = matchStart + linkMatch[0].length
    if (start >= matchStart && start <= matchEnd && !linkMatch[0].startsWith('!')) styles.push('link')
    if (start >= matchStart && start <= matchEnd && linkMatch[0].startsWith('!')) styles.push('image')
  }
  if (lineStyle) styles.push(lineStyle)
  if (/^\s*(?:[-+*]|\d+[.)])\s/.test(line)) styles.push('list')
  if (/^\s*>\s/.test(line)) styles.push('blockquote')
  const beforeCaret = value.slice(0, start)
  const fenceCount = (beforeCaret.match(/^```/gm) ?? []).length
  if (line.trimStart().startsWith('```') || fenceCount % 2 === 1) styles.push('codeBlock')
  if (/^\s*\|.*\|\s*$/.test(line)) styles.push('table')
  return styles
}
