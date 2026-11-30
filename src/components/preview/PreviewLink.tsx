import React from 'react'
import { Spoiler } from './Spoiler'

export function PreviewLink({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>): React.JSX.Element {
  if (href === '#spoiler') {
    return <Spoiler {...props}>{children}</Spoiler>
  }

  return <a href={href} className="markdown-syntax-link" {...props}>{children}</a>
}
