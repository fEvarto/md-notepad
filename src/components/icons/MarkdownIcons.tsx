import type { SVGProps } from 'react'
import { filledIconProps, iconProps } from './iconProps'

export function BlockquoteIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M400-240q-33 0-56.5-23.5T320-320v-50q-57-39-88.5-100T200-600q0-117 81.5-198.5T480-880q117 0 198.5 81.5T760-600q0 69-31.5 129.5T640-370v50q0 33-23.5 56.5T560-240H400Zm0-80h160v-92l34-24q41-28 63.5-71.5T680-600q0-83-58.5-141.5T480-800q-83 0-141.5 58.5T280-600q0 49 22.5 92.5T366-436l34 24v92Zm0 240q-17 0-28.5-11.5T360-120v-40h240v40q0 17-11.5 28.5T560-80H400Zm80-520Z" /></svg>
}

export function BoldIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M272-200v-560h221q65 0 120 40t55 111q0 51-23 78.5T602-491q25 11 55.5 41t30.5 90q0 89-65 124.5T501-200H272Zm121-112h104q48 0 58.5-24.5T566-372q0-11-10.5-35.5T494-432H393v120Zm0-228h93q33 0 48-17t15-38q0-24-17-39t-44-15h-95v109Z" /></svg>
}

export function CodeBlockIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M320-240 120-440l200-200 56 57-144 143 144 143-56 57Zm320 0-56-57 144-143-144-143 56-57 200 200-200 200ZM480-80 360-800h80l120 720h-80Z" /></svg>
}

export function CodeIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M320-240 80-480l240-240 57 57-184 184 183 183-56 56Zm320 0-57-57 184-184-183-183 56-56 240 240-240 240Z" /></svg>
}

export function Heading2Icon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M120-280v-400h80v160h160v-160h80v400h-80v-160H200v160h-80Zm400 0v-160q0-33 23.5-56.5T600-520h160v-80H520v-80h240q33 0 56.5 23.5T840-600v80q0 33-23.5 56.5T760-440H600v80h240v80H520Z" /></svg>
}

export function HeadingIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M200-280v-400h80v160h160v-160h80v400h-80v-160H280v160h-80Zm480 0v-320h-80v-80h160v400h-80Z" /></svg>
}

export function ImageIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Zm-40 80v-560 560Z" /></svg>
}

export function ItalicIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M200-200v-100h160l120-360H320v-100h400v100H580L460-300h140v100H200Z" /></svg>
}

export function LinkIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM520-280v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z" /></svg>
}

export function ListIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M280-600v-80h560v80H280Zm0 160v-80h560v80H280Zm0 160v-80h560v80H280ZM160-600q-17 0-28.5-11.5T120-640q0-17 11.5-28.5T160-680q17 0 28.5 11.5T200-640q0 17-11.5 28.5T160-600Zm0 160q-17 0-28.5-11.5T120-480q0-17 11.5-28.5T160-520q17 0 28.5 11.5T200-480q0 17-11.5 28.5T160-440Zm0 160q-17 0-28.5-11.5T120-320q0-17 11.5-28.5T160-360q17 0 28.5 11.5T200-320q0 17-11.5 28.5T160-280Z" /></svg>
}

export function SpoilerIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7 10h10M7 14h6" /></svg>
}

export function StrikethroughIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...iconProps(props)}><path d="M6 8.5C6.8 6.8 8.3 6 10.4 6c2.3 0 3.8 1 4.6 2.8M8 18c.8.7 1.9 1 3.4 1 2.2 0 3.8-.9 4.6-2.7" /><path d="M4 12h16" /></svg>
}

export function TableIcon(props: SVGProps<SVGSVGElement>) {
  return <svg {...filledIconProps(props)}><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h160v-160H200v160Zm240 0h160v-160H440v160ZM200-440h160v-160H200v160Zm240 0h160v-160H440v160Zm240 0h160v-160H680v160ZM200-680h160v-160H200v160Zm240 0h160v-160H440v160Zm240 0h160v-160H680v160Z" /></svg>
}
