import React from 'react'
import { useTooltipPosition } from './tooltip/useTooltipPosition'

interface TooltipProps {
  text: string
  keybind?: string
}

export function Tooltip({ text, keybind }: TooltipProps): React.JSX.Element {
  const { tooltipRef, style } = useTooltipPosition()

  return (
    <span ref={tooltipRef} className="tooltip" aria-hidden style={style}>
      {text}
      {keybind && <kbd>{keybind}</kbd>}
    </span>
  )
}
