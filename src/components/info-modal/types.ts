import type { AccentColor } from '../../utils/accentColor'
import type { AppTheme } from '../../utils/appThemes'
import type { ToolbarStyleButtonId } from '../../utils/toolbarButtons'
import type { AppLanguage } from '../../i18n'

export interface InfoModalProps {
  language: AppLanguage
  onLanguageChange: (language: AppLanguage) => void
  isOpen: boolean
  onClose: () => void
  activeTab: 'settings' | 'tips' | 'info' | 'whatsnew'
  onTabChange: (tab: 'settings' | 'tips' | 'info' | 'whatsnew') => void
  theme: 'system' | 'light' | 'dark'
  onThemeChange: (theme: 'system' | 'light' | 'dark') => void
  highContrast: boolean
  onHighContrastChange: (value: boolean) => void
  dyslexiaFont: boolean
  onDyslexiaFontChange: (value: boolean) => void
  highPerformance: boolean
  onHighPerformanceChange: (value: boolean) => void
  showBackdrop: boolean
  onShowBackdropChange: (value: boolean) => void
  showShadow: boolean
  onShowShadowChange: (value: boolean) => void
  realTimePreview: boolean
  onRealTimePreviewChange: (value: boolean) => void
  previewMode: 'split' | 'separate' | 'in-preview'
  onPreviewModeChange: (mode: 'split' | 'separate' | 'in-preview') => void
  splitDirection: 'horizontal' | 'vertical'
  onSplitDirectionChange: (direction: 'horizontal' | 'vertical') => void
  showPreviewExportButton: boolean
  onShowPreviewExportButtonChange: (value: boolean) => void
  previewExportButtonPosition: 'top-right' | 'bottom-right'
  onPreviewExportButtonPositionChange: (position: 'top-right' | 'bottom-right') => void
  spellCheck: boolean
  onSpellCheckChange: (value: boolean) => void
  spellCheckLanguage: string
  onSpellCheckLanguageChange: (language: string) => void
  showLineNumbers: boolean
  onShowLineNumbersChange: (value: boolean) => void
  showStatusBar: boolean
  onShowStatusBarChange: (value: boolean) => void
  swapToolbarAndStatusBar: boolean
  onSwapToolbarAndStatusBarChange: (value: boolean) => void
  swapToolbarLayout: boolean
  onSwapToolbarLayoutChange: (value: boolean) => void
  appTheme: AppTheme
  onAppThemeChange: (appTheme: AppTheme) => void
  accentColor: AccentColor
  customAccentColor: string
  onAccentColorChange: (color: AccentColor) => void
  onCustomAccentColorChange: (hex: string) => void
  toolbarButtonOrder: ToolbarStyleButtonId[]
  visibleToolbarButtons: ToolbarStyleButtonId[]
  onToolbarButtonOrderChange: (order: ToolbarStyleButtonId[]) => void
  onVisibleToolbarButtonsChange: (buttons: ToolbarStyleButtonId[]) => void
  onResetToDefaults: () => void
  onExportSettings: () => void
  onImportSettings: () => Promise<void>
}
