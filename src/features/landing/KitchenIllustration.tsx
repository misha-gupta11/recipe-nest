/**
 * Decorative illustration for the landing screen: a handwritten-style
 * recipe card behind a steaming bowl. Purely decorative, so it is hidden
 * from assistive technology. The card has no readable text, so it can't
 * be mistaken for real content.
 */
export function KitchenIllustration() {
  return (
    <svg
      className="kitchen-illustration"
      viewBox="0 0 400 360"
      aria-hidden="true"
      focusable="false"
    >
      {/* Halo */}
      <circle cx="220" cy="186" r="160" style={{ fill: 'var(--palette-deep-olive)', opacity: 0.45 }} />
      <circle
        cx="220"
        cy="186"
        r="168"
        style={{
          fill: 'none',
          stroke: 'var(--palette-antique-gold)',
          strokeWidth: 1.5,
          strokeDasharray: '2 10',
          strokeLinecap: 'round',
          opacity: 0.45,
        }}
      />

      {/* Recipe card */}
      <g transform="rotate(-9 140 160)">
        <rect x="50" y="40" width="180" height="236" rx="14" style={{ fill: 'var(--palette-warm-cream)' }} />
        <rect
          x="62"
          y="52"
          width="156"
          height="212"
          rx="8"
          style={{ fill: 'none', stroke: 'var(--palette-gold-dark)', strokeWidth: 1, opacity: 0.4 }}
        />
        <rect x="80" y="76" width="112" height="12" rx="6" style={{ fill: 'var(--palette-midnight-forest)', opacity: 0.75 }} />
        <rect x="80" y="98" width="68" height="6" rx="3" style={{ fill: 'var(--palette-terracotta-dark)', opacity: 0.6 }} />
        <rect x="80" y="116" width="120" height="2" style={{ fill: 'var(--palette-antique-gold)' }} />
        <g style={{ fill: 'var(--palette-sage-dark)' }}>
          <circle cx="84" cy="138" r="3" />
          <circle cx="84" cy="156" r="3" />
          <circle cx="84" cy="174" r="3" />
          <circle cx="84" cy="192" r="3" />
        </g>
        <g style={{ fill: 'var(--palette-midnight-forest)', opacity: 0.22 }}>
          <rect x="94" y="135" width="86" height="6" rx="3" />
          <rect x="94" y="153" width="64" height="6" rx="3" />
          <rect x="94" y="171" width="92" height="6" rx="3" />
          <rect x="94" y="189" width="54" height="6" rx="3" />
          <rect x="80" y="214" width="120" height="5" rx="2.5" />
          <rect x="80" y="227" width="104" height="5" rx="2.5" />
          <rect x="80" y="240" width="112" height="5" rx="2.5" />
        </g>
      </g>

      {/* Herb sprig */}
      <g style={{ fill: 'var(--palette-soft-sage)' }}>
        <path
          d="M58 336Q92 312 120 276"
          style={{ fill: 'none', stroke: 'var(--palette-soft-sage)', strokeWidth: 2.5, strokeLinecap: 'round' }}
        />
        <ellipse cx="78" cy="314" rx="11" ry="4.5" transform="rotate(-62 78 314)" />
        <ellipse cx="94" cy="318" rx="10" ry="4" transform="rotate(8 94 318)" />
        <ellipse cx="96" cy="296" rx="10" ry="4" transform="rotate(-70 96 296)" />
        <ellipse cx="112" cy="300" rx="9" ry="3.6" transform="rotate(4 112 300)" />
        <ellipse cx="116" cy="278" rx="8" ry="3.4" transform="rotate(-60 116 278)" />
      </g>

      {/* Steam */}
      <g
        className="kitchen-illustration__steam"
        style={{
          fill: 'none',
          stroke: 'var(--palette-antique-gold)',
          strokeWidth: 3.5,
          strokeLinecap: 'round',
        }}
      >
        <path d="M235 228c-12-16 12-28 0-46" />
        <path d="M265 220c-12-16 12-30 0-50" />
        <path d="M295 228c-12-16 12-28 0-46" />
      </g>

      {/* Bowl */}
      <path d="M232 334H298L290 348H240Z" style={{ fill: 'var(--palette-gold-dark)' }} />
      <path d="M165 262H365A100 76 0 0 1 165 262Z" style={{ fill: 'var(--palette-deep-olive)' }} />
      <path
        d="M178 284A87 46 0 0 0 352 284"
        style={{ fill: 'none', stroke: 'var(--palette-antique-gold)', strokeWidth: 3, opacity: 0.9 }}
      />
      <path
        d="M192 298A73 36 0 0 0 338 298"
        style={{ fill: 'none', stroke: 'var(--palette-terracotta)', strokeWidth: 1.5, opacity: 0.8 }}
      />
      <ellipse
        cx="265"
        cy="262"
        rx="100"
        ry="16"
        style={{ fill: 'var(--palette-forest-deep)', stroke: 'var(--palette-antique-gold)', strokeWidth: 3 }}
      />
      <ellipse cx="265" cy="261" rx="86" ry="10" style={{ fill: 'var(--palette-soft-sage)' }} />
      <g style={{ fill: 'var(--palette-terracotta)' }}>
        <circle cx="238" cy="259" r="5" />
        <circle cx="281" cy="263" r="4" />
        <circle cx="304" cy="258" r="5" />
      </g>
      <g style={{ fill: 'var(--palette-sage-dark)' }}>
        <ellipse cx="258" cy="261" rx="7" ry="3" transform="rotate(-20 258 261)" />
        <ellipse cx="322" cy="262" rx="6" ry="2.6" transform="rotate(18 322 262)" />
        <ellipse cx="216" cy="263" rx="6" ry="2.6" transform="rotate(12 216 263)" />
      </g>

      {/* Sparkles */}
      <g style={{ fill: 'var(--palette-antique-gold)' }}>
        <circle cx="340" cy="92" r="2.5" />
        <circle cx="368" cy="140" r="1.8" />
        <circle cx="318" cy="60" r="1.5" />
      </g>
    </svg>
  )
}
