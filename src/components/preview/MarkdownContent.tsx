import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import rehypeRaw from 'rehype-raw'
import { MarkdownCode } from './MarkdownCode'
import { PreviewLink } from './PreviewLink'
import { isNodeUnderPointer, remarkBlankLines, remarkSpoilers, type PositionedNode } from './markdownPlugins'

interface MarkdownContentProps {
  value: string
  activeStart?: number
  activeEnd?: number
  editable?: boolean
}

export const MarkdownContent = React.memo(function MarkdownContent({
  value,
  activeStart,
  activeEnd,
  editable,
}: MarkdownContentProps): React.JSX.Element {
  const active = (node: PositionedNode | undefined) =>
    isNodeUnderPointer(node, activeStart, activeEnd) ? ' markdown-syntax-active' : ''

  return <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks, remarkSpoilers, () => remarkBlankLines(value)]} rehypePlugins={[rehypeRaw]} components={{
    pre: ({ children, node, ...props }) => {
      const start = node?.position?.start?.offset
      const end = node?.position?.end?.offset
      const source = start !== undefined && end !== undefined ? value.slice(start, end) : ''
      if (editable && isNodeUnderPointer(node, activeStart, activeEnd) && source) {
        return <pre className="markdown-syntax-code-source">{source}</pre>
      }
      const sourceLines = source.split('\n')
      const isFenced = sourceLines[0]?.trimStart().startsWith('```') && sourceLines.length > 1
      if (editable && isFenced) {
        return (
          <pre
            {...props}
            className="markdown-syntax-fenced"
            data-opening-fence={sourceLines[0]}
            data-closing-fence={sourceLines[sourceLines.length - 1]}
          >
            {children}
          </pre>
        )
      }
      return <pre {...props}>{children}</pre>
    },
    a: ({ children, node, ...props }) => <PreviewLink {...props} className={`markdown-syntax-link${active(node)}`}>{children}</PreviewLink>,
    h1: ({ children, node, ...props }) => <h1 className={`markdown-syntax-heading markdown-syntax-heading--1${active(node)}`} {...props}>{children}</h1>,
    h2: ({ children, node, ...props }) => <h2 className={`markdown-syntax-heading markdown-syntax-heading--2${active(node)}`} {...props}>{children}</h2>,
    h3: ({ children, node, ...props }) => <h3 className={`markdown-syntax-heading markdown-syntax-heading--3${active(node)}`} {...props}>{children}</h3>,
    h4: ({ children, node, ...props }) => <h4 className={`markdown-syntax-heading markdown-syntax-heading--4${active(node)}`} {...props}>{children}</h4>,
    h5: ({ children, node, ...props }) => <h5 className={`markdown-syntax-heading markdown-syntax-heading--5${active(node)}`} {...props}>{children}</h5>,
    h6: ({ children, node, ...props }) => <h6 className={`markdown-syntax-heading markdown-syntax-heading--6${active(node)}`} {...props}>{children}</h6>,
    strong: ({ children, node, ...props }) => <strong className={`markdown-syntax-strong${active(node)}`} {...props}>{children}</strong>,
    em: ({ children, node, ...props }) => <em className={`markdown-syntax-em${active(node)}`} {...props}>{children}</em>,
    del: ({ children, node, ...props }) => <del className={`markdown-syntax-del${active(node)}`} {...props}>{children}</del>,
    blockquote: ({ children, node, ...props }) => <blockquote className={`markdown-syntax-blockquote${active(node)}`} {...props}>{children}</blockquote>,
    ul: ({ children, node, ...props }) => <ul className={`markdown-syntax-list${active(node)}`} {...props}>{children}</ul>,
    ol: ({ children, node, ...props }) => <ol className={`markdown-syntax-list markdown-syntax-list--ordered${active(node)}`} {...props}>{children}</ol>,
    li: ({ children, node, ...props }) => <li className={`markdown-syntax-list-item${active(node)}`} {...props}>{children}</li>,
    table: ({ children, node, ...props }) => {
      const start = node?.position?.start?.offset
      const end = node?.position?.end?.offset
      if (editable && isNodeUnderPointer(node, activeStart, activeEnd) && start !== undefined && end !== undefined) {
        return <pre className="markdown-syntax-table-source">{value.slice(start, end)}</pre>
      }
      const tableChildren = React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === 'thead') {
          return [
            child,
            <tbody className="markdown-syntax-table-separator" aria-hidden="true" key="source-separator">
              <tr><td colSpan={100} /></tr>
            </tbody>,
          ]
        }
        return child
      })
      return <table className={`markdown-syntax-table${active(node)}`} {...props}>{tableChildren}</table>
    },
    th: ({ children, node, ...props }) => <th className={`markdown-syntax-table-cell${active(node)}`} {...props}><span className="markdown-syntax-table-cell-content">{children}</span></th>,
    td: ({ children, node, ...props }) => <td className={`markdown-syntax-table-cell${active(node)}`} {...props}><span className="markdown-syntax-table-cell-content">{children}</span></td>,
    img: ({ alt, src, node, ...props }) => {
      const isActive = isNodeUnderPointer(node, activeStart, activeEnd)
      const start = node?.position?.start?.offset
      const end = node?.position?.end?.offset
      if (editable && isActive && start !== undefined && end !== undefined) {
        return <span className="markdown-syntax-image-source">{value.slice(start, end)}</span>
      }
      return <img className="markdown-syntax-image" alt={alt} src={src} {...props} />
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    code({ inline, className, children, node, ...props }: any) {
      return (
        <MarkdownCode
          inline={inline}
          className={className}
          activeClassName={active(node)}
          {...props}
        >
          {children}
        </MarkdownCode>
      )
    },
  }}>{value}</ReactMarkdown>
})
