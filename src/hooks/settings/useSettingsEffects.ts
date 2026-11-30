import { useEffect, useState } from 'react'
import type { Settings } from './settingsSchema'
import { applySettingsToDOM, saveSettingsToStorage } from './settingsStorage'

export function useSettingsEffects(settings: Settings): void {
  const [systemPreference, setSystemPreference] = useState<'light' | 'dark'>('dark')

  useEffect(() => {
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent | { matches: boolean }) => {
      setSystemPreference(event.matches ? 'dark' : 'light')
    }

    handleChange(darkModeQuery)
    darkModeQuery.addEventListener('change', handleChange)
    return () => darkModeQuery.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    saveSettingsToStorage({ theme: settings.theme })
    const effectiveTheme = settings.appTheme !== 'none'
      ? 'dark'
      : settings.theme === 'system'
        ? systemPreference
        : settings.theme
    applySettingsToDOM(settings, effectiveTheme)
  }, [settings, systemPreference])
}
