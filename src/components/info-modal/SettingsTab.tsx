import React from 'react'
import type { Dispatch, RefObject, SetStateAction } from 'react'
import { darkenHexColor, PRESET_ACCENT_COLORS } from '../../utils/accentColor'
import type { AppTheme } from '../../utils/appThemes'
import { ToolbarLoadoutEditor } from '../ToolbarLoadoutEditor'
import { APP_LANGUAGES, translate, type AppLanguage } from '../../i18n'
import { SETTINGS_CATEGORIES } from './settingsSearch'
import type { InfoModalProps } from './types'

interface SettingsCategory {
  name: string
  emoji: string
}

interface SettingsTabProps {
  info: InfoModalProps
  modalRef: RefObject<HTMLDivElement | null>
  settingsPaneRef: RefObject<HTMLDivElement | null>
  settingsQuery: string
  setSettingsQuery: (query: string) => void
  settingsResultCount: number
  currentCategory: SettingsCategory
  setCurrentCategory: Dispatch<SetStateAction<SettingsCategory>>
  spellCheckLanguageDraft: string
  setSpellCheckLanguageDraft: (language: string) => void
}

export function SettingsTab({
  info,
  modalRef,
  settingsPaneRef,
  settingsQuery,
  setSettingsQuery,
  settingsResultCount,
  currentCategory,
  setCurrentCategory,
  spellCheckLanguageDraft,
  setSpellCheckLanguageDraft,
}: SettingsTabProps): React.JSX.Element {
  const {
    language, onLanguageChange, theme, onThemeChange, highContrast, onHighContrastChange,
    dyslexiaFont, onDyslexiaFontChange, highPerformance, onHighPerformanceChange,
    showBackdrop, onShowBackdropChange, showShadow, onShowShadowChange, realTimePreview,
    onRealTimePreviewChange, previewMode, onPreviewModeChange, splitDirection,
    onSplitDirectionChange, showPreviewExportButton, onShowPreviewExportButtonChange,
    previewExportButtonPosition, onPreviewExportButtonPositionChange, spellCheck,
    onSpellCheckChange, spellCheckLanguage, onSpellCheckLanguageChange, showLineNumbers,
    onShowLineNumbersChange, showStatusBar, onShowStatusBarChange, swapToolbarAndStatusBar,
    onSwapToolbarAndStatusBarChange, swapToolbarLayout, onSwapToolbarLayoutChange, appTheme,
    onAppThemeChange, accentColor, customAccentColor, onAccentColorChange,
    onCustomAccentColorChange, toolbarButtonOrder, visibleToolbarButtons,
    onToolbarButtonOrderChange, onVisibleToolbarButtonsChange, onResetToDefaults,
    onExportSettings, onImportSettings,
  } = info
  const t = (text: string) => translate(language, text)
  const customThemeActive = appTheme !== 'none'

  return (
                        <div className="tab-pane" ref={settingsPaneRef}>
              <div className="settings-sticky-header">
                <div className="settings-current-category">
                                    <select
                    className="category-select"
                    value={SETTINGS_CATEGORIES.includes(currentCategory.name as typeof SETTINGS_CATEGORIES[number]) ? currentCategory.name : SETTINGS_CATEGORIES[0]}
                    aria-label={t('Jump to settings category')}
                    onChange={(event) => {
                      const category = event.target.value
                      const header = Array.from(settingsPaneRef.current?.querySelectorAll<HTMLElement>('.settings-category-header h3') ?? [])
                        .find((heading) => heading.textContent?.trim() === t(category))
                        ?.closest<HTMLElement>('.settings-category-header')
                      const modal = modalRef.current
                      if (!header || !modal) return
                      const modalRect = modal.getBoundingClientRect()
                      const headerRect = header.getBoundingClientRect()
                      const stickyHeader = settingsPaneRef.current?.querySelector<HTMLElement>('.settings-sticky-header')
                      const offset = stickyHeader?.getBoundingClientRect().height ?? 0
                      modal.scrollTo({
                        top: modal.scrollTop + headerRect.top - modalRect.top - offset,
                        behavior: 'smooth',
                      })
                      setCurrentCategory({ name: category, emoji: '' })
                    }}
                  >
                    {SETTINGS_CATEGORIES.map((category) => <option key={category} value={category}>{t(category)}</option>)}
                  </select>
                  <label className="settings-search">

                    <span className="settings-search-icon" aria-hidden="true">⌕</span>
                    <input
                      type="search"
                      value={settingsQuery}
                      onChange={(event) => setSettingsQuery(event.target.value)}
                      placeholder={t('Search settings...')}
                      aria-label={t('Search settings by name or description')}
                    />
                    {settingsQuery && (
                      <button type="button" className="settings-search-clear" onClick={() => setSettingsQuery('')} aria-label={t('Clear settings search')}>×</button>
                    )}
                  </label>
                  {settingsQuery && <span className="settings-search-count" aria-live="polite">{settingsResultCount} {t('found')}</span>}
                </div>
              </div>

              <div className="settings-category-header">
                <h3 className="settings-category-title">{t('Appearance')}</h3>
                <p className="settings-category-desc">{t('Customize theme, colors, and visual effects')}</p>
              </div>
              <div className="settings-group">
                <label className="setting-item" style={{ marginTop: '1rem' }}>
                  <span className="checkbox-label" style={{ display: 'block', marginBottom: '0.5rem' }}>{t('Interface Language')}</span>
                  <select
                    value={language}
                    onChange={(event) => onLanguageChange(event.target.value as AppLanguage)}
                    className="theme-select"
                    aria-label={t('Interface Language')}
                  >
                    {APP_LANGUAGES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
                <small>{t('Choose the language used throughout the app interface.')}</small>
                
                <label className="setting-item">
                  <span className="checkbox-label" style={{ display: 'block', marginBottom: '0.5rem' }}>{t('Custom Theme')}</span>
                  <select
                    value={appTheme}
                    onChange={(e) => onAppThemeChange(e.target.value as AppTheme)}
                    className="theme-select"
                    aria-label={t('Custom Theme')}
                  >
                    <option value="none">{t('None (Theme + Accent Color)')}</option>
                    <option value="christmas">{t('Christmas')}</option>
                  </select>
                </label>
                <small>{t('A custom theme replaces the Theme and Accent Color settings while it is active. Your choices return when you select None.')}</small>

                <label className="setting-item" style={{ marginTop: '1rem' }}>
                  <span className="checkbox-label" style={{ display: 'block', marginBottom: '0.5rem' }}>{t('Theme')}</span>
                  <select
                    value={theme}
                    onChange={(e) => onThemeChange(e.target.value as 'system' | 'light' | 'dark')}
                    className="theme-select"
                    disabled={customThemeActive}
                  >
                    <option value="system">{t('System Theme')}</option>
                    <option value="light">{t('Light Theme')}</option>
                    <option value="dark">{t('Dark Theme')}</option>
                  </select>
                </label>
                <small>{t('System Theme follows your device settings')}</small>

                <label className="setting-item" style={{ marginTop: '1rem' }}>
                  <span className="checkbox-label" style={{ display: 'block', marginBottom: '0.5rem' }}>{t('Accent Color')}</span>
                  <div className="accent-color-selector">
                    {PRESET_ACCENT_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`accent-color-option accent-${color} ${accentColor === color ? 'active' : ''}`}
                        onClick={() => onAccentColorChange(color)}
                        title={color.charAt(0).toUpperCase() + color.slice(1)}
                        aria-label={color}
                        disabled={customThemeActive}
                      />
                    ))}
                    <button
                      type="button"
                      className={`accent-color-option accent-custom ${accentColor === 'custom' ? 'active' : ''}`}
                      style={{
                        background: `linear-gradient(135deg, ${customAccentColor}, ${darkenHexColor(customAccentColor)})`
                      }}
                      onClick={() => onAccentColorChange('custom')}
                        title={t('Custom')}
                      aria-label={t('Custom accent color')}
                      disabled={customThemeActive}
                    />
                  </div>
                  <div className="accent-color-custom-row">
                    <input
                      type="color"
                      className="accent-color-custom-input"
                      value={customAccentColor}
                      onChange={(e) => onCustomAccentColorChange(e.target.value)}
                      aria-label={t('Pick custom accent color')}
                      disabled={customThemeActive}
                    />
                    <span className="accent-color-custom-label">{t('Custom color')}</span>
                  </div>
                </label>
                <small>{t('Choose a preset or pick a custom accent for highlights and interactive elements')}</small>
              </div>

              <h3>{t('Visual & Performance')}</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showBackdrop}
                    onChange={(e) => onShowBackdropChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Show Backdrop Blur')}</span>
                </label>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showShadow}
                    onChange={(e) => onShowShadowChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Show Shadow Effects')}</span>
                </label>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={highPerformance}
                    onChange={(e) => onHighPerformanceChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('High Performance Mode')}</span>
                </label>
                <small>{t('Reduces animations and visual effects for better performance on slower devices')}</small>
              </div>
                
                <div className="settings-section-divider"></div>

                <div className="settings-category-header">
                  <h3 className="settings-category-title">{t('Accessibility')}</h3>
                  <p className="settings-category-desc">{t('Adjust contrast and typography to make the app easier to use')}</p>
                </div>
                <div className="settings-group">
                  <label className="setting-item">
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(event) => onHighContrastChange(event.target.checked)}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">{t('High Contrast Mode')}</span>
                  </label>
                  <small>{t('Uses stronger colors and clearer borders throughout the interface.')}</small>
                  <label className="setting-item" style={{ marginTop: '0.75rem' }}>
                    <input
                      type="checkbox"
                      checked={dyslexiaFont}
                      onChange={(event) => onDyslexiaFontChange(event.target.checked)}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">{t('Dyslexia-Friendly Font')}</span>
                  </label>
                  <small>{t('Applies the bundled OpenDyslexic font with a sans-serif fallback. Font preferences differ, so choose what works best for you.')}</small>
                </div>

                <div className="settings-section-divider"></div>

                <div className="settings-category-header">
                  <h3 className="settings-category-title">{t('Toolbar')}</h3>
                <p className="settings-category-desc">{t('Choose which markdown style buttons appear and in which order')}</p>
              </div>
              <div className="settings-group">
                              <ToolbarLoadoutEditor
                                                buttonOrder={toolbarButtonOrder}
                                                visibleButtons={visibleToolbarButtons}
                                                onButtonOrderChange={onToolbarButtonOrderChange}
                                                onVisibleButtonsChange={onVisibleToolbarButtonsChange}
                                language={language}
                              />
                            </div>
                            
              <div className="settings-section-divider"></div>

              <div className="settings-category-header">
                <h3 className="settings-category-title">{t('Editor & Preview')}</h3>
                <p className="settings-category-desc">{t('Control the way you edit markdown')}</p>
              </div>

              <h3>{t('Preview Mode')}</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={realTimePreview}
                    onChange={(e) => onRealTimePreviewChange(e.target.checked)}
                    disabled={previewMode === 'in-preview'}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Real-Time Preview')}</span>
                </label>
                <small>{t(previewMode === 'in-preview' ? 'In-preview editing always updates as you type so formatting remains visible.' : 'When disabled, use the "Update Preview" button to refresh the rendered preview manually.')}</small>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={spellCheck}
                    onChange={(e) => onSpellCheckChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Enable Spell Checking')}</span>
                </label>
                                <label className="setting-item" style={{ marginTop: '0.75rem' }}>
                                  <span className="checkbox-label">{t('Spell-check language (BCP 47)')}</span>
                                  <input
                                    type="text"
                                    className="theme-select"
                                    value={spellCheckLanguageDraft}
                                    placeholder="e.g. en-US, fr-FR, zh-Hans"
                                    aria-label={t('Spell-check language tag')}
                                    autoCapitalize="off"
                                    spellCheck={false}
                                    onChange={(event) => setSpellCheckLanguageDraft(event.target.value)}
                                    onBlur={() => {
                                      try {
                                        const normalized = Intl.getCanonicalLocales(spellCheckLanguageDraft.trim())[0]
                                        if (normalized) {
                                          setSpellCheckLanguageDraft(normalized)
                                          onSpellCheckLanguageChange(normalized)
                                        } else {
                                          setSpellCheckLanguageDraft(spellCheckLanguage)
                                        }
                                      } catch {
                                        setSpellCheckLanguageDraft(spellCheckLanguage)
                                      }
                                    }}
                                  />
                                </label>
                                <small>{t('Uses the selected browser/system dictionary when available. Enter a language tag such as fr, es-MX, or zh-Hans.')}</small>
                                <label className="setting-item">
                                  <input
                                    type="checkbox"
                                    checked={showLineNumbers}
                    onChange={(e) => onShowLineNumbersChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Show Line Numbers')}</span>
                </label>
              </div>

              <h3>{t('Toolbar and Status Bar')}</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showStatusBar}
                    onChange={(e) => onShowStatusBarChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Show Status Bar')}</span>
                </label>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={swapToolbarAndStatusBar}
                    onChange={(e) => onSwapToolbarAndStatusBarChange(e.target.checked)}
                    className="checkbox-input"
                  />
                                    <span className="checkbox-label">{t('Swap Toolbar and Status Bar')}</span>
                  </label>
                  <label className="setting-item">
                    <input
                      type="checkbox"
                      checked={swapToolbarLayout}
                      onChange={(e) => onSwapToolbarLayoutChange(e.target.checked)}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">{t('Swap Toolbar Layout')}</span>
                  </label>
                  <small>{t('Move info, export, and filename to the left and markdown buttons to the right.')}</small>
              </div>

              <h3>{t('Preview Layout')}</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="radio"
                    name="preview-mode"
                    checked={previewMode === 'split'}
                    onChange={() => onPreviewModeChange('split')}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Split view (Editor + Preview)')}</span>
                </label>
                <label className="setting-item">
                  <input
                    type="radio"
                    name="preview-mode"
                    checked={previewMode === 'separate'}
                      onChange={() => onPreviewModeChange('separate')}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">{t('Separate preview window')}</span>
                </label>
                <label className="setting-item">
                    <input
                      type="radio"
                      name="preview-mode"
                      checked={previewMode === 'in-preview'}
                      onChange={() => onPreviewModeChange('in-preview')}
                      className="checkbox-input"
                    />
                      <span className="checkbox-label">{t('In-preview editing')}</span>
                </label>
                <small>{t('Split mode shows editor and preview side-by-side. Separate mode swaps the main area between editor and preview. In-preview editing combines both panes so formatting is visible while you type.')}</small>
                <label className="setting-item" style={{ marginTop: '0.75rem' }}>
                  <span className="checkbox-label">{t('Panes split order')}</span>
                  <select
                    value={splitDirection}
                    onChange={(e) => onSplitDirectionChange(e.target.value as 'horizontal' | 'vertical')}
                    className="theme-select"
                    disabled={previewMode !== 'split'}
                  >
                    <option value="horizontal">{t('Standard')}</option>
                    <option value="vertical">{t('Inverted')}</option>
                  </select>
                </label>
                <small>{t('This option affects desktop split mode only')}</small>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showPreviewExportButton}
                    onChange={(e) => onShowPreviewExportButtonChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">{t('Show Export button in preview')}</span>
                </label>
                <label className="setting-item">
                  <span className="checkbox-label">{t('Export button position')}</span>
                  <select
                    value={previewExportButtonPosition}
                    onChange={(e) => onPreviewExportButtonPositionChange(e.target.value as 'top-right' | 'bottom-right')}
                    className="theme-select"
                    disabled={!showPreviewExportButton}
                  >
                    <option value="top-right">{t('Right top corner')}</option>
                    <option value="bottom-right">{t('Right bottom corner')}</option>
                  </select>
                </label>
              </div>

              <h3>{t('Editor Keyboard Shortcuts')}</h3>

              <ul className="shortcuts-list">
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>S</kbd> — {t('Export as .md file')}
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> — {t('Toggle spell checking')}
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>N</kbd> — {t('Toggle line numbers')}
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd> — {t('Toggle preview panel (separate mode only)')}
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Z</kbd> — {t('Undo')}
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> — {t('Redo')}
                </li>
                <li>
                  <kbd>Esc</kbd> — {t('Close this dialog')}
                </li>
              </ul>

                            <div className="settings-section-divider"></div>

              <div className="settings-category-header">
                <h3 className="settings-category-title">{t('Settings manipulation')}</h3>
                <p className="settings-category-desc">{t('Transfer settings to another device or reset current ones to defaults')}</p>
              </div>

              <h3>{t('Settings Transfer')}</h3>
                            <p className="reset-description">{t('Export your settings to a file or import settings from a previously exported file.')}</p>
                            <div className="settings-manipulation-buttons">
                              <button
                                className="export-button"
                                onClick={onExportSettings}
                              >
                                {t('⬇ Export Settings')}
                              </button>
                              <button
                                className="import-button"
                                onClick={() => {
                                  onImportSettings().catch(() => {
                                    alert(t('Failed to import settings. Make sure the file is a valid settings JSON file.'))
                                  })
                                }}
                              >
                                {t('⬆ Import Settings')}
                              </button>
                            </div>

                            <h3>{t('Reset Application')}</h3>
                            <p className="reset-description">{t('Reset all settings to their default values.')}</p>
                            <button
                              className="reset-button"
                              onClick={() => {
                                if (confirm(t('Are you sure? This will reset all settings to default values.'))) {
                                  onResetToDefaults()
                                }
                              }}
                            >
                              {t('Reset to Defaults')}
                            </button>
            </div>
  )
}
