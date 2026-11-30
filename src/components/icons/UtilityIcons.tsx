import type { SVGProps } from 'react'
import { iconProps } from './iconProps'

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><polyline points="20 6 9 17 4 12" /></svg>
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
}

export function EditIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
}

export function PaletteIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><path d="M12 3a9 9 0 0 0-9 9" /><path d="M3 12a9 9 0 0 0 9 9" /><path d="M12 12a3 3 0 0 1 3 3" /><circle cx="7" cy="8" r="1" /><circle cx="7" cy="15" r="1" /><circle cx="16" cy="8" r="1" /><circle cx="16" cy="15" r="1" /></svg>
}

export function PreviewIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 10h8" /><path d="M8 14h5" /></svg>
}

export function RefreshIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" /></svg>
}
