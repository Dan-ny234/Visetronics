import { useEffect, useRef, type ReactNode } from 'react'
import { useFlow } from '../flow'

/**
 * Base tempo for every carrier animation. 1× on the speed slider is deliberately
 * unhurried: a first-time visitor needs to see a dot traverse a wire before the
 * next one arrives.
 */
const FLOW_TEMPO = 1.35

export function SchematicSVG({
  viewBox = '0 0 780 560',
  children,
  className = '',
  label,
}: {
  viewBox?: string
  children: ReactNode
  className?: string
  label: string
}) {
  const { paused } = useFlow()
  const ref = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    try {
      if (paused) svg.pauseAnimations()
      else svg.unpauseAnimations()
    } catch {
      // SMIL control is best-effort on older engines.
    }
  }, [paused])

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      className={`schematic ${className}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      {children}
    </svg>
  )
}

export function Wire({
  d,
  className = '',
  muted = false,
}: {
  d: string
  className?: string
  muted?: boolean
}) {
  return <path d={d} className={`wire ${muted ? 'wire--muted' : ''} ${className}`} />
}

function zigzagPoints(
  x: number,
  y: number,
  length: number,
  vertical: boolean,
  width = 16,
): string {
  const half = length / 2
  const lead = 6
  const body = length - lead * 2
  const teeth = 6
  const step = body / teeth
  const amp = width / 2
  const pts: [number, number][] = []

  // `along` runs from the first terminal to the second; `across` is the
  // sawtooth offset. Keeping the two axes separate guarantees the symbol is
  // mirrored correctly for vertical resistors.
  const push = (along: number, across: number) => {
    const px = vertical ? x + across : x + along
    const py = vertical ? y + along : y + across
    // Snap to a fine grid so sibling resistors render identically no matter
    // how the viewBox is scaled, and so no two diagonals land a hair apart.
    pts.push([Math.round(px * 100) / 100, Math.round(py * 100) / 100])
  }

  push(-half, 0)
  push(-half + lead, 0)
  for (let i = 0; i < teeth; i += 1) {
    push(-half + lead + step * (i + 0.5), i % 2 === 0 ? amp : -amp)
  }
  // Return to the axis before the second terminal. Without this point the last
  // tooth is twice as long as the first, which reads as a jagged, lopsided
  // resistor at every size.
  push(-half + lead + body, 0)
  push(half, 0)

  return pts.map(([px, py]) => `${px},${py}`).join(' ')
}

export function Resistor({
  x,
  y,
  length = 62,
  vertical = true,
  label,
  value,
  labelSide = 'right',
  className = '',
}: {
  x: number
  y: number
  length?: number
  vertical?: boolean
  label: string
  value?: string
  labelSide?: 'left' | 'right'
  className?: string
}) {
  const anchor = labelSide === 'right' ? 'start' : 'end'
  const dx = labelSide === 'right' ? 24 : -24
  return (
    <g className={`resistor ${className}`}>
      <polyline
        points={zigzagPoints(x, y, length, vertical)}
        className="wire resistor-body"
        fill="none"
        shapeRendering="geometricPrecision"
      />
      <text
        x={vertical ? x + dx : x}
        y={vertical ? y - 3 : y - length / 2 - 20}
        className="s-label"
        textAnchor={vertical ? anchor : 'middle'}
      >
        {label}
      </text>
      {value ? (
        <text
          x={vertical ? x + dx : x}
          y={vertical ? y + 14 : y - length / 2 - 6}
          className="s-value"
          textAnchor={vertical ? anchor : 'middle'}
        >
          {value}
        </text>
      ) : null}
    </g>
  )
}

export function DCVoltageSource({
  x,
  y,
  label,
  value,
  orientation = 'vertical',
  plus = 'top',
  labelSide = 'right',
  className = '',
}: {
  x: number
  y: number
  label: string
  value?: string
  orientation?: 'vertical' | 'horizontal'
  plus?: 'top' | 'bottom' | 'left' | 'right'
  labelSide?: 'left' | 'right' | 'top' | 'bottom'
  className?: string
}) {
  const r = 20
  const vertical = orientation === 'vertical'
  const plusTop = plus === 'top'
  const plusLeft = plus === 'left'

  const labelPos = (() => {
    if (labelSide === 'left') return { x: x - 30, y: y - 3, anchor: 'end' as const }
    if (labelSide === 'top') return { x, y: y - 36, anchor: 'middle' as const }
    if (labelSide === 'bottom') return { x, y: y + 48, anchor: 'middle' as const }
    return { x: x + 30, y: y - 3, anchor: 'start' as const }
  })()

  return (
    <g className={`source ${className}`}>
      <path
        d={
          vertical
            ? `M ${x} ${y - 34} V ${y - r} M ${x} ${y + r} V ${y + 34}`
            : `M ${x - 34} ${y} H ${x - r} M ${x + r} ${y} H ${x + 34}`
        }
        className="wire"
      />
      <circle cx={x} cy={y} r={r} className="source-ring" />
      {vertical ? (
        <>
          <text x={x} y={y - 3} className="s-pole" textAnchor="middle">
            {plusTop ? '+' : '−'}
          </text>
          <text x={x} y={y + 15} className="s-pole" textAnchor="middle">
            {plusTop ? '−' : '+'}
          </text>
        </>
      ) : (
        <>
          <text x={x - 9} y={y + 5} className="s-pole" textAnchor="middle">
            {plusLeft ? '+' : '−'}
          </text>
          <text x={x + 10} y={y + 5} className="s-pole" textAnchor="middle">
            {plusLeft ? '−' : '+'}
          </text>
        </>
      )}
      <text x={labelPos.x} y={labelPos.y} className="s-label" textAnchor={labelPos.anchor}>
        {label}
      </text>
      {value ? (
        <text
          x={labelPos.x}
          y={labelPos.y + 16}
          className="s-value"
          textAnchor={labelPos.anchor}
        >
          {value}
        </text>
      ) : null}
    </g>
  )
}

export function CurrentSource({
  x,
  y,
  label,
  value,
  direction = 'down',
  className = '',
}: {
  x: number
  y: number
  label: string
  value?: string
  direction?: 'up' | 'down' | 'left' | 'right'
  className?: string
}) {
  const r = 20
  const arrow = (() => {
    if (direction === 'down')
      return { line: `M ${x} ${y - 9} V ${y + 7}`, head: `${x - 6},${y + 3} ${x + 6},${y + 3} ${x},${y + 13}` }
    if (direction === 'up')
      return { line: `M ${x} ${y + 9} V ${y - 7}`, head: `${x - 6},${y - 3} ${x + 6},${y - 3} ${x},${y - 13}` }
    if (direction === 'left')
      return { line: `M ${x + 9} ${y} H ${x - 7}`, head: `${x - 3},${y - 6} ${x - 3},${y + 6} ${x - 13},${y}` }
    return { line: `M ${x - 9} ${y} H ${x + 7}`, head: `${x + 3},${y - 6} ${x + 3},${y + 6} ${x + 13},${y}` }
  })()

  return (
    <g className={`current-source ${className}`}>
      <path
        d={`M ${x} ${y - 34} V ${y - r} M ${x} ${y + r} V ${y + 34}`}
        className="wire"
      />
      <circle cx={x} cy={y} r={r} className="source-ring" />
      <path d={arrow.line} className="source-arrow" />
      <polygon points={arrow.head} className="source-arrow-head" />
      <text x={x + 30} y={y - 3} className="s-label">
        {label}
      </text>
      {value ? (
        <text x={x + 30} y={y + 13} className="s-value">
          {value}
        </text>
      ) : null}
    </g>
  )
}

export function Ground({
  x,
  y,
  label,
  labelSide = 'left',
}: {
  x: number
  y: number
  label?: string
  labelSide?: 'left' | 'right'
}) {
  return (
    <g className="ground">
      <path d={`M ${x} ${y - 14} V ${y}`} className="wire" />
      <path d={`M ${x - 16} ${y} H ${x + 16}`} className="ground-bar" />
      <path d={`M ${x - 10} ${y + 6} H ${x + 10}`} className="ground-bar" />
      <path d={`M ${x - 4} ${y + 12} H ${x + 4}`} className="ground-bar" />
      {label ? (
        <text
          x={labelSide === 'left' ? x - 24 : x + 24}
          y={y + 5}
          className="s-value"
          textAnchor={labelSide === 'left' ? 'end' : 'start'}
        >
          {label}
        </text>
      ) : null}
    </g>
  )
}

export function Dot({ x, y, className = '' }: { x: number; y: number; className?: string }) {
  return <circle cx={x} cy={y} r={3.6} className={`node-dot ${className}`} />
}

export function Probe({
  x,
  y,
  label,
  value,
  side = 'right',
}: {
  x: number
  y: number
  label: string
  value?: string
  side?: 'left' | 'right'
}) {
  const dx = side === 'right' ? 14 : -14
  return (
    <g className="probe">
      <circle cx={x} cy={y} r={4.2} className="probe-dot" />
      <text
        x={x + dx}
        y={y - 2}
        className="s-label s-label--hot"
        textAnchor={side === 'right' ? 'start' : 'end'}
      >
        {label}
      </text>
      {value ? (
        <text
          x={x + dx}
          y={y + 14}
          className="s-value"
          textAnchor={side === 'right' ? 'start' : 'end'}
        >
          {value}
        </text>
      ) : null}
    </g>
  )
}

export function OpAmpSymbol({
  x,
  y,
  width = 150,
  height = 200,
  label = 'A',
  invertLabel = '−',
  nonInvertLabel = '+',
  className = '',
}: {
  x: number
  y: number
  width?: number
  height?: number
  label?: string
  invertLabel?: string
  nonInvertLabel?: string
  className?: string
}) {
  const top = y - height / 2
  const bottom = y + height / 2
  return (
    <g className={`opamp ${className}`}>
      <path
        d={`M ${x} ${top} L ${x} ${bottom} L ${x + width} ${y} Z`}
        className="opamp-shape"
      />
      <text x={x + 19} y={y - height / 4 + 5} className="s-pole" textAnchor="middle">
        {invertLabel}
      </text>
      <text x={x + 19} y={y + height / 4 + 5} className="s-pole" textAnchor="middle">
        {nonInvertLabel}
      </text>
      <text x={x + width * 0.52} y={y + 5} className="s-label" textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

export function FlowDots({
  d,
  kind,
  count = 5,
  duration = 4.2,
  reverse = false,
  radius = 4.2,
  opacity = 0.95,
  className = '',
}: {
  d: string
  kind: 'c' | 'e'
  count?: number
  duration?: number
  reverse?: boolean
  radius?: number
  opacity?: number
  className?: string
}) {
  const { speed, showConventional, showElectron } = useFlow()
  if (kind === 'c' && !showConventional) return null
  if (kind === 'e' && !showElectron) return null
  if (count <= 0) return null

  const dur = (duration * FLOW_TEMPO) / Math.max(speed, 0.1)
  return (
    <g className={`flow flow--${kind === 'c' ? 'conv' : 'elec'} ${className}`} opacity={opacity}>
      {Array.from({ length: count }).map((_, i) => (
        <circle key={`${i}-${speed}`} r={radius} className="flow-dot">
          <animateMotion
            path={d}
            dur={`${dur.toFixed(3)}s`}
            begin={`${(-(i * dur) / count).toFixed(3)}s`}
            repeatCount="indefinite"
            keyPoints={reverse ? '1;0' : '0;1'}
            keyTimes="0;1"
            calcMode="linear"
          />
        </circle>
      ))}
    </g>
  )
}

export function SchematicCaption({
  x,
  y,
  children,
  anchor = 'middle',
  tone = 'muted',
}: {
  x: number
  y: number
  children: ReactNode
  anchor?: 'start' | 'middle' | 'end'
  tone?: 'muted' | 'hot' | 'cool'
}) {
  return (
    <text
      x={x}
      y={y}
      className={`s-caption ${tone === 'hot' ? 's-caption--hot' : tone === 'cool' ? 's-caption--cool' : ''}`}
      textAnchor={anchor}
    >
      {children}
    </text>
  )
}
