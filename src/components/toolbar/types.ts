import type { ToolbarStyleButtonId } from '../../utils/toolbarButtons'
import type { AppLanguage } from '../../i18n'

export type WrapToggleFeedback = 'bold' | 'italic' | 'code' | 'spoiler' | 'strikethrough' | null

export interface ToolbarMarkdownActions {
  onBold: () => void
  onItalic: () => void
  onCode: () => void
  onSpoiler: () => void
  onStrikethrough: () => void
  onH1: () => void
  onH2: () => void
  onList: () => void
  onLink: () => void
  onImage: () => void
  onBlockquote: () => void
  onCodeBlock: () => void
  onTable: () => void
}

export interface ToolbarStyleButtonProps {
  id: ToolbarStyleButtonId
  actions: ToolbarMarkdownActions
  wrapToggleFeedback: WrapToggleFeedback
  activeStyles: ToolbarStyleButtonId[]
  language: AppLanguage
}
