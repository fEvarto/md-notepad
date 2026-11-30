import {
  DEFAULT_CUSTOM_ACCENT,
  darkenHexColor,
  normalizeHexColor,
} from '../../utils/accentColor'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY, type Settings } from './settingsSchema'

export function saveSettingsToStorage(updatedSettings: Partial<Settings>): void {
  try {
    const current = localStorage.getItem(SETTINGS_STORAGE_KEY)
    const parsed = current ? JSON.parse(current) : {}
    const merged = { ...DEFAULT_SETTINGS, ...parsed, ...updatedSettings }
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged))
  } catch (error) {
    console.error('Failed to save settings:', error)
  }
}

export function applySettingsToDOM(settings: Settings, effectiveTheme: 'light' | 'dark'): void {
  document.documentElement.lang = settings.language
  document.documentElement.setAttribute('data-theme', effectiveTheme)
  document.documentElement.setAttribute('data-high-contrast', settings.highContrast ? 'enabled' : 'disabled')
  document.documentElement.setAttribute('data-dyslexia-font', settings.dyslexiaFont ? 'enabled' : 'disabled')
  if (settings.highPerformance) {
    document.documentElement.setAttribute('data-performance', 'high')
  } else {
    document.documentElement.removeAttribute('data-performance')
  }
  if (settings.showBackdrop) {
    document.documentElement.removeAttribute('data-show-backdrop')
  } else {
    document.documentElement.setAttribute('data-show-backdrop', 'false')
  }
  if (settings.showShadow) {
    document.documentElement.removeAttribute('data-show-shadow')
  } else {
    document.documentElement.setAttribute('data-show-shadow', 'false')
  }
  document.documentElement.setAttribute('data-preview-sync', settings.realTimePreview ? 'realtime' : 'manual')
  document.documentElement.setAttribute('data-preview-mode', settings.previewMode)
  document.documentElement.setAttribute('data-split-direction', settings.splitDirection)
  document.documentElement.setAttribute('data-spell-check', settings.spellCheck ? 'enabled' : 'disabled')
  document.documentElement.setAttribute('data-line-numbers', settings.showLineNumbers ? 'enabled' : 'disabled')
  document.documentElement.setAttribute('data-status-bar', settings.showStatusBar ? 'visible' : 'hidden')
  document.documentElement.setAttribute('data-swap-toolbar-status-bar', settings.swapToolbarAndStatusBar ? 'enabled' : 'disabled')
  document.documentElement.setAttribute('data-app-theme', settings.appTheme)
  document.documentElement.setAttribute('data-accent-color', settings.accentColor)
  if (settings.appTheme === 'none' && settings.accentColor === 'custom') {
    const primary = normalizeHexColor(settings.customAccentColor) ?? DEFAULT_CUSTOM_ACCENT
    document.documentElement.style.setProperty('--accent-primary', primary)
    document.documentElement.style.setProperty('--accent-dark', darkenHexColor(primary))
  } else {
    document.documentElement.style.removeProperty('--accent-primary')
    document.documentElement.style.removeProperty('--accent-dark')
  }
}
