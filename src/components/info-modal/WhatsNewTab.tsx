import React from 'react'
import { CollapsibleSection } from '../CollapsibleSection'
import { patchNotes } from '../../data/patchNotes'

interface WhatsNewTabProps {
  translate: (text: string) => string
}

export function WhatsNewTab({ translate }: WhatsNewTabProps): React.JSX.Element {
  return (
    <div className="tab-pane">
      {patchNotes.map((patch) => (
        <CollapsibleSection
          key={patch.version}
          title={(
            <>
              {patch.badges?.map((badge) => (
                <span key={badge} className={`badge badge-${badge}`}>
                  {translate(badge.charAt(0).toUpperCase() + badge.slice(1))}
                </span>
              ))}
              <span>{`${patch.title}${patch.date ? ` (${patch.date})` : ''}`}</span>
            </>
          )}
          defaultOpen={patch.defaultOpen || false}
        >
          <ul className="tips-list">
            {patch.entries.map((entry, index) => (
              <li key={index}>
                <span className={`badge badge-${entry.badge}`}>
                  {translate(entry.badge.charAt(0).toUpperCase() + entry.badge.slice(1))}
                </span>
                <strong>{entry.title}</strong>
                {entry.description && ` ${entry.description}`}
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      ))}
    </div>
  )
}
