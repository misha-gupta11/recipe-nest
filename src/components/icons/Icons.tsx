import type { ReactNode, SVGProps } from 'react'

/**
 * Lightweight inline SVG icons (24×24, stroke-based, currentColor).
 * Icons are decorative by default: the surrounding text or an
 * aria-label on the parent control provides the accessible name.
 */
type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number }

function Icon({ size = 24, className, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className ? `icon ${className}` : 'icon'}
      {...rest}
    >
      {children}
    </svg>
  )
}

export function HomeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9v11h4.5v-6h4v6h4.5V9" />
    </Icon>
  )
}

export function CompassIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </Icon>
  )
}

export function BookIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 5a2 2 0 0 1 2-2h12v14.5H7a2 2 0 0 0-2 2Z" />
      <path d="M5 19.5a2 2 0 0 0 2 2h12v-4" />
      <path d="M9 7.5h6" />
    </Icon>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  )
}

export function PotIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 10.5h16v5.5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" />
      <path d="M2 10.5h2M20 10.5h2" />
      <path d="M9 3.5c-.8 1 .8 2 0 3.5M12 3c-.8 1 .8 2 0 4M15 3.5c-.8 1 .8 2 0 3.5" />
    </Icon>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </Icon>
  )
}

export function SearchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.4-4.4" />
    </Icon>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="M8 14h2M14 14h2M8 17h2" />
    </Icon>
  )
}

export function ChecklistIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m3.5 6 1.5 1.5L8 4.5M3.5 12l1.5 1.5L8 10.5M3.5 18l1.5 1.5L8 16.5" />
      <path d="M11 6h9.5M11 12h9.5M11 18h9.5" />
    </Icon>
  )
}

export function JarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.5 3h9v3h-9Z" />
      <path d="M6.5 6h11v13a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2Z" />
      <path d="M9.5 11.5h5M9.5 15h5" />
    </Icon>
  )
}

export function HeartIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" />
    </Icon>
  )
}

export function ChefHatIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6.5 13.5a3.5 3.5 0 0 1 .7-6.9 5 5 0 0 1 9.6 0 3.5 3.5 0 0 1 .7 6.9V20h-11Z" />
      <path d="M6.5 16.5h11" />
    </Icon>
  )
}

export function ShieldLeafIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3 19 6v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6Z" />
      <path d="M9 14.5c0-3 2.2-5 6-5.5-.3 3.8-2.4 6-6 5.5Zm0 0 3-3" />
    </Icon>
  )
}

export function InfoIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </Icon>
  )
}

export function SlidersIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1" />
      <circle cx="15" cy="6.5" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </Icon>
  )
}

export function SignInIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14 3.5h4.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H14" />
      <path d="m10 16.5 4.5-4.5L10 7.5M14.5 12H3.5" />
    </Icon>
  )
}

export function PlateIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
    </Icon>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 9 6 6 6-6" />
    </Icon>
  )
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </Icon>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  )
}
