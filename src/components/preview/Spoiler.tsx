import React, { useState } from 'react'

export function Spoiler({ children, ...props }: React.HTMLAttributes<HTMLSpanElement>): React.JSX.Element {
  const [revealed, setRevealed] = useState(false)
  const className = props.className ?? ''

  return (
    <span
      {...props}
      className={`${className} spoiler${revealed ? ' spoiler--revealed' : ''}`.trim()}
      role="button"
      tabIndex={0}
      aria-label="Spoiler"
      aria-pressed={revealed}
      onClick={() => setRevealed((current) => !current)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          setRevealed((current) => !current)
        }
      }}
    >
      {children}
    </span>
  )
}
