import React, { useState, useEffect } from 'react'
import { Tooltip } from './Tooltip'
<<<<<<< HEAD
import { translate, type AppLanguage } from '../i18n'
=======
import {
  CharacterCountIcon,
  CursorPositionIcon,
  FileSizeIcon,
  IssuesIcon,
  ReadingTimeIcon,
  WordCountIcon,
} from './Icons'
import type { DiagnosticSummary } from '../spellcheck/checker'
import type { SpellCheckStatus } from '../hooks/useSpellCheck'
>>>>>>> feature/spellcheck-status-icons

interface StatusBarProps {
  text: string
  filename: string
  spellCheck: boolean
  spellCheckStatus: SpellCheckStatus
  dictionaryLabel: string | null
  spellCheckError: string | null
  issues: DiagnosticSummary
  cursorPosition: number
  realTimePreview: boolean
  previewMode: 'split' | 'separate' | 'in-preview'
  isPreviewActive: boolean
  onSpellCheckToggle: () => void
  onManualPreviewUpdate: () => void
  onSwitchPreviewPanel: () => void
  language: AppLanguage
}

interface FileStats {
  wordCount: number
  charCount: number
  readingTime: string
  line: number
  column: number
  fileSize: string
}

function getFileStats(text: string, cursorPosition: number, language: AppLanguage): FileStats {
  // Word count (split by whitespace and filter empty strings)
  const wordCount = text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length

  // Character count
  const charCount = text.length

  // Estimated reading time (200 words per minute average)
  const readingTimeMinutes = Math.ceil(wordCount / 200)
  const minuteLabel = language === 'de' ? 'Min.' : 'min'
  const readingTime = readingTimeMinutes < 1 ? (language === 'de' ? '< 1 Min.' : '< 1 min') : `${readingTimeMinutes} ${minuteLabel}`

  // Line and column number
  const textBeforeCursor = text.substring(0, cursorPosition)
  const lines = textBeforeCursor.split('\n')
  const line = lines.length
  const column = lines[lines.length - 1].length + 1

  // File size in appropriate unit
  const bytes = new TextEncoder().encode(text).length
  let fileSize: string
  if (bytes < 1024) {
    fileSize = `${bytes} B`
  } else if (bytes < 1024 * 1024) {
    fileSize = `${(bytes / 1024).toFixed(1)} KB`
  } else {
    fileSize = `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return {
    wordCount,
    charCount,
    readingTime,
    line,
    column,
    fileSize,
  }
}

export function StatusBar({
  text,
  filename,
  spellCheck,
  spellCheckStatus,
  dictionaryLabel,
  spellCheckError,
  issues,
  cursorPosition,
  realTimePreview,
  previewMode,
  isPreviewActive,
  onSpellCheckToggle,
  onManualPreviewUpdate,
  onSwitchPreviewPanel,
  language,
}: StatusBarProps): React.JSX.Element {
  const t = (text: string) => translate(language, text)
  const [stats, setStats] = useState<FileStats>(getFileStats(text, cursorPosition, language))

  useEffect(() => {
    setStats(getFileStats(text, cursorPosition, language))
  }, [text, cursorPosition, language])

  const dictionaryState = !spellCheck
    ? ''
    : spellCheckStatus === 'loading'
      ? `Loading ${dictionaryLabel ?? 'dictionary'} dictionary…`
      : spellCheckStatus === 'ready'
        ? `${dictionaryLabel ?? 'Selected'} dictionary active`
        : spellCheckStatus === 'unavailable' || spellCheckStatus === 'error'
          ? spellCheckError ?? 'Dictionary unavailable'
          : ''

  const issueDescription = [
    issues.spelling ? `${issues.spelling} spelling` : '',
    issues.grammar ? `${issues.grammar} grammar` : '',
    issues.syntax ? `${issues.syntax} syntax` : '',
  ]
    .filter(Boolean)
    .join(', ')

  return (
      <footer className="status-bar" role="contentinfo" aria-label={t('Document status and controls')}>
      <div className="status-left-group">
<<<<<<< HEAD
        <div className="status-item">
          <span className="status-label">{t('Words:')}</span>
          <span className="status-value">{stats.wordCount}</span>
        </div>

        <div className="status-item">
          <span className="status-label">{t('Chars:')}</span>
          <span className="status-value">{stats.charCount}</span>
        </div>

        <div className="status-item">
          <span className="status-label">{t('Reading Time:')}</span>
          <span className="status-value">{stats.readingTime}</span>
        </div>

        <div className="status-item">
          <span className="status-label">{t('Position:')}</span>
=======
        <div className="status-item status-metric" title="Words">
          <WordCountIcon className="status-metric-icon" />
          <span className="visually-hidden">Words:</span>
          <span className="status-value">{stats.wordCount}</span>
        </div>

        <div className="status-item status-metric" title="Characters">
          <CharacterCountIcon className="status-metric-icon" />
          <span className="visually-hidden">Characters:</span>
          <span className="status-value">{stats.charCount}</span>
        </div>

        <div className="status-item status-metric" title="Reading time">
          <ReadingTimeIcon className="status-metric-icon" />
          <span className="visually-hidden">Reading time:</span>
          <span className="status-value">{stats.readingTime}</span>
        </div>

        <div className="status-item status-metric" title="Cursor position (line:column)">
          <CursorPositionIcon className="status-metric-icon" />
          <span className="visually-hidden">Cursor position:</span>
>>>>>>> feature/spellcheck-status-icons
          <span className="status-value">
            {stats.line}:{stats.column}
          </span>
        </div>

<<<<<<< HEAD
        <div className="status-item">
          <span className="status-label">{t('Size:')}</span>
=======
        <div className="status-item status-metric" title="File size">
          <FileSizeIcon className="status-metric-icon" />
          <span className="visually-hidden">File size:</span>
>>>>>>> feature/spellcheck-status-icons
          <span className="status-value">{stats.fileSize}</span>
        </div>

        {spellCheck && issues.total > 0 && (
          <div className="status-item status-metric status-issues" title={issueDescription}>
            <IssuesIcon className="status-metric-icon" />
            <span className="visually-hidden">Issues:</span>
            <span className="status-value">{issues.total}</span>
          </div>
        )}
      </div>

      <div className="status-right-group">
        {!realTimePreview && (
          <button className="status-button secondary" onClick={onManualPreviewUpdate} title={t('Update preview manually')} aria-label={t('Update preview manually')}>
            <svg className="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4v6h6"></path>
              <path d="M20 20v-6h-6"></path>
              <path d="M5 19a9 9 0 1 1 0-14"></path>
            </svg>
            <Tooltip text={t('Update preview manually')} />
          </button>
        )}

        {previewMode === 'separate' && (
          <button
            className="status-button secondary"
            onClick={onSwitchPreviewPanel}
            title={t(isPreviewActive ? 'Switch to Editor' : 'Switch to Preview')}
            aria-label={t(isPreviewActive ? 'Switch to Editor' : 'Switch to Preview')}
          >
            {isPreviewActive ? (
              <svg className="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16"></path>
                <path d="M4 12h16"></path>
                <path d="M4 17h16"></path>
              </svg>
            ) : (
              <svg className="status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            )}
            <Tooltip text={t(isPreviewActive ? 'Show Editor' : 'Show Preview')} keybind="Ctrl/Cmd+Alt+P" />
          </button>
        )}

        <button
          className={`status-button ${spellCheck ? 'active' : ''}`}
          onClick={onSpellCheckToggle}
<<<<<<< HEAD
          title={t(spellCheck ? 'Disable spell checking' : 'Enable spell checking')}
          aria-label={t(spellCheck ? 'Disable spell checking' : 'Enable spell checking')}
=======
          title={`${spellCheck ? 'Disable' : 'Enable'} spell checking${dictionaryState ? ` — ${dictionaryState}` : ''}`}
          aria-label={spellCheck ? 'Disable spell checking' : 'Enable spell checking'}
>>>>>>> feature/spellcheck-status-icons
          aria-pressed={spellCheck}
        >
          <svg
            className="status-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 7h16"></path>
            <path d="M4 12h10"></path>
            <path d="M4 17h16"></path>
            <path d="M18 17l2 3 3-6"></path>
          </svg>
<<<<<<< HEAD
          <Tooltip text={t(spellCheck ? 'Disable spell checking' : 'Enable spell checking')} keybind="Ctrl/Cmd+Alt+S" />
=======
          <Tooltip
            text={
              dictionaryState
                ? `${spellCheck ? 'Disable' : 'Enable'} spell checking — ${dictionaryState}`
                : `${spellCheck ? 'Disable' : 'Enable'} spell checking`
            }
            keybind="Ctrl/Cmd+Alt+S"
          />
>>>>>>> feature/spellcheck-status-icons
        </button>

        <div className="status-item status-filename" aria-label={`${t('Filename:')} ${filename}`}>
          <span className="status-value">{filename}</span>
        </div>
      </div>
        </footer>
  )
}
