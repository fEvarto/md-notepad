import React from 'react'
import { Tooltip } from '../Tooltip'
import { BlockquoteIcon, BoldIcon, CodeBlockIcon, CodeIcon, Heading2Icon, HeadingIcon, ImageIcon, ItalicIcon, LinkIcon, ListIcon, SpoilerIcon, StrikethroughIcon, TableIcon } from '../Icons'
import { translate } from '../../i18n'
import type { ToolbarStyleButtonProps } from './types'

export function ToolbarStyleButton({ id, actions, wrapToggleFeedback, activeStyles, language }: ToolbarStyleButtonProps): React.JSX.Element | null {
  const t = (text: string) => translate(language, text)
  switch (id) {
    case 'bold':
      return (
        <button
          key={id}
          type="button"
          title={t('Bold (wrap selection)')}
          onClick={actions.onBold}
          aria-label={t('Bold')}
          aria-pressed={activeStyles.includes('bold')}
          className={`${activeStyles.includes('bold') ? 'active ' : ''}${wrapToggleFeedback === 'bold' ? 'toggle-off' : ''}`}
        >
          <span className="toolbar-icon" aria-hidden="true">
            <BoldIcon />
          </span>
          <Tooltip text={t('Bold (wrap selection)')} keybind="Ctrl/Cmd+B" />
        </button>
      )
    case 'italic':
      return (
        <button
          key={id}
          type="button"
          title={t('Italic (wrap selection)')}
          onClick={actions.onItalic}
          aria-label={t('Italic')}
          aria-pressed={activeStyles.includes('italic')}
          className={`${activeStyles.includes('italic') ? 'active ' : ''}${wrapToggleFeedback === 'italic' ? 'toggle-off' : ''}`}
        >
          <span className="toolbar-icon" aria-hidden="true">
            <ItalicIcon />
          </span>
          <Tooltip text={t('Italic (wrap selection)')} keybind="Ctrl/Cmd+I" />
        </button>
      )
    case 'inlineCode':
      return (
        <button
          key={id}
          type="button"
          title={t('Inline code')}
          onClick={actions.onCode}
          aria-label={t('Inline code')}
          aria-pressed={activeStyles.includes('inlineCode')}
          className={`${activeStyles.includes('inlineCode') ? 'active ' : ''}${wrapToggleFeedback === 'code' ? 'toggle-off' : ''}`}
        >
          <span className="toolbar-icon" aria-hidden="true">
            <CodeIcon />
          </span>
          <Tooltip text={t('Inline code')} keybind="Ctrl/Cmd+K" />
        </button>
      )
        case 'strikethrough':
          return (
            <button
              key={id}
              type="button"
              title={`${t('Strikethrough (wrap selection)')} — Ctrl/Cmd+Alt+X`}
              onClick={actions.onStrikethrough}
              aria-label={t('Strikethrough')}
              aria-pressed={activeStyles.includes('strikethrough')}
              className={`${activeStyles.includes('strikethrough') ? 'active ' : ''}${wrapToggleFeedback === 'strikethrough' ? 'toggle-off' : ''}`}
            >
              <span className="toolbar-icon" aria-hidden="true">
                <StrikethroughIcon />
              </span>
              <Tooltip text={t('Strikethrough')} keybind="Ctrl/Cmd+Alt+X" />
            </button>
          )
        case 'spoiler':
          return (
        <button
          key={id}
          type="button"
          title={t('Spoiler (wrap selection)')}
          onClick={actions.onSpoiler}
          aria-label={t('Spoiler')}
          aria-pressed={activeStyles.includes('spoiler')}
          className={`${activeStyles.includes('spoiler') ? 'active ' : ''}${wrapToggleFeedback === 'spoiler' ? 'toggle-off' : ''}`}
        >
          <span className="toolbar-icon" aria-hidden="true">
            <SpoilerIcon />
          </span>
          <Tooltip text={t('Spoiler (wrap selection)')} keybind="Ctrl/Cmd+Alt+S" />
        </button>
      )
    case 'link':
      return (
        <button key={id} type="button" title={t('Link')} onClick={actions.onLink} aria-label={t('Link')} className={activeStyles.includes('link') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <LinkIcon />
          </span>
          <Tooltip text={t('Insert link')} keybind="Ctrl/Cmd+Alt+U" />
        </button>
      )
    case 'image':
      return (
        <button key={id} type="button" title={t('Image')} onClick={actions.onImage} aria-label={t('Image')} className={activeStyles.includes('image') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <ImageIcon />
          </span>
          <Tooltip text={t('Insert image')} keybind="Ctrl/Cmd+Alt+G" />
        </button>
      )
    case 'h1':
      return (
        <button key={id} type="button" title="H1" onClick={actions.onH1} aria-label={t('Heading 1')} className={activeStyles.includes('h1') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <HeadingIcon />
          </span>
          <Tooltip text={t('Heading 1')} keybind="Ctrl/Cmd+Alt+1" />
        </button>
      )
    case 'h2':
      return (
        <button key={id} type="button" title="H2" onClick={actions.onH2} aria-label={t('Heading 2')} className={activeStyles.includes('h2') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <Heading2Icon />
          </span>
          <Tooltip text={t('Heading 2')} keybind="Ctrl/Cmd+Alt+2" />
        </button>
      )
    case 'list':
      return (
        <button key={id} type="button" title={t('List')} onClick={actions.onList} aria-label={t('Bullet list')} className={activeStyles.includes('list') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <ListIcon />
          </span>
          <Tooltip text={t('List item')} keybind="Ctrl/Cmd+Alt+L" />
        </button>
      )
    case 'blockquote':
      return (
        <button key={id} type="button" title={t('Blockquote')} onClick={actions.onBlockquote} aria-label={t('Blockquote')} className={activeStyles.includes('blockquote') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <BlockquoteIcon />
          </span>
          <Tooltip text={t('Blockquote')} keybind="Ctrl/Cmd+Alt+Q" />
        </button>
      )
    case 'codeBlock':
      return (
        <button key={id} type="button" title={t('Code block')} onClick={actions.onCodeBlock} aria-label={t('Code block')} className={activeStyles.includes('codeBlock') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <CodeBlockIcon />
          </span>
          <Tooltip text={t('Fenced code block')} keybind="Ctrl/Cmd+Alt+C" />
        </button>
      )
    case 'table':
      return (
        <button key={id} type="button" title={t('Table')} onClick={actions.onTable} aria-label={t('Table')} className={activeStyles.includes('table') ? 'active' : ''}>
          <span className="toolbar-icon" aria-hidden="true">
            <TableIcon />
          </span>
          <Tooltip text={t('Insert table')} keybind="Ctrl/Cmd+Alt+T" />
        </button>
      )
    default:
      return null
  }
}
