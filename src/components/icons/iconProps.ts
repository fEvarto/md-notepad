import type { SVGProps } from 'react'

export function iconProps(props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    vectorEffect: 'non-scaling-stroke',
    shapeRendering: 'geometricPrecision',
    focusable: false,
    'aria-hidden': true,
    ...props,
  }
}

export function filledIconProps(props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> {
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 -960 960 960',
    fill: 'currentColor',
    focusable: false,
    'aria-hidden': true,
    ...props,
  }
}
