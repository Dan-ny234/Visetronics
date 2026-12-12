import { useId, useState } from 'react'
import { fmtA, fmtR, fmtV } from '../lib/format'
import { flowStrength, npnFixedBias, particleCount, pnpFixedBias } from '../lib/physics'
import {
  DCVoltageSource,
  Dot,
  FlowDots,
  Ground,
  Resistor,
  SchematicSVG,
  Wire,
} from '../components/schematic'
import {
  DiagramCard,
  Formula,
  FormulaLine,
  LabGrid,
  LogRange,
  Panel,
  PanelBlock,
  Range,
  Section,
  Stat,
  StateBadge,
  Toggle,
} from '../components/ui'

type BjtType = 'npn' | 'pnp'

export function BJTLab() {
  const [type, setType] = useState<BjtType>('npn')
  return (
    <Section
      id="bjt"
      index="02"
      kicker="Bipolar junction transistor"
      title={
        <>
          NPN &amp; PNP: <span className="gradient-text">two polarities, one idea</span>
        </>
      }
      description={
        <>
          A small base current controls a much larger collector current. In an NPN device electrons
          are emitted from the emitter and collected at the collector; in a PNP device the roles of
          electrons and holes swap. Switch polarity and follow the carriers through every terminal.
        </>
      }
    >
      <div className="lab-toolbar">
        <Toggle
          options={[
            { value: 'npn', label: 'NPN' },
            { value: 'pnp', label: 'PNP' },
          ]}
          value={type}
          onChange={setType}
          ariaLabel="Bipolar transistor type"
        />
        <span className="toolbar-note">
          {type === 'npn'
            ? 'Fixed bias · emitter at ground · current enters collector and base'
            : 'Fixed bias · emitter at V_CC · current leaves collector and base'}
        </span>
      </div>
      {type === 'npn' ? <NpnLab /> : <PnpLab />}
    </Section>
  )
}

function NpnLab() {
  const [vbb, setVbb] = useState(2)
  const [vcc, setVcc] = useState(12)
  const [rb, setRb] = useState(100_000)
  const [rc, setRc] = useState(2_200)
  const [beta, setBeta] = useState(150)
  const result = npnFixedBias({ vbb, vcc, rb, rc, beta })
  const id = useId().replace(/:/g, '')

  const mainCount = particleCount(result.iC + result.iB, 0.003, 8)
  const baseCount = particleCount(result.iB, 0.00003, 4)
  const mainDuration = 5.2 - flowStrength(result.iC, 0.004) * 2
  const baseDuration = 5.6 - flowStrength(result.iB, 0.0001) * 2.4

  const mainLoop = 'M 700 80 H 545 V 245 L 500 277 V 323 L 545 355 V 500 H 700 V 80'
  const baseLoop = 'M 160 300 H 500 L 545 355 V 500 H 160 V 300'

  return (
    <LabGrid>
      <DiagramCard
        caption={
          <>
            <strong>Figure 2a.</strong> NPN fixed-bias circuit. <code>V_BB</code> and{' '}
            <code>R_B</code> set <code>I_B</code>; <code>V_CC</code> and <code>R_C</code> set the
            collector operating point. Current labels follow conventional current.
          </>
        }
      >
        <SchematicSVG viewBox="0 0 780 560" label="NPN bipolar transistor circuit with labelled voltage sources, currents and animated flows">
          <defs>
            <marker id={`bjt-arrow-${id}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#9db0c9" />
            </marker>
          </defs>
          <rect x="30" y="34" width="720" height="500" rx="18" className="device-well" />
          <text x="54" y="62" className="s-kicker">NPN / FIXED BIAS</text>

          {/* rails and branch wires */}
          <Wire d="M 545 80 H 700" />
          <Wire d="M 545 80 V 119" />
          <Wire d="M 545 181 V 245" />
          <Wire d="M 545 355 V 500" />
          <Wire d="M 500 300 H 440" />
          <Wire d="M 355 300 H 160" />
          <Wire d="M 160 300 V 366" />
          <Wire d="M 160 434 V 500" />
          <Wire d="M 160 500 H 700" muted />

          <DCVoltageSource x={700} y={290} label="V_CC" value={fmtV(vcc, 1)} plus="top" labelSide="left" />
          <DCVoltageSource x={160} y={400} label="V_BB" value={fmtV(vbb, 1)} plus="top" labelSide="right" />
          <Ground x={160} y={500} label="GND" labelSide="left" />

          <Resistor x={545} y={150} label="R_C" value={fmtR(rc)} />
          <Resistor x={320} y={300} vertical={false} length={70} label="R_B" value={fmtR(rb)} />

          {/* transistor symbol */}
          <g className="bjt">
            <path d="M 500 270 V 330" className="device-line device-line--thick" />
            <path d="M 500 277 L 545 245" className="device-line" />
            <path
              d="M 500 323 L 545 355"
              className="device-line"
              markerEnd={`url(#bjt-arrow-${id})`}
            />
            <text x="484" y="322" className="s-label s-label--hot" textAnchor="end">B</text>
            <text x="536" y="235" className="s-label s-label--hot" textAnchor="end">C</text>
            <text x="536" y="374" className="s-label s-label--hot" textAnchor="end">E</text>
          </g>

          <Dot x={545} y={245} />
          <Dot x={545} y={355} />
          <Dot x={160} y={300} />
          <Dot x={700} y={80} />

          {/* flow paths */}
          <FlowDots d={mainLoop} kind="c" count={mainCount} duration={mainDuration} radius={4.6} />
          <FlowDots d={mainLoop} kind="e" count={mainCount} duration={mainDuration} reverse radius={4} />
          <FlowDots
            d={baseLoop}
            kind="c"
            count={baseCount}
            duration={baseDuration}
            radius={3.5}
            opacity={0.8}
          />
          <FlowDots
            d={baseLoop}
            kind="e"
            count={baseCount}
            duration={baseDuration}
            reverse
            radius={3}
            opacity={0.8}
          />

          {/* current + voltage annotations */}
          <text x="404" y="284" className="s-label s-label--hot">I_B →</text>
          <text x="404" y="319" className="s-value">{fmtA(result.iB)}</text>

          <text x="562" y="213" className="s-label s-label--hot">I_C ↓</text>
          <text x="562" y="228" className="s-value">{fmtA(result.iC)}</text>

          <text x="562" y="430" className="s-label s-label--hot">I_E ↓</text>
          <text x="562" y="445" className="s-value">{fmtA(result.iE)}</text>

          <path d="M 545 245 H 610 M 545 355 H 610 M 610 245 V 355" className="dimension-line" />
          <path d="M 604 245 H 616 M 604 355 H 616" className="dimension-line" />
          <text x="600" y="296" className="s-label" textAnchor="end">V_CE</text>
          <text x="600" y="312" className="s-value" textAnchor="end">{fmtV(result.vce)}</text>

          <text x="440" y="252" className="s-caption" textAnchor="end">p-type base</text>

          <text x="390" y="522" className="s-caption" textAnchor="middle">
            conventional current enters the collector and base, leaves the emitter
          </text>
        </SchematicSVG>
      </DiagramCard>

      <Panel>
        <PanelBlock title="Bias controls" action={<StateBadge state={result.state} />}>
          <Range label="V_BB" value={vbb} min={0} max={5} step={0.05} onChange={setVbb} display={(v) => fmtV(v)} />
          <Range label="V_CC" value={vcc} min={3} max={20} step={0.1} onChange={setVcc} display={(v) => fmtV(v, 1)} />
          <LogRange label="R_B" value={rb} min={10_000} max={1_000_000} onChange={setRb} display={fmtR} />
          <LogRange label="R_C" value={rc} min={100} max={20_000} onChange={setRc} display={fmtR} />
          <Range label="β (h_FE)" value={beta} min={20} max={300} step={5} onChange={setBeta} display={(v) => `${v}`} />
        </PanelBlock>

        <PanelBlock title="Live operating point">
          <div className="stat-grid stat-grid--3">
            <Stat label="I_B" value={fmtA(result.iB)} tone="hot" />
            <Stat label="I_C" value={fmtA(result.iC)} tone="hot" />
            <Stat label="I_E" value={fmtA(result.iE)} tone="hot" />
            <Stat label="V_BE" value={fmtV(result.vbe)} />
            <Stat label="V_CE" value={fmtV(result.vce)} />
            <Stat label="β forced" value={result.iB > 0 ? result.forcedBeta.toFixed(0) : '—'} hint={`limit ${beta}`} />
          </div>
        </PanelBlock>

        <PanelBlock title="Analysis">
          <Formula>
            <FormulaLine>I_B = (V_BB − V_BE) / R_B</FormulaLine>
            <FormulaLine>
              I_B = ({fmtV(vbb, 1)} − 0.70 V) / {fmtR(rb)} = {fmtA(result.iB)}
            </FormulaLine>
            <FormulaLine>I_C = β I_B (forward active)</FormulaLine>
            <FormulaLine>V_CE = V_CC − I_C R_C</FormulaLine>
            <FormulaLine result>
              I_C = {fmtA(result.iC)} · V_CE = {fmtV(result.vce)} · {result.state}
            </FormulaLine>
          </Formula>
          <div className="analysis-note">
            <span className="inline-key inline-key--hot" />
            Conventional current enters the base and collector, then leaves the emitter.
            <span className="inline-key inline-key--cool" />
            Electrons are emitted from the n⁺ emitter, diffuse across the thin p base and are swept
            into the collector — the exact reverse path.
          </div>
          <div className="analysis-note">
            {result.state === 'saturation'
              ? 'Saturation: the collector current is limited by R_C, not by β. Extra base current cannot pull V_CE below V_CE(sat).'
              : result.state === 'cutoff'
                ? 'Cut-off: V_BE is below 0.7 V, so the base-emitter junction is not conducting and only leakage remains.'
                : 'Forward active: the base-emitter junction is forward biased and the base-collector junction is reverse biased. I_C is proportional to I_B.'}
          </div>
        </PanelBlock>
      </Panel>
    </LabGrid>
  )
}

function PnpLab() {
  const [vcc, setVcc] = useState(12)
  const [vbb, setVbb] = useState(6)
  const [rb, setRb] = useState(330_000)
  const [rc, setRc] = useState(2_200)
  const [beta, setBeta] = useState(150)
  const result = pnpFixedBias({ vcc, vbb, rb, rc, beta })
  const id = useId().replace(/:/g, '')

  const mainCount = particleCount(result.iC + result.iB, 0.003, 8)
  const baseCount = particleCount(result.iB, 0.00003, 4)
  const mainDuration = 5.2 - flowStrength(result.iC, 0.004) * 2
  const baseDuration = 5.6 - flowStrength(result.iB, 0.0001) * 2.4

  const mainLoop = 'M 700 80 H 545 V 245 L 500 277 V 323 L 545 355 V 500 H 700 V 80'
  const baseLoop = 'M 500 300 H 160 V 500 H 700 V 80 H 545 V 245 L 500 300'

  return (
    <LabGrid>
      <DiagramCard
        caption={
          <>
            <strong>Figure 2b.</strong> PNP fixed-bias circuit. The emitter sits at{' '}
            <code>V_CC</code>; the base supply <code>V_BB</code> is lower, so the emitter-base
            junction is forward biased. Current labels follow conventional current.
          </>
        }
      >
        <SchematicSVG viewBox="0 0 780 560" label="PNP bipolar transistor circuit with labelled voltage sources, currents and animated flows">
          <defs>
            <marker id={`bjt-arrow-${id}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#9db0c9" />
            </marker>
          </defs>
          <rect x="30" y="34" width="720" height="500" rx="18" className="device-well" />
          <text x="54" y="62" className="s-kicker">PNP / FIXED BIAS</text>

          <Wire d="M 545 80 H 700" />
          <Wire d="M 545 80 V 245" />
          <Wire d="M 545 355 V 389" />
          <Wire d="M 545 451 V 500" />
          <Wire d="M 500 300 H 440" />
          <Wire d="M 355 300 H 160" />
          <Wire d="M 160 300 V 366" />
          <Wire d="M 160 434 V 500" />
          <Wire d="M 160 500 H 700" muted />

          <DCVoltageSource x={700} y={290} label="V_CC" value={fmtV(vcc, 1)} plus="top" labelSide="left" />
          <DCVoltageSource x={160} y={400} label="V_BB" value={fmtV(vbb, 1)} plus="top" labelSide="right" />
          <Ground x={160} y={500} label="GND" labelSide="left" />

          <Resistor x={545} y={420} label="R_C" value={fmtR(rc)} />
          <Resistor x={320} y={300} vertical={false} length={70} label="R_B" value={fmtR(rb)} />

          <g className="bjt">
            <path d="M 500 270 V 330" className="device-line device-line--thick" />
            <path
              d="M 545 245 L 500 277"
              className="device-line"
              markerEnd={`url(#bjt-arrow-${id})`}
            />
            <path
              d="M 500 323 L 545 355"
              className="device-line"
            />
            <text x="484" y="322" className="s-label s-label--hot" textAnchor="end">B</text>
            <text x="536" y="235" className="s-label s-label--hot" textAnchor="end">E</text>
            <text x="536" y="374" className="s-label s-label--hot" textAnchor="end">C</text>
          </g>

          <Dot x={545} y={245} />
          <Dot x={545} y={355} />
          <Dot x={160} y={300} />
          <Dot x={700} y={80} />

          <FlowDots d={mainLoop} kind="c" count={mainCount} duration={mainDuration} radius={4.6} />
          <FlowDots d={mainLoop} kind="e" count={mainCount} duration={mainDuration} reverse radius={4} />
          <FlowDots d={baseLoop} kind="c" count={baseCount} duration={baseDuration} radius={3.5} opacity={0.75} />
          <FlowDots d={baseLoop} kind="e" count={baseCount} duration={baseDuration} reverse radius={3} opacity={0.75} />

          <text x="404" y="284" className="s-label s-label--hot">← I_B</text>
          <text x="404" y="319" className="s-value">{fmtA(result.iB)}</text>

          <text x="562" y="204" className="s-label s-label--hot">I_E ↓</text>
          <text x="562" y="219" className="s-value">{fmtA(result.iE)}</text>

          <text x="562" y="373" className="s-label s-label--hot">I_C ↓</text>
          <text x="562" y="388" className="s-value">{fmtA(result.iC)}</text>

          <path d="M 545 245 H 610 M 545 355 H 610 M 610 245 V 355" className="dimension-line" />
          <path d="M 604 245 H 616 M 604 355 H 616" className="dimension-line" />
          <text x="600" y="296" className="s-label" textAnchor="end">V_EC</text>
          <text x="600" y="312" className="s-value" textAnchor="end">{fmtV(-result.vce)}</text>

          <text x="440" y="252" className="s-caption" textAnchor="end">n-type base</text>

          <text x="390" y="522" className="s-caption" textAnchor="middle">
            conventional current enters the emitter, leaves the collector and base
          </text>
        </SchematicSVG>
      </DiagramCard>

      <Panel>
        <PanelBlock title="Bias controls" action={<StateBadge state={result.state} />}>
          <Range label="V_CC" value={vcc} min={3} max={20} step={0.1} onChange={setVcc} display={(v) => fmtV(v, 1)} />
          <Range label="V_BB" value={vbb} min={0} max={15} step={0.1} onChange={setVbb} display={(v) => fmtV(v, 1)} />
          <LogRange label="R_B" value={rb} min={10_000} max={1_000_000} onChange={setRb} display={fmtR} />
          <LogRange label="R_C" value={rc} min={100} max={20_000} onChange={setRc} display={fmtR} />
          <Range label="β (h_FE)" value={beta} min={20} max={300} step={5} onChange={setBeta} display={(v) => `${v}`} />
        </PanelBlock>

        <PanelBlock title="Live operating point">
          <div className="stat-grid stat-grid--3">
            <Stat label="I_B" value={fmtA(result.iB)} tone="hot" />
            <Stat label="I_C" value={fmtA(result.iC)} tone="hot" />
            <Stat label="I_E" value={fmtA(result.iE)} tone="hot" />
            <Stat label="V_EB" value={fmtV(-result.vbe)} />
            <Stat label="V_EC" value={fmtV(-result.vce)} />
            <Stat label="β forced" value={result.iB > 0 ? result.forcedBeta.toFixed(0) : '—'} hint={`limit ${beta}`} />
          </div>
        </PanelBlock>

        <PanelBlock title="Analysis">
          <Formula>
            <FormulaLine>V_EB = V_CC − V_BB − I_B R_B ≈ 0.70 V</FormulaLine>
            <FormulaLine>
              I_B = (V_CC − V_BB − 0.70 V) / R_B = {fmtA(result.iB)}
            </FormulaLine>
            <FormulaLine>I_C = β I_B · I_E = I_B + I_C</FormulaLine>
            <FormulaLine result>
              I_C = {fmtA(result.iC)} · V_EC = {fmtV(-result.vce)} · {result.state}
            </FormulaLine>
          </Formula>
          <div className="analysis-note">
            <span className="inline-key inline-key--hot" />
            Conventional current enters the emitter, splits between base and collector, and leaves
            those terminals.
            <span className="inline-key inline-key--cool" />
            Holes are injected from the p⁺ emitter into the n base and collected by the p collector;
            electrons move the opposite way.
          </div>
          <div className="analysis-note">
            {result.state === 'saturation'
              ? 'Saturation: V_EC has collapsed to V_EC(sat). The collector current is now set by V_CC and R_C, not by β.'
              : result.state === 'cutoff'
                ? 'Cut-off: V_CC − V_BB is below 0.7 V, so the emitter-base junction cannot inject carriers.'
                : 'Forward active: the emitter-base junction is forward biased and the base-collector junction is reverse biased.'}
          </div>
        </PanelBlock>
      </Panel>
    </LabGrid>
  )
}
