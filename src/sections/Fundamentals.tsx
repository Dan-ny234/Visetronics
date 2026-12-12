import { useId, useState } from 'react'
import { fmtA, fmtV } from '../lib/format'
import { particleCount, pnJunction } from '../lib/physics'
import {
  DCVoltageSource,
  Dot,
  FlowDots,
  SchematicCaption,
  SchematicSVG,
  Wire,
} from '../components/schematic'
import {
  DiagramCard,
  Formula,
  FormulaLine,
  Panel,
  PanelBlock,
  Range,
  Stat,
  StateBadge,
  Workspace,
} from '../components/ui'

const holes: [number, number][] = [
  [186, 238], [220, 252], [258, 236], [298, 248], [198, 276], [238, 290], [280, 278],
  [326, 262], [212, 318], [260, 330], [304, 312], [330, 236], [178, 306], [330, 292],
]

const electrons: [number, number][] = [
  [448, 238], [482, 252], [520, 236], [558, 252], [596, 240], [462, 276], [502, 290],
  [542, 280], [582, 300], [454, 320], [500, 330], [548, 318], [594, 330], [610, 268],
]

export function Fundamentals() {
  const [vBias, setVBias] = useState(0.62)
  const result = pnJunction(vBias)
  const gradientId = useId().replace(/:/g, '')
  const depletionPx = 18 + result.depletion * 30
  const center = 390
  const pRight = center - depletionPx / 2
  const nLeft = center + depletionPx / 2
  const strength = result.conductivity
  // The built-in field is set by the ionised dopants. The source adds an
  // opposing (forward) or reinforcing (reverse) field; the net arrow is what
  // survives. Both arrows are drawn n → p.
  const biLen = 54
  const fieldOpacity = 0.35 + 0.55 * Math.min(result.depletion, 1)
  // Field the source applies across the whole device. It opposes E_bi under
  // forward bias and reinforces it under reverse bias.
  const applied = Math.abs(vBias) > 0.02
  const appliedForward = vBias > 0
  const appliedLen = Math.min(360, Math.max(46, (320 * Math.abs(vBias)) / 0.72))
  // E ∝ √(V_bi ∓ V) once the depletion width is accounted for.
  const netFactor =
    vBias >= 0
      ? Math.sqrt(Math.max(0.03, (0.72 - Math.min(vBias, 0.75)) / 0.72))
      : Math.sqrt((0.72 + Math.min(-vBias, 3)) / 0.72)
  const netLen = Math.max(8, Math.min(100, biLen * netFactor))
  const count = particleCount(Math.abs(result.current), 0.002, 7)
  const isForward = vBias > 0.15
  const isReverse = vBias < -0.15

  const loopPath = `M 356 430 H 90 V 105 H 250 V 250 H 530 V 105 H 690 V 430 H 356`

  return (
    <Workspace
      tag="01 · Charge carriers"
      title={
        <>
          The junction that <em>sets the rules</em>
        </>
      }
      subtitle="Forward bias lowers the barrier and floods carriers across; reverse bias widens the depletion zone and leaves only leakage. Two flows, one loop."
    >
      <DiagramCard
          caption={
            <>
              <strong>Figure 1.</strong> A p-n junction with an external bias source. The depletion
              width, carrier injection and current magnitude respond to <code>V_BIAS</code>.
            </>
          }
        >
          <SchematicSVG
            viewBox="0 0 780 520"
            label="p-n junction under bias showing conventional current, electron flow, depletion region and carriers"
          >
            <defs>
              <linearGradient id={`pfill-${gradientId}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#F3C6A9" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#E7A77B" stopOpacity="0.78" />
              </linearGradient>
              <linearGradient id={`nfill-${gradientId}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#C3CDF0" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#A3B2E4" stopOpacity="0.92" />
              </linearGradient>
              <radialGradient id={`junction-glow-${gradientId}`}>
                <stop offset="0%" stopColor="#E8834A" stopOpacity={0.34 * strength} />
                <stop offset="100%" stopColor="#E8834A" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect x="34" y="40" width="712" height="420" rx="18" className="device-well" />
            <text x="58" y="70" className="s-kicker">SEMICONDUCTOR BAR</text>

            {/* field applied by the source, across the whole device */}
            {applied ? (
              <g className="applied-field">
                <path
                  d={
                    appliedForward
                      ? `M ${center - appliedLen / 2} 86 H ${center + appliedLen / 2}`
                      : `M ${center + appliedLen / 2} 86 H ${center - appliedLen / 2}`
                  }
                  className="applied-field-arrow"
                  markerEnd="url(#arrowhead-applied)"
                />
                <text x={center} y="72" className="s-caption s-caption--hot" textAnchor="middle">
                  {appliedForward
                    ? 'applied field from V_BIAS: p → n · opposes E_bi'
                    : 'applied field from V_BIAS: n → p · adds to E_bi'}
                </text>
              </g>
            ) : null}

            <circle cx={center} cy="250" r={74 + strength * 36} fill={`url(#junction-glow-${gradientId})`} />

            {/* p and n regions */}
            <rect
              x="150"
              y="170"
              width={Math.max(12, pRight - 150)}
              height="170"
              rx="12"
              fill={`url(#pfill-${gradientId})`}
              className="junction-region"
            />
            <rect
              x={nLeft}
              y="170"
              width={Math.max(12, 630 - nLeft)}
              height="170"
              rx="12"
              fill={`url(#nfill-${gradientId})`}
              className="junction-region"
            />

            {/* depletion region */}
            <rect
              x={pRight}
              y="170"
              width={Math.max(2, nLeft - pRight)}
              height="170"
              className={`depletion ${isForward ? 'is-forward' : ''} ${isReverse ? 'is-reverse' : ''}`}
            />
            <text x={center} y="158" className="s-caption" textAnchor="middle">
              depletion region
            </text>
            <path
              d={`M ${center - depletionPx / 2 - 8} 348 H ${center + depletionPx / 2 + 8}`}
              className="dimension-line"
            />
            <path d={`M ${center - depletionPx / 2 - 8} 342 V 354`} className="dimension-line" />
            <path d={`M ${center + depletionPx / 2 + 8} 342 V 354`} className="dimension-line" />

            {[-1, 1].map((i) => (
              <g key={`charge-${i}`}>
                <text x={pRight + 2} y={257 + i * 43} className="fixed-charge fixed-charge--neg" textAnchor="start">−</text>
                <text x={nLeft - 2} y={257 + i * 43} className="fixed-charge fixed-charge--pos" textAnchor="end">+</text>
              </g>
            ))}

            {/* built-in field: fixed by the ionised dopants, always n → p */}
            <g opacity={fieldOpacity}>
              <path
                d={`M ${center + biLen / 2} 238 H ${center - biLen / 2}`}
                className="field-arrow field-arrow--bi"
                markerEnd="url(#arrowhead-field)"
              />
              <text x={center} y="228" className="s-caption s-caption--cool" textAnchor="middle">
                E_bi
              </text>
            </g>

            {/* net field: built-in + applied, still always n → p */}
            <g opacity={fieldOpacity}>
              <path
                d={`M ${center + netLen / 2} 268 H ${center - netLen / 2}`}
                className="field-arrow field-arrow--net"
                markerEnd="url(#arrowhead-field)"
              />
              <text x={center} y="286" className="s-caption s-caption--cool" textAnchor="middle">
                E_net
              </text>
            </g>
            <defs>
              <marker id="arrowhead-field" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="var(--cool)" />
              </marker>
              <marker id="arrowhead-applied" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="var(--hot)" />
              </marker>
            </defs>
            <text x={center} y="382" className="s-caption s-caption--cool" textAnchor="middle">
              net field E_net = E_bi + E_app · never leaves n → p
            </text>

            {/* region labels */}
            <text x="244" y="205" className="s-label s-label--hot" textAnchor="middle">
              p-type
            </text>
            <text x="244" y="224" className="s-caption" textAnchor="middle">majority holes</text>
            <text x="530" y="205" className="s-label s-label--cool" textAnchor="middle">
              n-type
            </text>
            <text x="530" y="224" className="s-caption" textAnchor="middle">majority electrons</text>

            {holes.map(([x, y], i) => (
              <g key={`h-${i}`} opacity="0.92">
                <circle cx={x} cy={y} r="7" className="carrier carrier--hole" />
                <text x={x} y={y + 3} className="carrier-sign" textAnchor="middle">+</text>
              </g>
            ))}
            {electrons.map(([x, y], i) => (
              <g key={`e-${i}`} opacity="0.92">
                <circle cx={x} cy={y} r="7" className="carrier carrier--electron" />
                <text x={x} y={y + 3} className="carrier-sign" textAnchor="middle">−</text>
              </g>
            ))}

            {/* contacts */}
            <path d="M 250 170 V 105 M 530 170 V 105" className="wire wire--thick" />
            <rect x="238" y="100" width="24" height="9" rx="2" className="contact" />
            <rect x="518" y="100" width="24" height="9" rx="2" className="contact" />
            <text x="228" y="132" className="s-caption" textAnchor="end">metal contact</text>
            <text x="552" y="132" className="s-caption" textAnchor="start">metal contact</text>

            {/* external loop */}
            <Wire d="M 90 105 H 250" />
            <Wire d="M 530 105 H 690" />
            <Wire d="M 90 105 V 430 H 356" />
            <Wire d="M 424 430 H 690 V 105" />
            <DCVoltageSource
              x={390}
              y={430}
              label="V_BIAS"
              value={fmtV(vBias)}
              orientation="horizontal"
              plus={vBias >= 0 ? 'left' : 'right'}
              labelSide="top"
            />

            <FlowDots
              d={loopPath}
              kind="c"
              count={count}
              duration={5.6}
              reverse={vBias < 0}
              radius={4.3}
            />
            <FlowDots
              d={loopPath}
              kind="e"
              count={count}
              duration={5.6}
              reverse={vBias >= 0}
              radius={3.9}
            />

            {/* carrier diffusion across the junction when forward biased */}
            {isForward ? (
              <>
                <FlowDots
                  d="M 326 300 C 370 282, 414 282, 458 300"
                  kind="c"
                  count={Math.max(2, Math.round(count * 0.7))}
                  duration={3.4}
                  radius={4.5}
                  opacity={0.9}
                />
                <FlowDots
                  d="M 458 216 C 414 198, 370 198, 326 216"
                  kind="e"
                  count={Math.max(2, Math.round(count * 0.7))}
                  duration={3.4}
                  radius={3.8}
                  opacity={0.9}
                />
              </>
            ) : null}

            {/* current annotations */}
            <text x="74" y="300" className="s-label s-label--hot" textAnchor="middle">I</text>
            <path
              d={vBias >= 0 ? 'M 74 322 V 292' : 'M 74 292 V 322'}
              className="current-arrow current-arrow--hot"
              markerEnd="url(#arrowhead-hot)"
            />
            <text x="706" y="300" className="s-label s-label--hot" textAnchor="middle">I</text>
            <path
              d={vBias >= 0 ? 'M 706 278 V 308' : 'M 706 308 V 278'}
              className="current-arrow current-arrow--hot"
              markerEnd="url(#arrowhead-hot)"
            />
            <defs>
              <marker id="arrowhead-hot" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="var(--hot)" />
              </marker>
            </defs>

            <Dot x={250} y={105} />
            <Dot x={530} y={105} />
            <Dot x={390} y={430} />

            <text x="390" y="486" className="s-caption" textAnchor="middle">
              {result.state === 'forward'
                ? 'conventional current: p → n inside the diode'
                : result.state === 'reverse'
                  ? 'conventional current: n → p inside the diode (drift)'
                  : 'equilibrium: drift and diffusion cancel'}
            </text>
            <SchematicCaption x={370} y={124} anchor="middle" tone={result.state === 'forward' ? 'hot' : 'cool'}>
              {result.state === 'forward'
                ? 'barrier lowered · diffusion current'
                : result.state === 'reverse'
                  ? 'barrier raised · drift leakage'
                  : 'no net bias'}
            </SchematicCaption>
          </SchematicSVG>
        </DiagramCard>

        <Panel>
          <PanelBlock title="Bias control" action={<StateBadge state={result.state} />}>
            <Range
              label="V_BIAS"
              value={vBias}
              min={-5}
              max={0.75}
              step={0.01}
              onChange={setVBias}
              display={(v) => fmtV(v)}
            />
            <p className="control-note">
              Sweep from <strong>−5 V</strong> (reverse) through <strong>0 V</strong> to{' '}
              <strong>+0.75 V</strong> (strong forward). The source polarity flips with the sign.
            </p>
          </PanelBlock>

          <PanelBlock title="Live operating point">
            <div className="stat-grid">
              <Stat label="Junction current" value={fmtA(result.current)} tone="hot" />
              <Stat label="Bias voltage" value={fmtV(vBias)} />
              <Stat label="Remaining barrier" value={fmtV(Math.max(0, result.barrier - vBias))} tone="cool" />
              <Stat
                label="Depletion width"
                value={`${result.depletion.toFixed(2)}×`}
                hint="relative to equilibrium"
              />
            </div>
            <div className="current-meter">
              <span>Carrier activity</span>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${Math.round(result.conductivity * 100)}%` }} />
              </div>
              <span>{Math.round(result.conductivity * 100)}%</span>
            </div>
          </PanelBlock>

          <details className="analysis-fold">
            <summary>Analysis &amp; carrier notes</summary>
            <Formula>
              <FormulaLine>
                I = I<sub>S</sub> (e<sup>V/(nV<sub>T</sub>)</sup> − 1)
              </FormulaLine>
              <FormulaLine>
                I<sub>S</sub> = 1 nA · n = 1.82 · V<sub>T</sub> = 25.85 mV
              </FormulaLine>
              <FormulaLine result>
                V = {fmtV(vBias)} → I = {fmtA(result.current)}
              </FormulaLine>
            </Formula>
            <p className="analysis-note">
              <span className="inline-key inline-key--hot" /> Conventional current leaves the
              positive source terminal and flows <strong>p → n</strong> through a forward-biased
              junction. <span className="inline-key inline-key--cool" /> Electrons travel the
              opposite way: <strong>n → p</strong> inside the material.
            </p>
            <p className="analysis-note">
              The depletion region holds fixed negative acceptor ions on the p-side and positive
              donor ions on the n-side, so the built-in field <strong>E_bi points n → p</strong>.
              The source adds a second field <strong>E_app</strong> across the device: forward bias
              makes it <strong>p → n</strong>, so the two oppose and the net field shrinks; reverse
              bias makes it <strong>n → p</strong>, so they add and the net field grows.{' '}
              <strong>E_net never reverses</strong> — only its magnitude changes.
            </p>
            <p className="analysis-note">
              Forward bias: the depletion region narrows, the barrier drops and diffusion current
              rises exponentially. Reverse bias: the depletion region widens and only a small drift
              current remains.
            </p>
          </details>
        </Panel>
    </Workspace>
  )
}
