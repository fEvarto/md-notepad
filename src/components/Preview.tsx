import React, { useDeferredValue } from 'react'
import { ExportIcon } from './Icons'
<<<<<<< HEAD
import { MarkdownContent } from './preview/MarkdownContent'
import type { ToolbarStyleButtonId } from '../utils/toolbarButtons'
import { translate, type AppLanguage } from '../i18n'
=======
import { SpellCheckOverlay } from './SpellCheckOverlay'
import type { ToolbarStyleButtonId } from '../utils/toolbarButtons'
import type { Diagnostic } from '../spellcheck/checker'

// Syntax highlighting is only needed for fenced code blocks. Keep its large
// language/style bundle out of the critical startup path until it is actually
// rendered.
const DeferredSyntaxHighlighter = lazy(async () => {
  const [{ Prism }, { oneDark }] = await Promise.all([
    import('react-syntax-highlighter'),
    import('react-syntax-highlighter/dist/esm/styles/prism'),
  ])

  return {
    default: (props: React.ComponentProps<typeof Prism>) => (
      <Prism style={oneDark} {...props} />
    ),
  }
})
>>>>>>> feature/spellcheck-status-icons

interface PreviewProps {
  value: string
  editorSize: number
  isColumnLayout: boolean
  isStandalone?: boolean
  showExportButton?: boolean
  exportButtonPosition?: 'top-right' | 'bottom-right'
  onExport?: () => void
  editable?: boolean
  onChange?: (value: string) => void
  spellCheck?: boolean
  nativeSpellCheck?: boolean
  spellCheckLanguage?: string
<<<<<<< HEAD
  language: AppLanguage
=======
  diagnostics?: Diagnostic[]
>>>>>>> feature/spellcheck-status-icons
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>
  onCursorPositionChange?: (position: number) => void
  onSelectionChange?: (start: number, end: number) => void
  activeStyles?: ToolbarStyleButtonId[]
  activeStart?: number
  activeEnd?: number
}

export function Preview({
  value,
  editorSize,
  isColumnLayout,
  isStandalone = false,
  showExportButton = false,
  exportButtonPosition = 'top-right',
  onExport,
  editable = false,
  onChange,
  spellCheck = false,
  nativeSpellCheck = false,
  spellCheckLanguage = 'en',
<<<<<<< HEAD
  language,
=======
  diagnostics = [],
>>>>>>> feature/spellcheck-status-icons
  textareaRef,
  onCursorPositionChange,
  onSelectionChange,
  activeStyles = [],
  activeStart,
  activeEnd,
}: PreviewProps): React.JSX.Element {
  // Keep typing and cursor updates urgent while scheduling the comparatively
  // expensive Markdown parse at a lower priority. The editable overlay must
  // use the current value so its selection and formatting remain aligned.
  const deferredValue = useDeferredValue(value)
  const renderedValue = editable ? value : deferredValue

  return (
    <div
      className={`preview preview--${exportButtonPosition}${editable ? ' preview--editable' : ''} ${activeStyles.map((style) => `preview--active-${style}`).join(' ')}`}
      role="region"
      aria-label={translate(language, editable ? 'Formatted Markdown editor' : 'Markdown preview')}
      style={
        isStandalone
          ? undefined
          : isColumnLayout
            ? {
                height: `${100 - editorSize}%`,
                flex: `0 0 ${100 - editorSize}%`,
              }
            : {
                width: `calc(${100 - editorSize}% - 1px)`,
                flex: `0 0 calc(${100 - editorSize}% - 1px)`,
              }
      }
    >
      {showExportButton && onExport && (
        <button
          type="button"
          className="preview-export-button"
          onClick={onExport}
          aria-label={translate(language, 'Export note')}
          title={translate(language, 'Export current note')}
        >
          <span className="preview-export-icon" aria-hidden="true">
            <ExportIcon />
          </span>
        </button>
      )}
      {editable ? (
        <div className="preview-editor-surface">
          <div className="preview-editor-rendered" aria-hidden="true">
            <MarkdownContent value={renderedValue} activeStart={activeStart} activeEnd={activeEnd} editable={editable} />
          </div>
          {spellCheck && textareaRef && (
            <SpellCheckOverlay
              text={value}
              diagnostics={diagnostics}
              textareaRef={textareaRef}
              variant="preview"
            />
          )}
          <textarea
            ref={textareaRef}
            className="preview-editor-source"
            lang={spellCheckLanguage}
            value={value}
            wrap="soft"
            onChange={(event) => {
              const nextValue = event.target.value
              const nextIndex = event.target.selectionStart
              onChange?.(nextValue)
              onCursorPositionChange?.(nextIndex)
              onSelectionChange?.(event.target.selectionStart, event.target.selectionEnd)
            }}
            onSelect={(event) => {
              const nextIndex = event.currentTarget.selectionStart
              onCursorPositionChange?.(nextIndex)
              onSelectionChange?.(event.currentTarget.selectionStart, event.currentTarget.selectionEnd)
            }}
            onKeyUp={(event) => {
              const nextIndex = event.currentTarget.selectionStart
              onCursorPositionChange?.(nextIndex)
              onSelectionChange?.(event.currentTarget.selectionStart, event.currentTarget.selectionEnd)
            }}
            onMouseUp={(event) => {
              const nextIndex = event.currentTarget.selectionStart
              onCursorPositionChange?.(nextIndex)
              onSelectionChange?.(event.currentTarget.selectionStart, event.currentTarget.selectionEnd)
            }}
<<<<<<< HEAD
            spellCheck={spellCheck}
            aria-label={translate(language, 'Markdown source editor in formatted preview')}
=======
            spellCheck={nativeSpellCheck}
            aria-label="Markdown source editor in formatted preview"
>>>>>>> feature/spellcheck-status-icons
          />
        </div>
      ) : (
        <MarkdownContent value={renderedValue} />
      )}
    </div>
  )
}
