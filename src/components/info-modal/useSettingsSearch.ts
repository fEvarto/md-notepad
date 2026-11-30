import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { matchesSearch, normalizeSearchText } from './settingsSearch'
import type { ToolbarStyleButtonId } from '../../utils/toolbarButtons'

interface UseSettingsSearchProps {
  activeTab: string
  query: string
  paneRef: RefObject<HTMLDivElement | null>
  theme: 'system' | 'light' | 'dark'
  accentColor: string
  toolbarButtonOrder: ToolbarStyleButtonId[]
  visibleToolbarButtons: ToolbarStyleButtonId[]
  language: string
}

export function useSettingsSearch({
  activeTab,
  query: settingsQuery,
  paneRef,
  theme,
  accentColor,
  toolbarButtonOrder,
  visibleToolbarButtons,
  language,
}: UseSettingsSearchProps): number {
  const [resultCount, setResultCount] = useState(0)

  useEffect(() => {
    const pane = paneRef.current
    if (!pane || activeTab !== 'settings') return

    const searchQuery = normalizeSearchText(settingsQuery)
    const searchable = Array.from(pane.querySelectorAll<HTMLElement>('.setting-item, .toolbar-loadout-item'))
    let visibleCount = 0
    searchable.forEach((item) => {
      const group = item.closest('.settings-group')
      const descriptions = group
        ? Array.from(group.querySelectorAll<HTMLElement>('small, .toolbar-loadout-hint')).map((element) => element.textContent ?? '').join(' ')
        : ''
      const searchableText = `${item.textContent ?? ''} ${descriptions}`

      const visible = !searchQuery || matchesSearch(searchableText, searchQuery)
      item.classList.toggle('settings-search-hidden', !visible)
      if (visible) visibleCount += 1
    })

    pane.querySelectorAll<HTMLElement>('.settings-group').forEach((group) => {
      const hasVisibleItem = Boolean(group.querySelector('.setting-item:not(.settings-search-hidden), .toolbar-loadout-item:not(.settings-search-hidden)'))
      group.classList.toggle('settings-search-hidden', Boolean(searchQuery) && !hasVisibleItem)
    })
    const frame = window.requestAnimationFrame(() => setResultCount(visibleCount))
    return () => window.cancelAnimationFrame(frame)
  }, [activeTab, settingsQuery, theme, accentColor, toolbarButtonOrder, visibleToolbarButtons, language, paneRef])

  return resultCount
}
