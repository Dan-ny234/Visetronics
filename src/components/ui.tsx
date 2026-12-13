import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { useFlow, type FlowMode } from '../flow'

/* ------------------------------------------------------------------ layout */

export function Workspace({
  tag,
  title,
  subtitle,
  tabs,
  circuit,
  children,
}: {
  tag: string
  title: ReactNode
  subtitle: ReactNode
  tabs?: ReactNode
  circuit?: string
  children: ReactNode
}) {
  return (
    <div className="module" data-circuit={circuit}>
      <div className="module-head">
        <div className="module-heading">
          <span className="module-tag">{tag}</span>
          <h1 className="module-title">{title}</h1>
          <p className="module-sub">{subtitle}</p>
        </div>
        {tabs ? <div className="module-tabs">{tabs}</div> : null}
      </div>
      <div className="module-grid">{children}</div>
    </div>
  )
}

export function DiagramCard({
  children,
  caption,
}: {
  children: ReactNode
  caption?: ReactNode
}) {
  return (
    <div className="schematic-card">
      <div className="schematic-stage">
        <div className="schematic-frame">{children}</div>
        <RunControl />
      </div>
      <div className="schematic-foot">
        {caption ? <p className="schematic-caption">{caption}</p> : null}
        <a
          className="pinout-link"
          href="#pinout"
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M5.2 2.4h5.6a1 1 0 0 1 1 1v9.2a1 1 0 0 1-1 1H5.2a1 1 0 0 1-1-1V3.4a1 1 0 0 1 1-1Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path d="M6.4 5.6h3.2M6.4 8h3.2M6.4 10.4h1.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          Pinouts
        </a>
      </div>
    </div>
  )
}

function RunControl() {
  const { paused, togglePaused, speed, mode } = useFlow()
  const modeLabel =
    mode === 'both' ? 'both flows' : mode === 'electron' ? 'electron flow' : 'conventional current'

  if (!paused) {
    return (
      <button type="button" className="run-pill" onClick={togglePaused}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" fill="currentColor" />
        </svg>
        <span>Pause</span>
      </button>
    )
  }

  return (
    <button type="button" className="run-overlay" onClick={togglePaused}>
      <span className="run-overlay-icon" aria-hidden="true">
        <svg viewBox="0 0 16 16">
          <path d="M4.4 2.3v11.4L13.7 8 4.4 2.3Z" fill="currentColor" />
        </svg>
      </span>
      <span className="run-overlay-copy">
        <strong>Run simulation</strong>
        <span>
          {speed.toFixed(1)}× · {modeLabel}
        </span>
      </span>
    </button>
  )
}

export function Panel({ children }: { children: ReactNode }) {
  return <div className="control-column">{children}</div>
}

export function PanelBlock({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="panel-block">
      <div className="panel-block-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/* ------------------------------------------------------------------ inputs */

export function Range({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  display,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  display?: (value: number) => string
}) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="range-row">
      <div className="range-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{display ? display(value) : `${value}${unit}`}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--fill': `${pct}%` } as CSSProperties}
      />
    </div>
  )
}

export function LogRange({
  label,
  value,
  min,
  max,
  onChange,
  display,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  display: (value: number) => string
}) {
  const id = useId()
  const pos = (Math.log(value / min) / Math.log(max / min)) * 1000
  return (
    <div className="range-row">
      <div className="range-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{display(value)}</output>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={1000}
        step={1}
        value={Math.round(pos)}
        onChange={(e) => {
          const p = Number(e.target.value) / 1000
          onChange(min * Math.pow(max / min, p))
        }}
        style={{ '--fill': `${(pos / 1000) * 100}%` } as CSSProperties}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ output */

export function Stat({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'hot' | 'cool' | 'good' | 'warn'
}) {
  return (
    <div className={`stat stat--${tone}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {hint ? <span className="stat-hint">{hint}</span> : null}
    </div>
  )
}

const badgeLabels: Record<string, { label: string; tone: string }> = {
  cutoff: { label: 'Cut-off', tone: 'dim' },
  active: { label: 'Forward active', tone: 'good' },
  saturation: { label: 'Saturation', tone: 'warn' },
  triode: { label: 'Triode / ohmic', tone: 'warn' },
  forward: { label: 'Forward biased', tone: 'good' },
  reverse: { label: 'Reverse biased', tone: 'cool' },
  equilibrium: { label: 'Equilibrium', tone: 'dim' },
  balanced: { label: 'Balanced', tone: 'good' },
  steering: { label: 'Steering', tone: 'warn' },
  warning: { label: 'Check bias', tone: 'warn' },
  ideal: { label: 'Ideal', tone: 'good' },
  real: { label: 'Real part', tone: 'cool' },
  clipped: { label: 'Output clipped', tone: 'warn' },
  slew: { label: 'Slew limited', tone: 'warn' },
}

export function StateBadge({ state, label }: { state: string; label?: string }) {
  const info = badgeLabels[state] ?? { label: state, tone: 'dim' }
  return (
    <span className={`badge badge--${info.tone}`}>
      <span className="badge-dot" />
      {label ?? info.label}
    </span>
  )
}

export function Toggle<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  ariaLabel: string
}) {
  return (
    <div className="toggle" role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={value === option.value ? 'is-active' : ''}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function Formula({ children }: { children: ReactNode }) {
  return <div className="formula">{children}</div>
}

export function FormulaLine({
  children,
  result = false,
}: {
  children: ReactNode
  result?: boolean
}) {
  return <div className={`formula-line ${result ? 'formula-line--result' : ''}`}>{children}</div>
}

export function FlowKey() {
  return (
    <div className="flow-key">
      <span className="key-item">
        <span className="flow-swatch flow-swatch--conv" />
        Conventional
      </span>
      <span className="key-item">
        <span className="flow-swatch flow-swatch--elec" />
        Electrons
      </span>
    </div>
  )
}

/* ------------------------------------------------------------- flow toolbar */

const modeOptions: { value: FlowMode; label: string; short: string }[] = [
  { value: 'both', label: 'Both flows', short: 'Both' },
  { value: 'conventional', label: 'Conventional current', short: 'Current' },
  { value: 'electron', label: 'Electron flow', short: 'Electrons' },
]

export function FlowControlDeck() {
  const { mode, setMode, speed, setSpeed } = useFlow()
  return (
    <div className="flow-deck">
      <div className="mode-switch" role="group" aria-label="Flow visualization mode">
        {modeOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`mode-btn ${mode === option.value ? 'is-active' : ''}`}
            aria-pressed={mode === option.value}
            onClick={() => setMode(option.value)}
            title={option.label}
          >
            {option.short}
          </button>
        ))}
      </div>
      <div className="speed-control">
        <span className="speed-label">Speed</span>
        <input
          type="range"
          min={0.25}
          max={2.5}
          step={0.05}
          value={speed}
          aria-label="Animation speed"
          onChange={(e) => setSpeed(Number(e.target.value))}
          style={{ '--fill': `${((speed - 0.25) / 2.25) * 100}%` } as CSSProperties}
        />
        <span className="speed-value">{speed.toFixed(1)}×</span>
      </div>
      <FlowKey />
    </div>
  )
}

/* --------------------------------------------------------- circuit selector */

export interface CircuitOption {
  value: string
  label: string
  index: string
  hint: string
  disabled?: boolean
}

export function CircuitSelect({
  options,
  value,
  onChange,
  fallbackLabel,
}: {
  options: CircuitOption[]
  value: string
  onChange: (value: string) => void
  fallbackLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = options.find((option) => option.value === value)

  useEffect(() => {
    if (!open) return
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="circuit-select" ref={ref}>
      <button
        type="button"
        className="circuit-select-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="circuit-select-copy">
          <span className="circuit-select-eyebrow">Circuit</span>
          <span className="circuit-select-value">
            {current?.label ?? fallbackLabel ?? options[0].label}
          </span>
        </span>
        <svg viewBox="0 0 16 16" className="circuit-select-chevron" aria-hidden="true">
          <path d="M4 6.2 8 10l4-3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <ul className="circuit-select-menu" role="listbox" aria-label="Choose a circuit">
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                aria-disabled={option.disabled || undefined}
                disabled={option.disabled}
                title={option.disabled ? 'Not ready yet' : undefined}
                className={[
                  option.value === value ? 'is-active' : '',
                  option.disabled ? 'is-disabled' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  if (option.disabled) return
                  onChange(option.value)
                  setOpen(false)
                }}
              >
                <span className="circuit-option-index">{option.index}</span>
                <span className="circuit-option-copy">
                  <span className="circuit-option-label">{option.label}</span>
                  <span className="circuit-option-hint">{option.hint}</span>
                </span>
                <span className="circuit-option-check" aria-hidden="true">
                  {option.value === value ? '✓' : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
