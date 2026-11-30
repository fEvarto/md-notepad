import { useState } from 'react'
import {
  type AccentColor,
  parseAccentColor,
  parseCustomAccentColor,
} from '../../utils/accentColor'
import {
  type ToolbarStyleButtonId,
  parseToolbarButtonOrder,
  parseToolbarVisibleButtons,
} from '../../utils/toolbarButtons'
import type { AppLanguage } from '../../i18n'
import { type AppTheme, parseAppTheme } from '../../utils/appThemes'
import { DEFAULT_SETTINGS, isAppLanguage, isSplitDirection, normalizeSpellCheckLanguage, SETTINGS_STORAGE_KEY, type Settings } from './settingsSchema'

const SETTINGS_KEY = SETTINGS_STORAGE_KEY

export function useSettingsState() {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const value = (JSON.parse(saved) as Partial<Settings>).language
        if (isAppLanguage(value)) return value
      }
    } catch (e) {
      console.error('Failed to load interface language:', e)
    }
    return DEFAULT_SETTINGS.language
  })

  const [theme, setThemeState] = useState<'system' | 'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.theme || DEFAULT_SETTINGS.theme
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.theme
  })

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      return saved ? (JSON.parse(saved) as Partial<Settings>).highContrast ?? DEFAULT_SETTINGS.highContrast : DEFAULT_SETTINGS.highContrast
    } catch { return DEFAULT_SETTINGS.highContrast }
  })
  const [dyslexiaFont, setDyslexiaFontState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      return saved ? (JSON.parse(saved) as Partial<Settings>).dyslexiaFont ?? DEFAULT_SETTINGS.dyslexiaFont : DEFAULT_SETTINGS.dyslexiaFont
    } catch { return DEFAULT_SETTINGS.dyslexiaFont }
  })

  const [highPerformance, setHighPerformanceState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.highPerformance ?? DEFAULT_SETTINGS.highPerformance
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.highPerformance
  })

  const [showBackdrop, setShowBackdropState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.showBackdrop ?? DEFAULT_SETTINGS.showBackdrop
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.showBackdrop
  })

  const [showShadow, setShowShadowState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.showShadow ?? DEFAULT_SETTINGS.showShadow
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.showShadow
  })

  const [realTimePreview, setRealTimePreviewState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.realTimePreview ?? DEFAULT_SETTINGS.realTimePreview
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.realTimePreview
  })

  const [previewMode, setPreviewModeState] = useState<'split' | 'separate' | 'in-preview'>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.previewMode || DEFAULT_SETTINGS.previewMode
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.previewMode
  })

  const [splitDirection, setSplitDirectionState] = useState<'horizontal' | 'vertical'>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const direction = (JSON.parse(saved) as Partial<Settings>).splitDirection
        if (isSplitDirection(direction)) return direction
      }
    } catch (e) { console.error('Failed to load settings:', e) }
    return DEFAULT_SETTINGS.splitDirection
  })

  const [showPreviewExportButton, setShowPreviewExportButtonState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) return (JSON.parse(saved) as Partial<Settings>).showPreviewExportButton ?? DEFAULT_SETTINGS.showPreviewExportButton
    } catch (e) { console.error('Failed to load settings:', e) }
    return DEFAULT_SETTINGS.showPreviewExportButton
  })

  const [previewExportButtonPosition, setPreviewExportButtonPositionState] = useState<'top-right' | 'bottom-right'>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const position = (JSON.parse(saved) as Partial<Settings>).previewExportButtonPosition
        if (position === 'top-right' || position === 'bottom-right') return position
      }
    } catch (e) { console.error('Failed to load settings:', e) }
    return DEFAULT_SETTINGS.previewExportButtonPosition
  })

    const [spellCheck, setSpellCheckState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.spellCheck ?? DEFAULT_SETTINGS.spellCheck
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.spellCheck
  })

  const [spellCheckLanguage, setSpellCheckLanguageState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const language = normalizeSpellCheckLanguage((JSON.parse(saved) as Partial<Settings>).spellCheckLanguage)
        if (language) return language
      }
    } catch (e) {
      console.error('Failed to load spell-check language:', e)
    }
    return DEFAULT_SETTINGS.spellCheckLanguage
  })


    const [showLineNumbers, setShowLineNumbersState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Settings
        return parsed.showLineNumbers ?? DEFAULT_SETTINGS.showLineNumbers
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.showLineNumbers
  })

  const [showStatusBar, setShowStatusBarState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>
        return parsed.showStatusBar ?? DEFAULT_SETTINGS.showStatusBar
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.showStatusBar
  })

  const [swapToolbarAndStatusBar, setSwapToolbarAndStatusBarState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>
        return parsed.swapToolbarAndStatusBar ?? DEFAULT_SETTINGS.swapToolbarAndStatusBar
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.swapToolbarAndStatusBar
  })

  const [swapToolbarLayout, setSwapToolbarLayoutState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) return (JSON.parse(saved) as Partial<Settings>).swapToolbarLayout ?? DEFAULT_SETTINGS.swapToolbarLayout
    } catch (e) { console.error('Failed to load settings:', e) }
    return DEFAULT_SETTINGS.swapToolbarLayout
  })

  const [appTheme, setAppThemeState] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>
        return parseAppTheme(parsed.appTheme)
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.appTheme
  })

  const [accentColor, setAccentColorState] = useState<AccentColor>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>
        return parseAccentColor(parsed.accentColor)
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.accentColor
  })

  const [customAccentColor, setCustomAccentColorState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>
        return parseCustomAccentColor(parsed.customAccentColor)
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.customAccentColor
  })

  const [toolbarButtonOrder, setToolbarButtonOrderState] = useState<ToolbarStyleButtonId[]>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Settings>
        return parseToolbarButtonOrder(parsed.toolbarButtonOrder)
      }
    } catch (e) {
      console.error('Failed to load settings:', e)
    }
    return DEFAULT_SETTINGS.toolbarButtonOrder
  })

  const [visibleToolbarButtons, setVisibleToolbarButtonsState] = useState<ToolbarStyleButtonId[]>(() => {
      try {
        const saved = localStorage.getItem(SETTINGS_KEY)
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<Settings>
          return parseToolbarVisibleButtons(parsed.visibleToolbarButtons)
        }
      } catch (e) {
        console.error('Failed to load settings:', e)
      }
      return DEFAULT_SETTINGS.visibleToolbarButtons
    })

  return {
    language,
    setLanguageState,
    theme,
    setThemeState,
    highContrast,
    setHighContrastState,
    dyslexiaFont,
    setDyslexiaFontState,
    highPerformance,
    setHighPerformanceState,
    showBackdrop,
    setShowBackdropState,
    showShadow,
    setShowShadowState,
    realTimePreview,
    setRealTimePreviewState,
    previewMode,
    setPreviewModeState,
    splitDirection,
    setSplitDirectionState,
    showPreviewExportButton,
    setShowPreviewExportButtonState,
    previewExportButtonPosition,
    setPreviewExportButtonPositionState,
    spellCheck,
    setSpellCheckState,
    spellCheckLanguage,
    setSpellCheckLanguageState,
    showLineNumbers,
    setShowLineNumbersState,
    showStatusBar,
    setShowStatusBarState,
    swapToolbarAndStatusBar,
    setSwapToolbarAndStatusBarState,
    swapToolbarLayout,
    setSwapToolbarLayoutState,
    appTheme,
    setAppThemeState,
    accentColor,
    setAccentColorState,
    customAccentColor,
    setCustomAccentColorState,
    toolbarButtonOrder,
    setToolbarButtonOrderState,
    visibleToolbarButtons,
    setVisibleToolbarButtonsState,
  }
}
