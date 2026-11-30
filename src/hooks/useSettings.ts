import { useMemo } from 'react'
import {
  type AccentColor,
  DEFAULT_CUSTOM_ACCENT,
  normalizeHexColor,
  parseAccentColor,
  parseCustomAccentColor
} from '../utils/accentColor'
import {
  type ToolbarStyleButtonId,
  parseToolbarButtonOrder,
  parseToolbarVisibleButtons
} from '../utils/toolbarButtons'
import { type AppLanguage } from '../i18n'
import { type AppTheme, parseAppTheme } from '../utils/appThemes'
import {
  copySettings,
  DEFAULT_SETTINGS,
  normalizeSpellCheckLanguage,
  SETTINGS_STORAGE_KEY,
  type Settings,
} from './settings/settingsSchema'
import { exportSettingsToFile as downloadSettingsToFile, readSettingsFromFile } from './settings/settingsFile'
import { saveSettingsToStorage as saveSettings } from './settings/settingsStorage'
import { useSettingsState } from './settings/useSettingsState'
import { useSettingsEffects } from './settings/useSettingsEffects'

export type { AccentColor } from '../utils/accentColor'
export type { AppTheme } from '../utils/appThemes'
export type { Settings } from './settings/settingsSchema'
export type { ToolbarStyleButtonId } from '../utils/toolbarButtons'

const SETTINGS_KEY = SETTINGS_STORAGE_KEY

export function useSettings(): Settings & {
  setLanguage: (language: AppLanguage) => void
  setTheme: (theme: 'system' | 'light' | 'dark') => void
  setHighContrast: (value: boolean) => void
  setDyslexiaFont: (value: boolean) => void
  setHighPerformance: (value: boolean) => void
  setShowBackdrop: (value: boolean) => void
  setShowShadow: (value: boolean) => void
  setRealTimePreview: (value: boolean) => void
  setPreviewMode: (mode: 'split' | 'separate' | 'in-preview') => void
  setSplitDirection: (direction: 'horizontal' | 'vertical') => void
  setShowPreviewExportButton: (value: boolean) => void
  setPreviewExportButtonPosition: (position: 'top-right' | 'bottom-right') => void
  setSpellCheck: (value: boolean) => void
  setSpellCheckLanguage: (language: string) => void
  setShowLineNumbers: (value: boolean) => void
  setShowStatusBar: (value: boolean) => void
  setSwapToolbarAndStatusBar: (value: boolean) => void
  setSwapToolbarLayout: (value: boolean) => void
  setAppTheme: (appTheme: AppTheme) => void
  setAccentColor: (color: AccentColor) => void
  setCustomAccentColor: (hex: string) => void
  setToolbarButtonOrder: (order: ToolbarStyleButtonId[]) => void
  setVisibleToolbarButtons: (buttons: ToolbarStyleButtonId[]) => void
  resetToDefaults: () => void
    exportSettingsToFile: () => void
        importSettingsFromFile: () => Promise<void>
} {
  const {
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
  } = useSettingsState()

  const settings = useMemo<Settings>(() => ({
    language,
    theme,
    highContrast,
    dyslexiaFont,
    highPerformance,
    showBackdrop,
    showShadow,
    realTimePreview,
    previewMode,
    splitDirection,
    showPreviewExportButton,
    previewExportButtonPosition,
    spellCheck,
    spellCheckLanguage,
    showLineNumbers,
    showStatusBar,
    swapToolbarAndStatusBar,
    swapToolbarLayout,
    appTheme,
    accentColor,
    customAccentColor,
    toolbarButtonOrder,
    visibleToolbarButtons,
  }), [
    language,
    theme,
    highContrast,
    dyslexiaFont,
    highPerformance,
    showBackdrop,
    showShadow,
    realTimePreview,
    previewMode,
    splitDirection,
    showPreviewExportButton,
    previewExportButtonPosition,
    spellCheck,
    spellCheckLanguage,
    showLineNumbers,
    showStatusBar,
    swapToolbarAndStatusBar,
    swapToolbarLayout,
    appTheme,
    accentColor,
    customAccentColor,
    toolbarButtonOrder,
    visibleToolbarButtons,
  ])
  useSettingsEffects(settings)

  const exportSettingsToFile = () => downloadSettingsToFile(settings)

  const importSettingsFromFile = async (): Promise<void> => {
    const parsed = await readSettingsFromFile()

    if (parsed.language) setLanguageState(parsed.language)
    if (parsed.theme) setThemeState(parsed.theme)
    if (parsed.highContrast !== undefined) setHighContrastState(parsed.highContrast)
    if (parsed.dyslexiaFont !== undefined) setDyslexiaFontState(parsed.dyslexiaFont)
    if (parsed.highPerformance !== undefined) setHighPerformanceState(parsed.highPerformance)
    if (parsed.showBackdrop !== undefined) setShowBackdropState(parsed.showBackdrop)
    if (parsed.showShadow !== undefined) setShowShadowState(parsed.showShadow)
    if (parsed.realTimePreview !== undefined) setRealTimePreviewState(parsed.realTimePreview)
    if (parsed.previewMode) setPreviewModeState(parsed.previewMode)
    if (parsed.splitDirection) setSplitDirectionState(parsed.splitDirection)
    if (parsed.showPreviewExportButton !== undefined) setShowPreviewExportButtonState(parsed.showPreviewExportButton)
    if (parsed.previewExportButtonPosition) setPreviewExportButtonPositionState(parsed.previewExportButtonPosition)
    if (parsed.spellCheck !== undefined) setSpellCheckState(parsed.spellCheck)
    if (parsed.spellCheckLanguage) setSpellCheckLanguageState(parsed.spellCheckLanguage)
    if (parsed.showLineNumbers !== undefined) setShowLineNumbersState(parsed.showLineNumbers)
    if (parsed.showStatusBar !== undefined) setShowStatusBarState(parsed.showStatusBar)
    if (parsed.swapToolbarAndStatusBar !== undefined) setSwapToolbarAndStatusBarState(parsed.swapToolbarAndStatusBar)
    if (parsed.swapToolbarLayout !== undefined) setSwapToolbarLayoutState(parsed.swapToolbarLayout)
    if (parsed.appTheme) setAppThemeState(parseAppTheme(parsed.appTheme))
    if (parsed.accentColor) setAccentColorState(parseAccentColor(parsed.accentColor))
    if (parsed.customAccentColor) setCustomAccentColorState(parseCustomAccentColor(parsed.customAccentColor))
    if (parsed.toolbarButtonOrder) setToolbarButtonOrderState(parseToolbarButtonOrder(parsed.toolbarButtonOrder))
    if (parsed.visibleToolbarButtons) setVisibleToolbarButtonsState(parseToolbarVisibleButtons(parsed.visibleToolbarButtons))
  }

  const resetToDefaults = () => {
    setLanguageState(DEFAULT_SETTINGS.language)
    setThemeState(DEFAULT_SETTINGS.theme)
    setHighContrastState(DEFAULT_SETTINGS.highContrast)
    setDyslexiaFontState(DEFAULT_SETTINGS.dyslexiaFont)
    setHighPerformanceState(DEFAULT_SETTINGS.highPerformance)
    setShowBackdropState(DEFAULT_SETTINGS.showBackdrop)
    setShowShadowState(DEFAULT_SETTINGS.showShadow)
    setRealTimePreviewState(DEFAULT_SETTINGS.realTimePreview)
    setPreviewModeState(DEFAULT_SETTINGS.previewMode)
    setSplitDirectionState(DEFAULT_SETTINGS.splitDirection)

    setShowPreviewExportButtonState(DEFAULT_SETTINGS.showPreviewExportButton)
    setPreviewExportButtonPositionState(DEFAULT_SETTINGS.previewExportButtonPosition)
    setSpellCheckState(DEFAULT_SETTINGS.spellCheck)
    setSpellCheckLanguageState(DEFAULT_SETTINGS.spellCheckLanguage)
    setShowLineNumbersState(DEFAULT_SETTINGS.showLineNumbers)
    setShowStatusBarState(DEFAULT_SETTINGS.showStatusBar)
    setSwapToolbarAndStatusBarState(DEFAULT_SETTINGS.swapToolbarAndStatusBar)
    setSwapToolbarLayoutState(DEFAULT_SETTINGS.swapToolbarLayout)
    setAppThemeState(DEFAULT_SETTINGS.appTheme)
    setAccentColorState(DEFAULT_SETTINGS.accentColor)
    setCustomAccentColorState(DEFAULT_SETTINGS.customAccentColor)
        setToolbarButtonOrderState(DEFAULT_SETTINGS.toolbarButtonOrder)
    setVisibleToolbarButtonsState(DEFAULT_SETTINGS.visibleToolbarButtons)
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(copySettings(DEFAULT_SETTINGS)))

  }

    return {
    language,
    theme,
    highContrast,
    dyslexiaFont,
    highPerformance,
    showBackdrop,
    showShadow,
    realTimePreview,
    previewMode,
    splitDirection,
    showPreviewExportButton,
    previewExportButtonPosition,
    spellCheck,
    spellCheckLanguage,
    showLineNumbers,
        showStatusBar,
                swapToolbarAndStatusBar,
                swapToolbarLayout,
                appTheme,
                accentColor,
    customAccentColor,
        toolbarButtonOrder,
    visibleToolbarButtons,
    setTheme: (newTheme: 'system' | 'light' | 'dark') => {
      setThemeState(newTheme)
      saveSettings({ theme: newTheme })
    },
    setLanguage: (newLanguage: AppLanguage) => {
      setLanguageState(newLanguage)
      saveSettings({ language: newLanguage })
    },
    setHighContrast: (value: boolean) => {
      setHighContrastState(value)
      saveSettings({ highContrast: value })
    },
    setDyslexiaFont: (value: boolean) => {
      setDyslexiaFontState(value)
      saveSettings({ dyslexiaFont: value })
    },
    setHighPerformance: (value: boolean) => {
      setHighPerformanceState(value)
      saveSettings({ highPerformance: value })
    },
    setShowBackdrop: (value: boolean) => {
      setShowBackdropState(value)
      saveSettings({ showBackdrop: value })
    },
    setShowShadow: (value: boolean) => {
      setShowShadowState(value)
      saveSettings({ showShadow: value })
    },
    setRealTimePreview: (value: boolean) => {
      setRealTimePreviewState(value)
      saveSettings({ realTimePreview: value })
    },
        setPreviewMode: (mode: 'split' | 'separate' | 'in-preview') => {
      setPreviewModeState(mode)
      saveSettings({ previewMode: mode })
    },
    setSplitDirection: (direction: 'horizontal' | 'vertical') => {
      setSplitDirectionState(direction)
      saveSettings({ splitDirection: direction })
    },
    setShowPreviewExportButton: (value: boolean) => {
      setShowPreviewExportButtonState(value)
      saveSettings({ showPreviewExportButton: value })
    },
    setPreviewExportButtonPosition: (position: 'top-right' | 'bottom-right') => {
      setPreviewExportButtonPositionState(position)
      saveSettings({ previewExportButtonPosition: position })
    },
        setSpellCheck: (value: boolean) => {
      setSpellCheckState(value)
      saveSettings({ spellCheck: value })
    },
    setSpellCheckLanguage: (language: string) => {
      const normalized = normalizeSpellCheckLanguage(language)
      if (!normalized) return
      setSpellCheckLanguageState(normalized)
      saveSettings({ spellCheckLanguage: normalized })
    },
        setShowLineNumbers: (value: boolean) => {
      setShowLineNumbersState(value)
      saveSettings({ showLineNumbers: value })
    },
        setShowStatusBar: (value: boolean) => {
      setShowStatusBarState(value)
      saveSettings({ showStatusBar: value })
    },
        setSwapToolbarAndStatusBar: (value: boolean) => {
      setSwapToolbarAndStatusBarState(value)
      saveSettings({ swapToolbarAndStatusBar: value })
    },
    setSwapToolbarLayout: (value: boolean) => {
      setSwapToolbarLayoutState(value)
      saveSettings({ swapToolbarLayout: value })
    },
    setAppTheme: (newAppTheme: AppTheme) => {
      setAppThemeState(newAppTheme)
      saveSettings({ appTheme: newAppTheme })
    },
    setAccentColor: (color: AccentColor) => {
      setAccentColorState(color)
      saveSettings({ accentColor: color })
    },
    setCustomAccentColor: (hex: string) => {
      const normalized = normalizeHexColor(hex) ?? DEFAULT_CUSTOM_ACCENT
      setCustomAccentColorState(normalized)
      setAccentColorState('custom')
      saveSettings({ customAccentColor: normalized, accentColor: 'custom' })
    },
    setToolbarButtonOrder: (order: ToolbarStyleButtonId[]) => {
      const normalized = parseToolbarButtonOrder(order)
      setToolbarButtonOrderState(normalized)
      saveSettings({ toolbarButtonOrder: normalized })
    },
    setVisibleToolbarButtons: (buttons: ToolbarStyleButtonId[]) => {
      const normalized = parseToolbarVisibleButtons(buttons)
      setVisibleToolbarButtonsState(normalized)
      saveSettings({ visibleToolbarButtons: normalized })
    },
    resetToDefaults,
        exportSettingsToFile,
        importSettingsFromFile,
      }
}
