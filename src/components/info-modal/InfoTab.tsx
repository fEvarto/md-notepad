import React from 'react'

interface InfoTabProps {
  translate: (text: string) => string
}

export function InfoTab({ translate }: InfoTabProps): React.JSX.Element {
  return (
    <div className="tab-pane">
      <p>{translate('MD-Notepad is a minimal, fast Markdown editor with live preview, touch-friendly resizing, and responsive design.')}</p>
      <h3>{translate('Features')}</h3>
      <ul className="tips-list">
        <li><strong>{translate('Live Preview:')}</strong> {translate('See your Markdown rendered in real-time')}</li>
        <li><strong>{translate('Touch-Friendly:')}</strong> {translate('Resize panes with your finger on mobile devices')}</li>
        <li><strong>{translate('Responsive Design:')}</strong> {translate('Works perfectly on desktop and mobile')}</li>
        <li><strong>{translate('Export:')}</strong> {translate('Download your notes as .md files')}</li>
        <li><strong>{translate('Minimal UI:')}</strong> {translate('Focus on your content')}</li>
      </ul>
      <h3>{translate('Resources')}</h3>
      <ul className="resources-list">
        <li>
          <a href="https://commonmark.org/help/" target="_blank" rel="noopener noreferrer">
            {translate('Markdown Guide')} →
          </a>
        </li>
        <li>
          <a href="https://github.com/fEvarto/md-notepad" target="_blank" rel="noopener noreferrer">
            {translate('GitHub Repository')} →
          </a>
        </li>
      </ul>
    </div>
  )
}
