import { useEffect, useState } from 'react'
import type { Dispatch, RefObject, SetStateAction } from 'react'
import { translate as translateText, type AppLanguage } from '../../i18n'
import { SETTINGS_CATEGORIES } from './settingsSearch'

interface SettingsCategory {
  name: string
  emoji: string
}

export function useSettingsCategory(
  activeTab: string,
  language: AppLanguage,
  modalRef: RefObject<HTMLDivElement | null>,
): [SettingsCategory, Dispatch<SetStateAction<SettingsCategory>>] {
  const [currentCategory, setCurrentCategory] = useState<SettingsCategory>({
    name: 'Appearance',
    emoji: '',
  })

  useEffect(() => {
    if (activeTab !== 'settings') return

    const handleScroll = (event: Event) => {
      const target = event.target as HTMLElement
      const pane = target.querySelector('.tab-pane') as HTMLElement
      if (!pane) return

      const categoryHeaders = pane.querySelectorAll('.settings-category-header h3')
      let closestCategory: SettingsCategory = { name: 'Appearance', emoji: '' }
      let closestDistance = Infinity

      categoryHeaders.forEach((header) => {
        const rect = header.getBoundingClientRect()
        const distance = Math.abs(rect.top - 100)
        if (distance < closestDistance && rect.top < 150) {
          closestDistance = distance
          const text = header.textContent || ''
          const emojiMatch = text.match(/[\p{Emoji}]/u)
          const emoji = emojiMatch ? emojiMatch[0] : '📋'
          const name = text.replace(/[\p{Emoji}]/gu, '').trim()
          closestCategory = {
            name: SETTINGS_CATEGORIES.find((category) => translateText(language, category) === name) ?? name,
            emoji,
          }
        }
      })

      setCurrentCategory(closestCategory)
    }

    const modal = modalRef.current
    if (modal) {
      modal.addEventListener('scroll', handleScroll, true)
      return () => modal.removeEventListener('scroll', handleScroll, true)
    }
  }, [activeTab, language, modalRef])

  return [currentCategory, setCurrentCategory]
}
