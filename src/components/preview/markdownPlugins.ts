interface SpoilerNode {
  type: string
  value?: string
  children?: SpoilerNode[]
  position?: {
    start?: { offset?: number }
    end?: { offset?: number }
  }
  [key: string]: unknown
}

export interface PositionedNode {
  position?: {
    start?: { offset?: number }
    end?: { offset?: number }
  }
}

export function isNodeUnderPointer(node: PositionedNode | undefined, start?: number, end?: number): boolean {
  const nodeStart = node?.position?.start?.offset
  const nodeEnd = node?.position?.end?.offset
  if (start === undefined || end === undefined || nodeStart === undefined || nodeEnd === undefined) return false
  return nodeStart <= end && nodeEnd >= start
}

export function remarkSpoilers() {
  return (tree: SpoilerNode) => {
    const visit = (node: SpoilerNode) => {
      if (node.type === 'code' || !node.children) return

      const children: SpoilerNode[] = []
      for (const child of node.children) {
        if (child.type !== 'text' || !child.value) {
          children.push(child)
          continue
        }

        let lastIndex = 0
        const childStart = child.position?.start?.offset
        const spoilerPattern = /\|\|([\s\S]+?)\|\|/g
        let match: RegExpExecArray | null
        while ((match = spoilerPattern.exec(child.value)) !== null) {
          if (match.index > lastIndex) {
            children.push({ type: 'text', value: child.value.slice(lastIndex, match.index) })
          }
          children.push({
            type: 'link',
            title: null,
            url: '#spoiler',
            position: childStart === undefined
              ? undefined
              : {
                  start: { offset: childStart + match.index },
                  end: { offset: childStart + match.index + match[0].length },
                },
            children: [{ type: 'text', value: match[1] }],
          })
          lastIndex = match.index + match[0].length
        }

        if (lastIndex === 0) {
          children.push(child)
        } else if (lastIndex < child.value.length) {
          children.push({ type: 'text', value: child.value.slice(lastIndex) })
        }
      }
      node.children = children
      node.children.forEach(visit)
    }

    visit(tree)
  }
}

export function remarkBlankLines(value: string) {
  return (tree: SpoilerNode) => {
    if (!tree.children) return

    const children: SpoilerNode[] = []
    tree.children.forEach((child, index) => {
      if (index > 0) {
        const previous = tree.children?.[index - 1]
        const previousEnd = previous?.position?.end?.offset
        const nextStart = child.position?.start?.offset
        if (previousEnd !== undefined && nextStart !== undefined) {
          const gap = value.slice(previousEnd, nextStart)
          const blankLines = Math.max(0, (gap.match(/\n/g)?.length ?? 0) - 1)
          for (let blankLine = 0; blankLine < blankLines; blankLine += 1) {
            children.push({ type: 'html', value: '<span class="markdown-blank-line" aria-hidden="true"></span>' })
          }
        }
      }
      children.push(child)
    })
    tree.children = children
  }
}
