import React from 'react'
import type { Tip } from '../../data/tips'

interface TipsTabProps {
  tip: Tip
  onNextTip: () => void
  translate: (text: string) => string
}

export function TipsTab({ tip, onNextTip, translate }: TipsTabProps): React.JSX.Element {
  return (
    <div className="tab-pane">
      <div className="tip-card">
        <span className="tip-category">{tip.category}</span>
        <h3 className="tip-title">{tip.title}</h3>
        <p className="tip-content">{tip.content}</p>
        <button className="tip-button" onClick={onNextTip}>
          {translate('Get Another Tip')}
        </button>
      </div>
    </div>
  )
}
