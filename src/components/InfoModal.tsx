import React, { useEffect, useRef, useState } from 'react'
import { CollapsibleSection } from './CollapsibleSection'
import { getRandomTip, getRandomTipExcluding, type Tip } from '../data/tips'
import { patchNotes } from '../data/patchNotes'
import { type AccentColor, PRESET_ACCENT_COLORS, darkenHexColor } from '../utils/accentColor'
import type { ToolbarStyleButtonId } from '../utils/toolbarButtons'
import { ToolbarLoadoutEditor } from './ToolbarLoadoutEditor'
import { InfoInIcon, LightbulbIcon, SettingsIcon, SparklesIcon } from './Icons'

function normalizeSearchText(value: string): string {
  return value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

function editDistance(first: string, second: string): number {
  const row = Array.from({ length: second.length + 1 }, (_, index) => index)
  for (let i = 1; i <= first.length; i += 1) {
    let diagonal = row[0]
    row[0] = i
    for (let j = 1; j <= second.length; j += 1) {
      const above = row[j]
      row[j] = first[i - 1] === second[j - 1]
        ? diagonal
        : Math.min(diagonal + 1, row[j] + 1, row[j - 1] + 1)
      diagonal = above
    }
  }
  return row[second.length]
}

const SETTINGS_CATEGORIES = ['Appearance', 'Accessibility', 'Toolbar', 'Editor & Preview', 'Settings manipulation'] as const

function matchesSearch(text: string, query: string): boolean {

  const words = normalizeSearchText(text).split(' ').filter(Boolean)
  return normalizeSearchText(query).split(' ').filter(Boolean).every((term) => {
    if (words.some((word) => word.includes(term) || word.startsWith(term))) return true
    const tolerance = term.length < 4 ? 1 : Math.max(1, Math.floor(term.length * 0.3))
        return words.some((word) =>
      editDistance(term, word) <= tolerance ||
      editDistance(term, word.slice(0, term.length)) <= tolerance
    )

  })
}


interface InfoModalProps {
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

export function InfoModal({
  isOpen,
  onClose,
  activeTab,
  onTabChange,
    theme,
  onThemeChange,
  highContrast,
  onHighContrastChange,
  dyslexiaFont,
  onDyslexiaFontChange,
  highPerformance,
  onHighPerformanceChange,
  showBackdrop,
  onShowBackdropChange,
  showShadow,
  onShowShadowChange,
  realTimePreview,
  onRealTimePreviewChange,
        previewMode,
  onPreviewModeChange,
  splitDirection,
  onSplitDirectionChange,
  showPreviewExportButton,
  onShowPreviewExportButtonChange,
  previewExportButtonPosition,
  onPreviewExportButtonPositionChange,
    spellCheck,
  onSpellCheckChange,
  spellCheckLanguage,
  onSpellCheckLanguageChange,
    showLineNumbers,
  onShowLineNumbersChange,
    showStatusBar,
  onShowStatusBarChange,
    swapToolbarAndStatusBar,
  onSwapToolbarAndStatusBarChange,
  swapToolbarLayout,
  onSwapToolbarLayoutChange,
  accentColor,
  customAccentColor,
  onAccentColorChange,
  onCustomAccentColorChange,
  toolbarButtonOrder,
  visibleToolbarButtons,
  onToolbarButtonOrderChange,
  onVisibleToolbarButtonsChange,
  onResetToDefaults,
    onExportSettings,
    onImportSettings,
  }: InfoModalProps): React.JSX.Element | null {
    const modalRef = useRef<HTMLDivElement | null>(null)
  const settingsPaneRef = useRef<HTMLDivElement | null>(null)
  const prevFocusedRef = useRef<HTMLElement | null>(null)
  const [currentTip, setCurrentTip] = useState<Tip>(getRandomTip())
  const [settingsQuery, setSettingsQuery] = useState('')
    const [settingsResultCount, setSettingsResultCount] = useState(0)
  const [spellCheckLanguageDraft, setSpellCheckLanguageDraft] = useState(spellCheckLanguage)

  useEffect(() => {
    setSpellCheckLanguageDraft(spellCheckLanguage)
  }, [spellCheckLanguage])

  const [currentCategory, setCurrentCategory] = useState<{ name: string; emoji: string }>({ 
    name: 'Appearance', emoji: '' })

  useEffect(() => {
    // Generate a new random tip when tips tab is opened
    if (activeTab === 'tips') {
      const timer = setTimeout(() => {
        setCurrentTip(prevTip => getRandomTipExcluding(prevTip))
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [activeTab])

  useEffect(() => {
    const pane = settingsPaneRef.current
    if (!pane || activeTab !== 'settings') return

    const query = normalizeSearchText(settingsQuery)
    const searchable = Array.from(pane.querySelectorAll<HTMLElement>('.setting-item, .toolbar-loadout-item'))
    let visibleCount = 0
    searchable.forEach((item) => {
            const group = item.closest('.settings-group')
      const descriptions = group
        ? Array.from(group.querySelectorAll<HTMLElement>('small, .toolbar-loadout-hint')).map((element) => element.textContent ?? '').join(' ')
        : ''
      const searchableText = `${item.textContent ?? ''} ${descriptions}`

      const visible = !query || matchesSearch(searchableText, query)
      item.classList.toggle('settings-search-hidden', !visible)
      if (visible) visibleCount += 1
    })

    pane.querySelectorAll<HTMLElement>('.settings-group').forEach((group) => {
      const hasVisibleItem = Boolean(group.querySelector('.setting-item:not(.settings-search-hidden), .toolbar-loadout-item:not(.settings-search-hidden)'))
      group.classList.toggle('settings-search-hidden', Boolean(query) && !hasVisibleItem)
    })
    setSettingsResultCount(visibleCount)
  }, [activeTab, settingsQuery, theme, accentColor, toolbarButtonOrder, visibleToolbarButtons])

  // Track current category based on scroll position
  useEffect(() => {

    if (activeTab !== 'settings') return

    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement
      const pane = target.querySelector('.tab-pane') as HTMLElement
      if (!pane) return

      const categoryHeaders = pane.querySelectorAll('.settings-category-header h3')
      let closestCategory = { name: 'Appearance', emoji: '' }
      let closestDistance = Infinity

      categoryHeaders.forEach((header) => {
        const rect = header.getBoundingClientRect()
        const distance = Math.abs(rect.top - 100) // Top offset from modal
        if (distance < closestDistance && rect.top < 150) {
          closestDistance = distance
          const text = header.textContent || ''
          // Extract emoji and name
          const emojiMatch = text.match(/[\p{Emoji}]/u)
          const emoji = emojiMatch ? emojiMatch[0] : '📋'
          const name = text.replace(/[\p{Emoji}]/gu, '').trim()
          closestCategory = { name, emoji }
        }
      })

      setCurrentCategory(closestCategory)
    }

    const modal = modalRef.current
    if (modal) {
      modal.addEventListener('scroll', handleScroll, true)
      return () => modal.removeEventListener('scroll', handleScroll, true)
    }
  }, [activeTab])

  useEffect(() => {
    if (!isOpen) return
    prevFocusedRef.current = document.activeElement as HTMLElement | null
    const modal = modalRef.current
        const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab' || !modal) return

            const focusable = Array.from(modal.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )).filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden')
      if (focusable.length === 0) {
        e.preventDefault()
        modal.focus()
        return
      }

            const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const activeElement = document.activeElement
      if (!modal.contains(activeElement)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      } else if (e.shiftKey && (activeElement === first || activeElement === modal)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (activeElement === last || activeElement === modal)) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    setTimeout(() => modal?.focus(), 0)
    return () => {
      window.removeEventListener('keydown', onKey)
      prevFocusedRef.current?.focus()
    }
  }, [isOpen, onClose])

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

        <div className="modal-tabs" role="tablist" aria-label="Information and settings">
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
            <span>Settings</span>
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
            <span>Tips</span>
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
            <span>Info</span>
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
            <span>What's New</span>
          </button>
        </div>

        <div className="modal-content" id="info-tabpanel" role="tabpanel" aria-labelledby={`info-tab-${activeTab}`}>
          {activeTab === 'whatsnew' && (
            <div className="tab-pane">
              {patchNotes.map((patch) => (
                <CollapsibleSection 
                  key={patch.version} 
                                    title={(
                    <>
                      {patch.badges?.map((badge) => (
                        <span key={badge} className={`badge badge-${badge}`}>
                          {badge.charAt(0).toUpperCase() + badge.slice(1)}
                        </span>
                      ))}
                      <span>{`${patch.title}${patch.date ? ` (${patch.date})` : ''}`}</span>
                    </>
                  )}
                  defaultOpen={patch.defaultOpen || false}
                >
                  <ul className="tips-list">
                    {patch.entries.map((entry, idx) => (
                      <li key={idx}>
                        <span className={`badge badge-${entry.badge}`}>
                          {entry.badge.charAt(0).toUpperCase() + entry.badge.slice(1)}
                        </span>
                        <strong>{entry.title}</strong>
                        {entry.description && ` ${entry.description}`}
                      </li>
                    ))}
                  </ul>
                </CollapsibleSection>
              ))}
            </div>
          )}
          {activeTab === 'settings' && (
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
          )}

          {activeTab === 'tips' && (
            <div className="tab-pane">
              <div className="tip-card">
                <span className="tip-category">{currentTip.category}</span>
                <h3 className="tip-title">{currentTip.title}</h3>
                <p className="tip-content">{currentTip.content}</p>
                <button
                  className="tip-button"
                  onClick={() => setCurrentTip(prev => getRandomTipExcluding(prev))}
                >
                  Get Another Tip
                </button>
              </div>
            </div>
          )}

          {activeTab === 'info' && (
            <div className="tab-pane">
              <p>MD-Notepad is a minimal, fast Markdown editor with live preview, touch-friendly resizing, and responsive design.</p>
              <h3>Features</h3>
              <ul className="tips-list">
                <li>
                  <strong>Live Preview:</strong> See your Markdown rendered in real-time
                </li>
                <li>
                  <strong>Touch-Friendly:</strong> Resize panes with your finger on mobile devices
                </li>
                <li>
                  <strong>Responsive Design:</strong> Works perfectly on desktop and mobile
                </li>
                <li>
                  <strong>Export:</strong> Download your notes as .md files
                </li>
                <li>
                  <strong>Minimal UI:</strong> Focus on your content
                </li>
              </ul>
              <h3>Resources</h3>
              <ul className="resources-list">
                <li>
                  <a href="https://commonmark.org/help/" target="_blank" rel="noopener noreferrer">
                    Markdown Guide →
                  </a>
                </li>
                <li>
                  <a href="https://github.com/fEvarto/md-notepad" target="_blank" rel="noopener noreferrer">
                    GitHub Repository →
                  </a>
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button
            onClick={() => {
              onClose()
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
