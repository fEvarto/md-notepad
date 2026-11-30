import React from 'react'
import { Tooltip } from './Tooltip'
import { ExportIcon, InfoIcon } from './Icons'
import { ToolbarStyleButton } from './toolbar/ToolbarStyleButton'
import type { ToolbarMarkdownActions, WrapToggleFeedback } from './toolbar/types'
import type { ToolbarStyleButtonId } from '../utils/toolbarButtons'
import { translate, type AppLanguage } from '../i18n'

export type { ToolbarMarkdownActions } from './toolbar/types'

interface ToolbarProps {
  filename: string
  onFilenameChange: (value: string) => void
  onExport: (filename: string) => void
  showExportButton?: boolean
  visibleButtons: ToolbarStyleButtonId[]
  totalStyleButtonsCount: number
  actions: ToolbarMarkdownActions
  onInfoClick: () => void
  wrapToggleFeedback: WrapToggleFeedback

  activeStyles?: ToolbarStyleButtonId[]
  swapLayout?: boolean
  language: AppLanguage
}


export function Toolbar({
  filename,
  onFilenameChange,
  onExport,
  showExportButton = true,
  visibleButtons,
  totalStyleButtonsCount,
  actions,
  onInfoClick,
    wrapToggleFeedback,
  activeStyles = [],
  swapLayout = false,
  language,
}: ToolbarProps): React.JSX.Element {
  const t = (text: string) => translate(language, text)
  const hiddenCount = totalStyleButtonsCount - visibleButtons.length

  return (
                <div className={`toolbar${swapLayout ? ' toolbar-swapped' : ''}`} role="toolbar" aria-label={t('Markdown formatting and document actions')}>
      <div className="toolbar-style-buttons" aria-label={t('Markdown formatting')}>
        {visibleButtons.map((id) => (
          <ToolbarStyleButton
            key={id}
            id={id}
            actions={actions}
            wrapToggleFeedback={wrapToggleFeedback}
            activeStyles={activeStyles}
            language={language}
          />
        ))}
        {hiddenCount > 0 && (
          <button
            type="button"
            className="toolbar-overflow-indicator"
            title={t('{count} more buttons available — open settings to customize').replace('{count}', String(hiddenCount))}
            aria-label={t('{count} more toolbar buttons hidden').replace('{count}', String(hiddenCount))}
            onClick={onInfoClick}
          >
            <span className="toolbar-icon toolbar-overflow-icon" aria-hidden="true">+{hiddenCount}</span>
            <Tooltip text={t('{count} more — open settings').replace('{count}', String(hiddenCount))} />
          </button>
        )}
      </div>
      <div className="spacer" />
      <div className="toolbar-meta">
        <input
          className="filename-input"
          value={filename}
          onChange={(e) => onFilenameChange(e.target.value)}
          aria-label={t('Filename for export')}
          placeholder="note.md"
        />
        {showExportButton && (
          <button type="button" className="primary" onClick={() => onExport(filename)} aria-label={t('Export note')}>
            <span className="toolbar-icon toolbar-icon-primary" aria-hidden="true">
              <ExportIcon />
            </span>
            <Tooltip text={t('Export current note')} keybind="Ctrl/Cmd+S" />
          </button>
        )}
        <button type="button" title={t('Info')} onClick={onInfoClick} aria-label={t('Open info and settings')}>
          <span className="toolbar-icon" aria-hidden="true">
            <InfoIcon />
          </span>
          <Tooltip text={t('Open settings')} />
        </button>
      </div>
    </div>
  )
}
