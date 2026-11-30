import {
  DEFAULT_CUSTOM_ACCENT,
  parseAccentColor,
  parseCustomAccentColor,
} from '../../utils/accentColor'
import {
  DEFAULT_TOOLBAR_BUTTON_ORDER,
  DEFAULT_VISIBLE_TOOLBAR_BUTTONS,
  parseToolbarButtonOrder,
  parseToolbarVisibleButtons,
} from '../../utils/toolbarButtons'
import type { AppLanguage } from '../../i18n'
import type { AccentColor } from '../../utils/accentColor'
import { parseAppTheme, type AppTheme } from '../../utils/appThemes'
import type { ToolbarStyleButtonId } from '../../utils/toolbarButtons'

export interface Settings {
  language: AppLanguage
  theme: 'system' | 'light' | 'dark'
  highContrast: boolean
  dyslexiaFont: boolean
  highPerformance: boolean
  showBackdrop: boolean
  showShadow: boolean
  realTimePreview: boolean
  previewMode: 'split' | 'separate' | 'in-preview'
  splitDirection: 'horizontal' | 'vertical'
  showPreviewExportButton: boolean
  previewExportButtonPosition: 'top-right' | 'bottom-right'
  spellCheck: boolean
  spellCheckLanguage: string
  showLineNumbers: boolean
  showStatusBar: boolean
  swapToolbarAndStatusBar: boolean
  swapToolbarLayout: boolean
  appTheme: AppTheme
  accentColor: AccentColor
  customAccentColor: string
  toolbarButtonOrder: ToolbarStyleButtonId[]
  visibleToolbarButtons: ToolbarStyleButtonId[]
}

export const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  theme: 'system',
  highContrast: false,
  dyslexiaFont: false,
  highPerformance: false,
  showBackdrop: true,
  showShadow: true,
  realTimePreview: true,
  previewMode: 'split',
  splitDirection: 'horizontal',
  showPreviewExportButton: false,
  previewExportButtonPosition: 'top-right',
  spellCheck: false,
  spellCheckLanguage: typeof navigator !== 'undefined' ? navigator.language || 'en' : 'en',
  showLineNumbers: false,
  showStatusBar: true,
  swapToolbarAndStatusBar: false,
  swapToolbarLayout: false,
  appTheme: 'none',
  accentColor: 'blue',
  customAccentColor: DEFAULT_CUSTOM_ACCENT,
  toolbarButtonOrder: DEFAULT_TOOLBAR_BUTTON_ORDER,
  visibleToolbarButtons: DEFAULT_VISIBLE_TOOLBAR_BUTTONS,
}

export const SETTINGS_STORAGE_KEY = 'md-notepad-settings'

export function normalizeSpellCheckLanguage(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > 100) return null
  try {
    return Intl.getCanonicalLocales(value.trim())[0] ?? null
  } catch {
    return null
  }
}

function isTheme(value: unknown): value is Settings['theme'] {
  return value === 'system' || value === 'light' || value === 'dark'
}

export function isAppLanguage(value: unknown): value is AppLanguage {
  return value === 'en' || value === 'de' || value === 'fr'
}

function isPreviewMode(value: unknown): value is Settings['previewMode'] {
  return value === 'split' || value === 'separate' || value === 'in-preview'
}

export function isSplitDirection(value: unknown): value is Settings['splitDirection'] {
  return value === 'horizontal' || value === 'vertical'
}

function isPreviewExportButtonPosition(value: unknown): value is Settings['previewExportButtonPosition'] {
  return value === 'top-right' || value === 'bottom-right'
}

export function sanitizeSettings(input: Partial<Settings>): Partial<Settings> {
  const sanitized: Partial<Settings> = {}

  if (isAppLanguage(input.language)) sanitized.language = input.language
  if (isTheme(input.theme)) sanitized.theme = input.theme
  if (typeof input.highContrast === 'boolean') sanitized.highContrast = input.highContrast
  if (typeof input.dyslexiaFont === 'boolean') sanitized.dyslexiaFont = input.dyslexiaFont
  if (typeof input.highPerformance === 'boolean') sanitized.highPerformance = input.highPerformance
  if (typeof input.showBackdrop === 'boolean') sanitized.showBackdrop = input.showBackdrop
  if (typeof input.showShadow === 'boolean') sanitized.showShadow = input.showShadow
  if (typeof input.realTimePreview === 'boolean') sanitized.realTimePreview = input.realTimePreview
  if (isPreviewMode(input.previewMode)) sanitized.previewMode = input.previewMode
  if (isSplitDirection(input.splitDirection)) sanitized.splitDirection = input.splitDirection
  if (typeof input.showPreviewExportButton === 'boolean') {
    sanitized.showPreviewExportButton = input.showPreviewExportButton
  }
  if (isPreviewExportButtonPosition(input.previewExportButtonPosition)) {
    sanitized.previewExportButtonPosition = input.previewExportButtonPosition
  }
  if (typeof input.spellCheck === 'boolean') sanitized.spellCheck = input.spellCheck
  const spellCheckLanguage = normalizeSpellCheckLanguage(input.spellCheckLanguage)
  if (spellCheckLanguage) sanitized.spellCheckLanguage = spellCheckLanguage
  if (typeof input.showLineNumbers === 'boolean') sanitized.showLineNumbers = input.showLineNumbers
  if (typeof input.showStatusBar === 'boolean') sanitized.showStatusBar = input.showStatusBar
  if (typeof input.swapToolbarAndStatusBar === 'boolean') {
    sanitized.swapToolbarAndStatusBar = input.swapToolbarAndStatusBar
  }
  if (typeof input.swapToolbarLayout === 'boolean') sanitized.swapToolbarLayout = input.swapToolbarLayout
  if (typeof input.appTheme === 'string') sanitized.appTheme = parseAppTheme(input.appTheme)
  if (typeof input.accentColor === 'string') sanitized.accentColor = parseAccentColor(input.accentColor)
  if (typeof input.customAccentColor === 'string') {
    sanitized.customAccentColor = parseCustomAccentColor(input.customAccentColor)
  }
  if (input.toolbarButtonOrder !== undefined) {
    sanitized.toolbarButtonOrder = parseToolbarButtonOrder(input.toolbarButtonOrder)
  }
  if (input.visibleToolbarButtons !== undefined) {
    sanitized.visibleToolbarButtons = parseToolbarVisibleButtons(input.visibleToolbarButtons)
  }

  return sanitized
}

export function copySettings(settings: Settings): Settings {
  return {
    ...settings,
    toolbarButtonOrder: [...settings.toolbarButtonOrder],
    visibleToolbarButtons: [...settings.visibleToolbarButtons],
  }
}
