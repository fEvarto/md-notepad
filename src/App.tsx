import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Toolbar, Editor, Preview, StatusBar } from './components'

const InfoModal = lazy(() =>
  import('./components/InfoModal').then(({ InfoModal: Modal }) => ({ default: Modal }))
)
import { useSettings, useResponsiveLayout, useResizer, useTextEditor, useSpellCheck } from './hooks'
import { summarizeDiagnostics } from './spellcheck/checker'
import {
  getVisibleToolbarButtons,
  limitToolbarButtons,
  PHONE_MAX_VISIBLE_BUTTONS,
  TABLET_MAX_VISIBLE_BUTTONS,
} from './utils/toolbarButtons'
import { getActiveStyles } from './utils/activeStyles'
import { translate } from './i18n'
import './styles/index.css'

// Load editor content from localStorage or return default
function getInitialEditorContent(): string {
  try {
    const saved = localStorage.getItem('md-notepad-content')
    return saved || '# Welcome to MD-Notepad\n\nStart typing *your* **markdown** ***here***...\n\n`console.log("Hello World")`'
  } catch {
    return '# Welcome to MD-Notepad\n\nStart typing *your* **markdown** ***here***...\n\n`console.log("Hello World")`'
  }
}

function App(): React.JSX.Element {
  const [value, setValue] = useState<string>(getInitialEditorContent())
  const [filename, setFilename] = useState<string>('note.md')
  const [editorSize, setEditorSize] = useState<number>(60)
  const [showInfo, setShowInfo] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<'settings' | 'tips' | 'info' | 'whatsnew'>('info')
  const [previewValue, setPreviewValue] = useState<string>(value)
  const [shownPane, setShownPane] = useState<'editor' | 'preview'>('editor')
  const [cursorPosition, setCursorPosition] = useState<number>(0)
  const [selection, setSelection] = useState({ start: 0, end: 0 })
  const [wrapToggleFeedback, setWrapToggleFeedback] = useState<'bold' | 'italic' | 'code' | 'spoiler' | 'strikethrough' | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const { isColumnLayout, isPhoneLayout, isTabletLayout } = useResponsiveLayout()
  const { language, theme, highContrast, dyslexiaFont, highPerformance, showBackdrop, showShadow, realTimePreview, previewMode, splitDirection, showPreviewExportButton, previewExportButtonPosition, spellCheck, spellCheckLanguage, showLineNumbers, showStatusBar, swapToolbarAndStatusBar, swapToolbarLayout, appTheme, accentColor, customAccentColor, toolbarButtonOrder, visibleToolbarButtons, setLanguage, setTheme, setAppTheme, setHighContrast, setDyslexiaFont, setHighPerformance, setShowBackdrop, setShowShadow, setRealTimePreview, setPreviewMode, setSplitDirection, setShowPreviewExportButton, setPreviewExportButtonPosition, setSpellCheck, setSpellCheckLanguage, setShowLineNumbers, setShowStatusBar, setSwapToolbarAndStatusBar, setSwapToolbarLayout, setAccentColor, setCustomAccentColor, setToolbarButtonOrder, setVisibleToolbarButtons, resetToDefaults, exportSettingsToFile, importSettingsFromFile } = useSettings()
  const { handleSeparatorMouseDown, handleSeparatorTouchStart } = useResizer(editorSize, setEditorSize, containerRef, splitDirection)
  const { applyWrap, toggleWrap, applySpoiler, toggleSpoiler, applyStrikethrough, toggleStrikethrough, applyLinePrefix, applyLink, applyImage, applyCodeBlock, applyTable, exportMarkdown } = useTextEditor(value, setValue, textareaRef)
  const {
    diagnostics,
    status: spellCheckStatus,
    dictionaryLabel,
    error: spellCheckError,
  } = useSpellCheck(value, spellCheck, spellCheckLanguage)
  const nativeSpellCheck = spellCheck && (spellCheckStatus === 'unavailable' || spellCheckStatus === 'error')
  const issueSummary = useMemo(() => summarizeDiagnostics(diagnostics), [diagnostics])
  const maxStyleButtons = useMemo(() => {
    if (isPhoneLayout) return PHONE_MAX_VISIBLE_BUTTONS
    if (isTabletLayout) return TABLET_MAX_VISIBLE_BUTTONS
    return Infinity
  }, [isPhoneLayout, isTabletLayout])

  const totalEnabledStyleButtons = useMemo(
    () => getVisibleToolbarButtons(toolbarButtonOrder, visibleToolbarButtons).length,
    [toolbarButtonOrder, visibleToolbarButtons]
  )

  const activeStyles = useMemo(
    () => getActiveStyles(value, selection.start, selection.end),
    [value, selection]
  )

  const finalVisibleToolbarButtons = useMemo(
    () =>
      limitToolbarButtons(
        getVisibleToolbarButtons(toolbarButtonOrder, visibleToolbarButtons),
        maxStyleButtons
      ),
    [toolbarButtonOrder, visibleToolbarButtons, maxStyleButtons]
  )
  const toolbarActions = useMemo(
    () => ({
      onBold: () => {
        const didRemove = toggleWrap('**')
        if (didRemove) setWrapToggleFeedback('bold')
      },
      onItalic: () => {
        const didRemove = toggleWrap('*')
        if (didRemove) setWrapToggleFeedback('italic')
      },
            onCode: () => {
        const didRemove = toggleWrap('`')
        if (didRemove) setWrapToggleFeedback('code')
      },
            onSpoiler: () => {
        const didRemove = toggleSpoiler()
        if (didRemove) setWrapToggleFeedback('spoiler')
      },
      onStrikethrough: () => {
        const didRemove = toggleStrikethrough()
        if (didRemove) setWrapToggleFeedback('strikethrough')
      },
      onH1: () => applyLinePrefix('# '),
      onH2: () => applyLinePrefix('## '),
      onList: () => applyLinePrefix('- '),
      onLink: applyLink,
      onImage: applyImage,
      onBlockquote: () => applyLinePrefix('> '),
      onCodeBlock: applyCodeBlock,
      onTable: applyTable,
    }),
    [toggleWrap, toggleSpoiler, toggleStrikethrough, applyLinePrefix, applyLink, applyImage, applyCodeBlock, applyTable]
  )

  // Save editor content to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('md-notepad-content', value)
    } catch {
      // Silently fail if localStorage is unavailable (quota exceeded, etc.)
    }
  }, [value])

  useEffect(() => {
    if (!wrapToggleFeedback) return
    const timeout = window.setTimeout(() => setWrapToggleFeedback(null), 280)
    return () => window.clearTimeout(timeout)
  }, [wrapToggleFeedback])

  // Handle keyboard shortcuts for markdown actions and app commands
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return

      const key = e.key.toLowerCase()
      const isEditorFocused = document.activeElement === textareaRef.current

      // Keep native undo/redo behavior in the textarea
      if (key === 'z' || key === 'y') {
        return
      }

      if (key === 's' && !e.altKey) {
        e.preventDefault()
        exportMarkdown(filename)
        return
      }

      if (isEditorFocused) {
        if (key === 'b' && !e.altKey) {
          e.preventDefault()
          applyWrap('**')
          return
        }

        if (key === 'i' && !e.altKey) {
          e.preventDefault()
          applyWrap('*')
          return
        }

        if (key === 'k' && !e.altKey) {
          e.preventDefault()
          applyWrap('`')
          return
        }

                if (e.altKey && key === 's') {
          e.preventDefault()
          applySpoiler()
          return
        }

        if (e.altKey && key === 'x') {
          e.preventDefault()
          applyStrikethrough()
          return
        }

        if (e.altKey && key === '1') {
          e.preventDefault()
          applyLinePrefix('# ')
          return
        }

        if (e.altKey && key === '2') {
          e.preventDefault()
          applyLinePrefix('## ')
          return
        }

        if (e.altKey && key === 'l') {
          e.preventDefault()
          applyLinePrefix('- ')
          return
        }

        if (e.altKey && key === 'u') {
          e.preventDefault()
          applyLink()
          return
        }

        if (e.altKey && key === 'g') {
          e.preventDefault()
          applyImage()
          return
        }

        if (e.altKey && key === 'q') {
          e.preventDefault()
          applyLinePrefix('> ')
          return
        }

        if (e.altKey && key === 'c') {
          e.preventDefault()
          applyCodeBlock()
          return
        }

        if (e.altKey && key === 't') {
          e.preventDefault()
          applyTable()
          return
        }
      }

      if (e.altKey) {
        if (key === 's') {
          e.preventDefault()
          setSpellCheck(!spellCheck)
          return
        }

        if (key === 'n') {
          e.preventDefault()
          setShowLineNumbers(!showLineNumbers)
          return
        }

        if (key === 'p' && previewMode === 'separate') {
          e.preventDefault()
          setShownPane((prev) => (prev === 'editor' ? 'preview' : 'editor'))
          return
        }

        if (key === 'r') {
          e.preventDefault()
          setRealTimePreview(!realTimePreview)
          return
        }
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [applyWrap, applySpoiler, applyStrikethrough, applyLinePrefix, applyLink, applyImage, applyCodeBlock, applyTable, exportMarkdown, filename, spellCheck, setSpellCheck, showLineNumbers, setShowLineNumbers, previewMode, setShownPane, realTimePreview, setRealTimePreview])

    const handleCloseInfo = useCallback(() => {
    setShowInfo(false)
    setActiveTab('info')
  }, [])

  const handleSeparatorKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const decreaseKey = isColumnLayout ? 'ArrowUp' : 'ArrowLeft'
    const increaseKey = isColumnLayout ? 'ArrowDown' : 'ArrowRight'
    if (event.key === decreaseKey || event.key === increaseKey) {
      event.preventDefault()
      setEditorSize((size) => Math.min(90, Math.max(10, size + (event.key === increaseKey ? 5 : -5))))
    }
  }

  return (
    <div className="editor-app" data-swap-toolbar-status-bar={swapToolbarAndStatusBar ? 'enabled' : 'disabled'}>
      <a className="skip-link" href="#workspace">{translate(language, 'Skip to editor')}</a>
      <Toolbar
        language={language}
        filename={filename}
        onFilenameChange={setFilename}
        onExport={exportMarkdown}
        showExportButton={!showPreviewExportButton}
        visibleButtons={finalVisibleToolbarButtons}
        totalStyleButtonsCount={totalEnabledStyleButtons}
        actions={toolbarActions}
        onInfoClick={() => setShowInfo(true)}
        wrapToggleFeedback={wrapToggleFeedback}
        activeStyles={activeStyles}
        swapLayout={swapToolbarLayout}
            />

      <main id="workspace" className="workspace" aria-label={translate(language, 'Markdown workspace')} tabIndex={-1}>
            {previewMode === 'in-preview' ? (
        <div className="preview in-preview-editor">
          <Preview
            value={value}
            editorSize={100}
            isColumnLayout={isColumnLayout}
            isStandalone
            editable
<<<<<<< HEAD
            language={language}
                        spellCheck={spellCheck}
=======
            spellCheck={spellCheck}
            nativeSpellCheck={nativeSpellCheck}
>>>>>>> feature/spellcheck-status-icons
            spellCheckLanguage={spellCheckLanguage}
            diagnostics={diagnostics}
            onChange={setValue}
            textareaRef={textareaRef}
            onCursorPositionChange={setCursorPosition}
            onSelectionChange={(start, end) => setSelection({ start, end })}
            activeStyles={activeStyles}
            activeStart={selection.start}
            activeEnd={selection.end}
            showExportButton={showPreviewExportButton}
            exportButtonPosition={previewExportButtonPosition}
            onExport={() => exportMarkdown(filename)}
          />
        </div>
      ) : previewMode === 'split' ? (
        <Editor
          value={value}
          onChange={setValue}
          editorSize={editorSize}
          isColumnLayout={isColumnLayout}
          textareaRef={textareaRef}
          onSeparatorMouseDown={handleSeparatorMouseDown}
          onSeparatorTouchStart={handleSeparatorTouchStart}
          onSeparatorKeyDown={handleSeparatorKeyDown}
          containerRef={containerRef}
          showSeparator={true}
          language={language}
          spellCheck={spellCheck}
          nativeSpellCheck={nativeSpellCheck}
          spellCheckLanguage={spellCheckLanguage}
          diagnostics={diagnostics}
          showLineNumbers={showLineNumbers}
          onCursorPositionChange={setCursorPosition}
          onSelectionChange={(start, end) => setSelection({ start, end })}
        >
          <Preview value={realTimePreview ? value : previewValue} editorSize={editorSize} isColumnLayout={isColumnLayout} language={language} showExportButton={showPreviewExportButton} exportButtonPosition={previewExportButtonPosition} onExport={() => exportMarkdown(filename)} />
        </Editor>
      ) : shownPane === 'editor' ? (
        <Editor
          value={value}
          onChange={setValue}
          editorSize={editorSize}
          isColumnLayout={isColumnLayout}
          textareaRef={textareaRef}
          onSeparatorMouseDown={handleSeparatorMouseDown}
          onSeparatorTouchStart={handleSeparatorTouchStart}
          onSeparatorKeyDown={handleSeparatorKeyDown}
          containerRef={containerRef}
          showSeparator={false}
          language={language}
          spellCheck={spellCheck}
          nativeSpellCheck={nativeSpellCheck}
          spellCheckLanguage={spellCheckLanguage}
          diagnostics={diagnostics}
          showLineNumbers={showLineNumbers}
          onCursorPositionChange={setCursorPosition}
          onSelectionChange={(start, end) => setSelection({ start, end })}
        />
      ) : (

        <div className="preview central">
          <Preview value={realTimePreview ? value : previewValue} editorSize={editorSize} isColumnLayout={isColumnLayout} language={language} isStandalone showExportButton={showPreviewExportButton} exportButtonPosition={previewExportButtonPosition} onExport={() => exportMarkdown(filename)} />
                  </div>
            )}
      </main>

            <Suspense fallback={null}>
        <InfoModal
          language={language}
          onLanguageChange={setLanguage}
          isOpen={showInfo}
                onClose={handleCloseInfo}
        activeTab={activeTab}
        onTabChange={setActiveTab}
                theme={theme}
        onThemeChange={setTheme}
        highContrast={highContrast}
        onHighContrastChange={setHighContrast}
        dyslexiaFont={dyslexiaFont}
        onDyslexiaFontChange={setDyslexiaFont}
        highPerformance={highPerformance}
        onHighPerformanceChange={setHighPerformance}
        showBackdrop={showBackdrop}
        onShowBackdropChange={setShowBackdrop}
        showShadow={showShadow}
        onShowShadowChange={setShowShadow}
        realTimePreview={realTimePreview}
        onRealTimePreviewChange={setRealTimePreview}
                previewMode={previewMode}
        onPreviewModeChange={setPreviewMode}
        splitDirection={splitDirection}
        onSplitDirectionChange={setSplitDirection}
        showPreviewExportButton={showPreviewExportButton}
        onShowPreviewExportButtonChange={setShowPreviewExportButton}
        previewExportButtonPosition={previewExportButtonPosition}
        onPreviewExportButtonPositionChange={setPreviewExportButtonPosition}
                spellCheck={spellCheck}
        onSpellCheckChange={setSpellCheck}
        spellCheckLanguage={spellCheckLanguage}
        onSpellCheckLanguageChange={setSpellCheckLanguage}

                showLineNumbers={showLineNumbers}
        onShowLineNumbersChange={setShowLineNumbers}
                showStatusBar={showStatusBar}
        onShowStatusBarChange={setShowStatusBar}
                swapToolbarAndStatusBar={swapToolbarAndStatusBar}
        onSwapToolbarAndStatusBarChange={setSwapToolbarAndStatusBar}
        swapToolbarLayout={swapToolbarLayout}
        onSwapToolbarLayoutChange={setSwapToolbarLayout}
        appTheme={appTheme}
        onAppThemeChange={setAppTheme}
        accentColor={accentColor}
        customAccentColor={customAccentColor}
        onAccentColorChange={setAccentColor}
        onCustomAccentColorChange={setCustomAccentColor}
        toolbarButtonOrder={toolbarButtonOrder}
        visibleToolbarButtons={visibleToolbarButtons}
        onToolbarButtonOrderChange={setToolbarButtonOrder}
        onVisibleToolbarButtonsChange={setVisibleToolbarButtons}
        onResetToDefaults={resetToDefaults}
        onExportSettings={exportSettingsToFile}
                onImportSettings={importSettingsFromFile}
        />
      </Suspense>

            {showStatusBar && <StatusBar
        language={language}
        text={value}
        filename={filename}
        spellCheck={spellCheck}
        spellCheckStatus={spellCheckStatus}
        dictionaryLabel={dictionaryLabel}
        spellCheckError={spellCheckError}
        issues={issueSummary}
        cursorPosition={cursorPosition}
        onSpellCheckToggle={() => setSpellCheck(!spellCheck)}
        realTimePreview={realTimePreview}
        onManualPreviewUpdate={() => setPreviewValue(value)}
        previewMode={previewMode}
        isPreviewActive={previewMode === 'separate' && shownPane === 'preview'}
                onSwitchPreviewPanel={() => setShownPane((prev) => (prev === 'editor' ? 'preview' : 'editor'))}
      />}
    </div>
  )
}

export default App
