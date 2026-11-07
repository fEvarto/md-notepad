import React, { useCallback, useEffect, useRef } from 'react'
import type { Diagnostic } from '../spellcheck/checker'

interface SpellCheckOverlayProps {
  text: string
  diagnostics: Diagnostic[]
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  variant?: 'editor' | 'preview'
}

interface Segment {
  text: string
  diagnostic?: Diagnostic
}

function buildSegments(text: string, diagnostics: Diagnostic[]): Segment[] {
  const segments: Segment[] = []
  let cursor = 0

  for (const diagnostic of diagnostics) {
    if (diagnostic.start > cursor) {
      segments.push({ text: text.slice(cursor, diagnostic.start) })
    }
    segments.push({
      text: text.slice(diagnostic.start, diagnostic.end),
      diagnostic,
    })
    cursor = diagnostic.end
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) })
  }

  return segments
}

/**
 * A non-interactive text layer rendered under the textarea. It mirrors the
 * textarea's typography and scroll position, and draws wavy underlines for
 * diagnostics without interfering with selection, the caret, or IME input.
 */
export function SpellCheckOverlay({
  text,
  diagnostics,
  textareaRef,
  variant = 'editor',
}: SpellCheckOverlayProps): React.JSX.Element | null {
  const overlayRef = useRef<HTMLDivElement | null>(null)

  const syncViewport = useCallback(() => {
    const textarea = textareaRef.current
    const overlay = overlayRef.current
    if (!textarea || !overlay) return

    overlay.scrollTop = textarea.scrollTop
    overlay.scrollLeft = textarea.scrollLeft
    // The textarea loses width when its scrollbar appears. Matching the
    // client width keeps both layers wrapping at exactly the same place.
    overlay.style.width = `${textarea.clientWidth}px`
  }, [textareaRef])

  useEffect(() => {
    const textarea = textareaRef.current
    const overlay = overlayRef.current
    if (!textarea || !overlay) return

    syncViewport()
    textarea.addEventListener('scroll', syncViewport, { passive: true })

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(syncViewport)
    observer?.observe(textarea)

    return () => {
      textarea.removeEventListener('scroll', syncViewport)
      observer?.disconnect()
    }
  }, [syncViewport, text, diagnostics, textareaRef])

  if (diagnostics.length === 0) return null

  const segments = buildSegments(text, diagnostics)

  return (
    <div
      ref={overlayRef}
      className={`spellcheck-overlay spellcheck-overlay--${variant}`}
      aria-hidden="true"
    >
      {segments.map((segment, index) =>
        segment.diagnostic ? (
          <span
            key={index}
            className={`spellcheck-mark spellcheck-mark--${segment.diagnostic.category}`}
            title={segment.diagnostic.message}
          >
            {segment.text}
          </span>
        ) : (
          <span key={index}>{segment.text}</span>
        )
      )}
    </div>
  )
}
