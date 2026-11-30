import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'

export function useTooltipPosition(): {
  tooltipRef: RefObject<HTMLSpanElement | null>
  style: CSSProperties
} {
  const tooltipRef = useRef<HTMLSpanElement>(null)
  const [style, setStyle] = useState<CSSProperties>({})

  useEffect(() => {
    const tooltip = tooltipRef.current
    const button = tooltip?.parentElement
    if (!button) return

    let isTooltipVisible = false

    const calculatePosition = () => {
      const currentTooltip = tooltipRef.current
      const currentButton = currentTooltip?.parentElement
      if (!currentTooltip || !currentButton) return

      const buttonRect = currentButton.getBoundingClientRect()
      const gap = 8
      const isUpperHalf = buttonRect.top < window.innerHeight / 2
      const isLeftHalf = buttonRect.left < window.innerWidth / 2

      const newStyle: CSSProperties = {
        position: 'fixed',
        visibility: 'visible',
        opacity: 1,
        pointerEvents: 'none',
      }

      if (isUpperHalf) {
        newStyle.top = `${Math.round(buttonRect.bottom + gap)}px`
        newStyle.bottom = 'auto'
      } else {
        newStyle.bottom = `${Math.round(window.innerHeight - buttonRect.top + gap)}px`
        newStyle.top = 'auto'
      }

      if (isLeftHalf) {
        newStyle.left = `${gap}px`
        newStyle.right = 'auto'
      } else {
        newStyle.right = `${gap}px`
        newStyle.left = 'auto'
      }

      setStyle(newStyle)
    }

    const hideTooltip = () => {
      isTooltipVisible = false
      setStyle((previous) => ({
        ...previous,
        visibility: 'hidden',
        opacity: 0,
      }))
    }

    const showTooltip = () => {
      isTooltipVisible = true
      calculatePosition()
    }

    const repositionVisibleTooltip = () => {
      if (isTooltipVisible) calculatePosition()
    }

    button.addEventListener('mouseenter', showTooltip)
    button.addEventListener('mouseleave', hideTooltip)
    button.addEventListener('focus', showTooltip)
    button.addEventListener('blur', hideTooltip)
    button.addEventListener('click', hideTooltip)
    window.addEventListener('resize', repositionVisibleTooltip)
    window.addEventListener('scroll', repositionVisibleTooltip, true)
    document.addEventListener('mousemove', repositionVisibleTooltip)

    return () => {
      button.removeEventListener('mouseenter', showTooltip)
      button.removeEventListener('mouseleave', hideTooltip)
      button.removeEventListener('focus', showTooltip)
      button.removeEventListener('blur', hideTooltip)
      button.removeEventListener('click', hideTooltip)
      window.removeEventListener('resize', repositionVisibleTooltip)
      window.removeEventListener('scroll', repositionVisibleTooltip, true)
      document.removeEventListener('mousemove', repositionVisibleTooltip)
    }
  }, [])

  return { tooltipRef, style }
}
