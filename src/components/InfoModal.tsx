import React, { useEffect, useRef, useState } from 'react'
import { getRandomTip, getRandomTipExcluding, type Tip } from '../data/tips'
import { InfoInIcon, LightbulbIcon, SettingsIcon, SparklesIcon } from './Icons'
import { translate } from '../i18n'
import {
  InfoTab,
  SettingsTab,
  TipsTab,
  WhatsNewTab,
  useModalFocus,
  useSettingsCategory,
  useSettingsSearch,
} from './info-modal'
import type { InfoModalProps } from './info-modal/types'

export function InfoModal(props: InfoModalProps): React.JSX.Element | null {
  const {
    language,
    isOpen,
    onClose,
    activeTab,
    onTabChange,
    theme,
    accentColor,
    spellCheckLanguage,
    toolbarButtonOrder,
    visibleToolbarButtons,
  } = props
  const t = (text: string) => translate(language, text)
  const modalRef = useRef<HTMLDivElement | null>(null)
  const settingsPaneRef = useRef<HTMLDivElement | null>(null)
  const [currentTip, setCurrentTip] = useState<Tip>(getRandomTip())
  const [settingsQuery, setSettingsQuery] = useState('')
  const [spellCheckLanguageDraft, setSpellCheckLanguageDraft] = useState(spellCheckLanguage)
  const settingsResultCount = useSettingsSearch({
    activeTab,
    query: settingsQuery,
    paneRef: settingsPaneRef,
    theme,
    accentColor,
    toolbarButtonOrder,
    visibleToolbarButtons,
    language,
  })
  const [currentCategory, setCurrentCategory] = useSettingsCategory(activeTab, language, modalRef)
  useModalFocus(isOpen, modalRef, onClose)

  useEffect(() => {
    setSpellCheckLanguageDraft(spellCheckLanguage)
  }, [spellCheckLanguage])

  useEffect(() => {
    // Generate a new random tip when tips tab is opened
    if (activeTab === 'tips') {
      const timer = setTimeout(() => {
        setCurrentTip(prevTip => getRandomTipExcluding(prevTip))
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [activeTab])

    const tabOrder = ['settings', 'tips', 'info', 'whatsnew'] as const
  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const currentIndex = tabOrder.findIndex((tab) => `info-tab-${tab}` === event.currentTarget.id)
    let nextIndex = currentIndex
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabOrder.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabOrder.length) % tabOrder.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabOrder.length - 1
    else return

    event.preventDefault()
    const nextTab = tabOrder[nextIndex]
    onTabChange(nextTab)
    document.getElementById(`info-tab-${nextTab}`)?.focus()
  }

  if (!isOpen) return null

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-title"
        ref={modalRef}
        tabIndex={-1}
      >
        <h2 id="info-title">MD-Notepad</h2>

        <div className="modal-tabs" role="tablist" aria-label={t('Information and settings')}>
          <button
                        id="info-tab-settings"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'settings' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => onTabChange('settings')}
            aria-selected={activeTab === 'settings'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <SettingsIcon />
            </span>
            <span>{t('Settings')}</span>
          </button>
          <button
                        id="info-tab-tips"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'tips' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'tips' ? 'active' : ''}`}
            onClick={() => onTabChange('tips')}
            aria-selected={activeTab === 'tips'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <LightbulbIcon />
            </span>
            <span>{t('Tips')}</span>
          </button>
          <button
                        id="info-tab-info"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'info' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'info' ? 'active' : ''}`}
            onClick={() => onTabChange('info')}
            aria-selected={activeTab === 'info'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <InfoInIcon />
            </span>
            <span>{t('Info')}</span>
          </button>
          <button
                        id="info-tab-whatsnew"
                        aria-controls="info-tabpanel"
            tabIndex={activeTab === 'whatsnew' ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            className={`tab-button ${activeTab === 'whatsnew' ? 'active' : ''}`}
            onClick={() => onTabChange('whatsnew')}
            aria-selected={activeTab === 'whatsnew'}
            role="tab"
          >
            <span className="tab-button-icon" aria-hidden="true">
              <SparklesIcon />
            </span>
            <span>{t("What's New")}</span>
          </button>
        </div>

        <div className="modal-content" id="info-tabpanel" role="tabpanel" aria-labelledby={`info-tab-${activeTab}`}>
          {activeTab === 'whatsnew' && <WhatsNewTab translate={t} />}
          {activeTab === 'settings' && (
<<<<<<< HEAD
            <SettingsTab
              info={props}
              modalRef={modalRef}
              settingsPaneRef={settingsPaneRef}
              settingsQuery={settingsQuery}
              setSettingsQuery={setSettingsQuery}
              settingsResultCount={settingsResultCount}
              currentCategory={currentCategory}
              setCurrentCategory={setCurrentCategory}
              spellCheckLanguageDraft={spellCheckLanguageDraft}
              setSpellCheckLanguageDraft={setSpellCheckLanguageDraft}
            />
=======
                        <div className="tab-pane" ref={settingsPaneRef}>
              <div className="settings-sticky-header">
                <div className="settings-current-category">
                                    <select
                    className="category-select"
                    value={SETTINGS_CATEGORIES.includes(currentCategory.name as typeof SETTINGS_CATEGORIES[number]) ? currentCategory.name : SETTINGS_CATEGORIES[0]}
                    aria-label="Jump to settings category"
                    onChange={(event) => {
                      const category = event.target.value
                      const header = Array.from(settingsPaneRef.current?.querySelectorAll<HTMLElement>('.settings-category-header h3') ?? [])
                        .find((heading) => heading.textContent?.trim() === category)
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
                    {SETTINGS_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                  <label className="settings-search">

                    <span className="settings-search-icon" aria-hidden="true">⌕</span>
                    <input
                      type="search"
                      value={settingsQuery}
                      onChange={(event) => setSettingsQuery(event.target.value)}
                      placeholder="Search settings..."
                      aria-label="Search settings by name or description"
                    />
                    {settingsQuery && (
                      <button type="button" className="settings-search-clear" onClick={() => setSettingsQuery('')} aria-label="Clear settings search">×</button>
                    )}
                  </label>
                  {settingsQuery && <span className="settings-search-count" aria-live="polite">{settingsResultCount} found</span>}
                </div>
              </div>

              <div className="settings-category-header">
                <h3 className="settings-category-title">Appearance</h3>
                <p className="settings-category-desc">Customize theme, colors, and visual effects</p>
              </div>
              <div className="settings-group">
                <label className="setting-item">
                  <span className="checkbox-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Theme</span>
                  <select
                    value={theme}
                    onChange={(e) => onThemeChange(e.target.value as 'system' | 'light' | 'dark')}
                    className="theme-select"
                  >
                    <option value="system">System Theme</option>
                    <option value="light">Light Theme</option>
                    <option value="dark">Dark Theme</option>
                  </select>
                </label>
                <small>System Theme follows your device settings</small>

                <label className="setting-item" style={{ marginTop: '1rem' }}>
                  <span className="checkbox-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Accent Color</span>
                  <div className="accent-color-selector">
                    {PRESET_ACCENT_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`accent-color-option accent-${color} ${accentColor === color ? 'active' : ''}`}
                        onClick={() => onAccentColorChange(color)}
                        title={color.charAt(0).toUpperCase() + color.slice(1)}
                        aria-label={color}
                      />
                    ))}
                    <button
                      type="button"
                      className={`accent-color-option accent-custom ${accentColor === 'custom' ? 'active' : ''}`}
                      style={{
                        background: `linear-gradient(135deg, ${customAccentColor}, ${darkenHexColor(customAccentColor)})`
                      }}
                      onClick={() => onAccentColorChange('custom')}
                      title="Custom"
                      aria-label="Custom accent color"
                    />
                  </div>
                  <div className="accent-color-custom-row">
                    <input
                      type="color"
                      className="accent-color-custom-input"
                      value={customAccentColor}
                      onChange={(e) => onCustomAccentColorChange(e.target.value)}
                      aria-label="Pick custom accent color"
                    />
                    <span className="accent-color-custom-label">Custom color</span>
                  </div>
                </label>
                <small>Choose a preset or pick a custom accent for highlights and interactive elements</small>
              </div>

              <h3>Visual & Performance</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showBackdrop}
                    onChange={(e) => onShowBackdropChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Show Backdrop Blur</span>
                </label>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showShadow}
                    onChange={(e) => onShowShadowChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Show Shadow Effects</span>
                </label>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={highPerformance}
                    onChange={(e) => onHighPerformanceChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">High Performance Mode</span>
                </label>
                <small>Reduces animations and visual effects for better performance on slower devices</small>
              </div>
                
                <div className="settings-section-divider"></div>

                <div className="settings-category-header">
                  <h3 className="settings-category-title">Accessibility</h3>
                  <p className="settings-category-desc">Adjust contrast and typography to make the app easier to use</p>
                </div>
                <div className="settings-group">
                  <label className="setting-item">
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(event) => onHighContrastChange(event.target.checked)}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">High Contrast Mode</span>
                  </label>
                  <small>Uses stronger colors and clearer borders throughout the interface.</small>
                  <label className="setting-item" style={{ marginTop: '0.75rem' }}>
                    <input
                      type="checkbox"
                      checked={dyslexiaFont}
                      onChange={(event) => onDyslexiaFontChange(event.target.checked)}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">Dyslexia-Friendly Font</span>
                  </label>
                  <small>Applies the bundled OpenDyslexic font with a sans-serif fallback. Font preferences differ, so choose what works best for you.</small>
                </div>

                <div className="settings-section-divider"></div>

                <div className="settings-category-header">
                  <h3 className="settings-category-title">Toolbar</h3>
                <p className="settings-category-desc">Choose which markdown style buttons appear and in which order</p>
              </div>
              <div className="settings-group">
                              <ToolbarLoadoutEditor
                                                buttonOrder={toolbarButtonOrder}
                                                visibleButtons={visibleToolbarButtons}
                                                onButtonOrderChange={onToolbarButtonOrderChange}
                                                onVisibleButtonsChange={onVisibleToolbarButtonsChange}
                                              />
                            </div>
                            
              <div className="settings-section-divider"></div>

              <div className="settings-category-header">
                <h3 className="settings-category-title">Editor & Preview</h3>
                <p className="settings-category-desc">Control the way you edit markdown</p>
              </div>

              <h3>Preview Mode</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={realTimePreview}
                    onChange={(e) => onRealTimePreviewChange(e.target.checked)}
                    disabled={previewMode === 'in-preview'}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Real-Time Preview</span>
                </label>
                <small>{previewMode === 'in-preview' ? 'In-preview editing always updates as you type so formatting remains visible.' : 'When disabled, use the "Update Preview" button to refresh the rendered preview manually.'}</small>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={spellCheck}
                    onChange={(e) => onSpellCheckChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Enable Spell Checking</span>
                </label>
                                <label className="setting-item" style={{ marginTop: '0.75rem' }}>
                                  <span className="checkbox-label">Spell-check language (BCP 47)</span>
                                  <input
                                    type="text"
                                    className="theme-select"
                                    value={spellCheckLanguageDraft}
                                    placeholder="e.g. en-US, fr-FR, pt-BR"
                                    aria-label="Spell-check language tag"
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
                                <small>
                                  Spelling, grammar, and Markdown syntax issues are underlined in the editor.
                                  English, English (UK), French, German, and Spanish dictionaries are bundled;
                                  Dutch, Russian, Polish, Ukrainian, Swedish, Czech, Danish, Romanian, Slovak,
                                  Slovenian, Turkish, and Bulgarian are downloaded on first use and cached locally.
                                  Other languages use your browser's native spell checker.
                                  Enter a language tag such as fr, es-MX, or pt-BR.
                                </small>
                                <label className="setting-item">
                                  <input
                                    type="checkbox"
                                    checked={showLineNumbers}
                    onChange={(e) => onShowLineNumbersChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Show Line Numbers</span>
                </label>
              </div>

              <h3>Toolbar and Status Bar</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showStatusBar}
                    onChange={(e) => onShowStatusBarChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Show Status Bar</span>
                </label>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={swapToolbarAndStatusBar}
                    onChange={(e) => onSwapToolbarAndStatusBarChange(e.target.checked)}
                    className="checkbox-input"
                  />
                                    <span className="checkbox-label">Swap Toolbar and Status Bar</span>
                  </label>
                  <label className="setting-item">
                    <input
                      type="checkbox"
                      checked={swapToolbarLayout}
                      onChange={(e) => onSwapToolbarLayoutChange(e.target.checked)}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">Swap Toolbar Layout</span>
                  </label>
                  <small>Move info, export, and filename to the left and markdown buttons to the right.</small>
              </div>

              <h3>Preview Layout</h3>
              <div className="settings-group">
                <label className="setting-item">
                  <input
                    type="radio"
                    name="preview-mode"
                    checked={previewMode === 'split'}
                    onChange={() => onPreviewModeChange('split')}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Split view (Editor + Preview)</span>
                </label>
                <label className="setting-item">
                  <input
                    type="radio"
                    name="preview-mode"
                    checked={previewMode === 'separate'}
                      onChange={() => onPreviewModeChange('separate')}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">Separate preview window</span>
                </label>
                <label className="setting-item">
                    <input
                      type="radio"
                      name="preview-mode"
                      checked={previewMode === 'in-preview'}
                      onChange={() => onPreviewModeChange('in-preview')}
                      className="checkbox-input"
                    />
                    <span className="checkbox-label">In-preview editing</span>
                </label>
                <small>Split mode shows editor and preview side-by-side. Separate mode swaps the main area between editor and preview. In-preview editing combines both panes so formatting is visible while you type.</small>
                <label className="setting-item" style={{ marginTop: '0.75rem' }}>
                  <span className="checkbox-label">Panes split order</span>
                  <select
                    value={splitDirection}
                    onChange={(e) => onSplitDirectionChange(e.target.value as 'horizontal' | 'vertical')}
                    className="theme-select"
                    disabled={previewMode !== 'split'}
                  >
                    <option value="horizontal">Standard</option>
                    <option value="vertical">Inverted</option>
                  </select>
                </label>
                <small>This option affects desktop split mode only</small>
                <label className="setting-item">
                  <input
                    type="checkbox"
                    checked={showPreviewExportButton}
                    onChange={(e) => onShowPreviewExportButtonChange(e.target.checked)}
                    className="checkbox-input"
                  />
                  <span className="checkbox-label">Show Export button in preview</span>
                </label>
                <label className="setting-item">
                  <span className="checkbox-label">Export button position</span>
                  <select
                    value={previewExportButtonPosition}
                    onChange={(e) => onPreviewExportButtonPositionChange(e.target.value as 'top-right' | 'bottom-right')}
                    className="theme-select"
                    disabled={!showPreviewExportButton}
                  >
                    <option value="top-right">Right top corner</option>
                    <option value="bottom-right">Right bottom corner</option>
                  </select>
                </label>
              </div>

              <h3>Editor Keyboard Shortcuts</h3>

              <ul className="shortcuts-list">
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>S</kbd> — Export as .md file
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>S</kbd> — Toggle spell checking
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>N</kbd> — Toggle line numbers
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>P</kbd> — Toggle preview panel (separate mode only)
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Z</kbd> — Undo
                </li>
                <li>
                  <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> — Redo
                </li>
                <li>
                  <kbd>Esc</kbd> — Close this dialog
                </li>
              </ul>

                            <div className="settings-section-divider"></div>

              <div className="settings-category-header">
                <h3 className="settings-category-title">Settings manipulation</h3>
                <p className="settings-category-desc">Transfer settings to another device or reset current ones to defaults</p>
              </div>

              <h3>Settings Transfer</h3>
                            <p className="reset-description">Export your settings to a file or import settings from a previously exported file.</p>
                            <div className="settings-manipulation-buttons">
                              <button
                                className="export-button"
                                onClick={onExportSettings}
                              >
                                ⬇ Export Settings
                              </button>
                              <button
                                className="import-button"
                                onClick={() => {
                                  onImportSettings().catch(() => {
                                    alert('Failed to import settings. Make sure the file is a valid settings JSON file.')
                                  })
                                }}
                              >
                                ⬆ Import Settings
                              </button>
                            </div>

                            <h3>Reset Application</h3>
                            <p className="reset-description">Reset all settings to their default values.</p>
                            <button
                              className="reset-button"
                              onClick={() => {
                                if (confirm('Are you sure? This will reset all settings to default values.')) {
                                  onResetToDefaults()
                                }
                              }}
                            >
                              Reset to Defaults
                            </button>
            </div>
>>>>>>> feature/spellcheck-status-icons
          )}

          {activeTab === 'tips' && (
            <TipsTab
              tip={currentTip}
              onNextTip={() => setCurrentTip((previousTip) => getRandomTipExcluding(previousTip))}
              translate={t}
            />
          )}
          {activeTab === 'info' && <InfoTab translate={t} />}
        </div>

        <div className="modal-actions">
          <button
            onClick={() => {
              onClose()
            }}
          >
            {t('Close')}
          </button>
        </div>
      </div>
    </div>
  )
}
