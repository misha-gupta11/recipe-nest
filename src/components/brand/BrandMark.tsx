type BrandMarkProps = {
  /** Rendered width and height in pixels. */
  size?: number
  /**
   * Accessible label. Omit when the mark sits next to the visible
   * "RecipeNest" wordmark, so screen readers don't announce it twice.
   */
  title?: string
  className?: string
}

/**
 * RecipeNest mark: an egg resting in a woven nest, with a sage leaf.
 * Colours come from design tokens so the mark follows the palette.
 */
export function BrandMark({ size = 40, title, className }: BrandMarkProps) {
  const decorative = !title

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={title}
      focusable="false"
    >
      {/* Leaf */}
      <path
        d="M30 15.5c3.2-5.2 8.6-7 13-5.6-1.2 4.6-6.4 8.4-13 5.6Z"
        style={{ fill: 'var(--palette-soft-sage)' }}
      />
      <path
        d="M30 15.5c4-2.4 8-4 12.2-5.2"
        style={{ fill: 'none', stroke: 'var(--palette-deep-olive)', strokeWidth: 1, strokeLinecap: 'round' }}
      />
      {/* Egg */}
      <ellipse cx="22" cy="17.5" rx="6.2" ry="7.8" style={{ fill: 'var(--palette-warm-cream)' }} />
      {/* Nest rim (covers the bottom of the egg) */}
      <ellipse
        cx="24"
        cy="24"
        rx="17"
        ry="3.4"
        style={{
          fill: 'var(--palette-midnight-forest)',
          stroke: 'var(--palette-antique-gold)',
          strokeWidth: 2.4,
        }}
      />
      {/* Woven nest body */}
      <g
        style={{
          fill: 'none',
          stroke: 'var(--palette-antique-gold)',
          strokeWidth: 2.4,
          strokeLinecap: 'round',
        }}
      >
        <path d="M7 24.5A17 14 0 0 0 41 24.5" />
        <path d="M10.5 30.5Q24 36.5 37.5 30.5" />
        <path d="M15.5 36Q24 40 32.5 36" />
      </g>
      <path
        d="M13 27.5Q24 32 35 27.5"
        style={{ fill: 'none', stroke: 'var(--palette-terracotta)', strokeWidth: 1.4, strokeLinecap: 'round' }}
      />
    </svg>
  )
}
