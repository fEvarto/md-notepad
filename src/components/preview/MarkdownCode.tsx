import React, { lazy, Suspense } from 'react'

// Syntax highlighting is only needed for fenced code blocks. Keep its large
// language/style bundle out of the critical startup path until it is actually
// rendered.
const DeferredSyntaxHighlighter = lazy(async () => {
  const [{ Prism }, { oneDark }] = await Promise.all([
    import('react-syntax-highlighter'),
    import('react-syntax-highlighter/dist/esm/styles/prism'),
  ])

  return {
    default: (props: React.ComponentProps<typeof Prism>) => (
      <Prism style={oneDark} {...props} />
    ),
  }
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function MarkdownCode({ inline, className, children, activeClassName = '', ...props }: any): React.JSX.Element {
  const match = /language-(\w+)/.exec(className || '')

  if (!inline && match) {
    const code = String(children).replace(/\n$/, '')
    return (
      <div className={`markdown-syntax-code-block${activeClassName}`}>
        <Suspense fallback={<pre>{code}</pre>}>
          <DeferredSyntaxHighlighter language={match[1].toLowerCase()} PreTag="div" {...props}>
            {code}
          </DeferredSyntaxHighlighter>
        </Suspense>
      </div>
    )
  }

  return <code className={`markdown-syntax-code${activeClassName} ${className || ''}`} {...props}>{children}</code>
}
