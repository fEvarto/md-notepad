export const SETTINGS_CATEGORIES = [
  'Appearance',
  'Accessibility',
  'Toolbar',
  'Editor & Preview',
  'Settings manipulation',
] as const

export function normalizeSearchText(value: string): string {
  return value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

function editDistance(first: string, second: string): number {
  const row = Array.from({ length: second.length + 1 }, (_, index) => index)
  for (let i = 1; i <= first.length; i += 1) {
    let diagonal = row[0]
    row[0] = i
    for (let j = 1; j <= second.length; j += 1) {
      const above = row[j]
      row[j] = first[i - 1] === second[j - 1]
        ? diagonal
        : Math.min(diagonal + 1, row[j] + 1, row[j - 1] + 1)
      diagonal = above
    }
  }
  return row[second.length]
}

export function matchesSearch(text: string, query: string): boolean {
  const words = normalizeSearchText(text).split(' ').filter(Boolean)
  return normalizeSearchText(query).split(' ').filter(Boolean).every((term) => {
    if (words.some((word) => word.includes(term) || word.startsWith(term))) return true
    const tolerance = term.length < 4 ? 1 : Math.max(1, Math.floor(term.length * 0.3))
    return words.some((word) =>
      editDistance(term, word) <= tolerance ||
      editDistance(term, word.slice(0, term.length)) <= tolerance
    )
  })
}
