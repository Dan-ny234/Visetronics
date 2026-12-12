import { useId, useState } from 'react'
import { fmtA, fmtR, fmtV } from '../lib/format'
import { flowStrength, nmosCalc, particleCount, pmosCalc } from '../lib/physics'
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

type FetType = 'nmos' | 'pmos'

export function FETLab() {
  const [type, setType] = useState<FetType>('nmos')
  return (
    <Section
      id="fet"
      index="03"
      kicker="Field-effect transistor"
      title={
        <>
          MOSFETs: <span className="gradient-text">voltage controls the channel</span>
        </>
      }
      description={
        <>
          The gate is insulated, so almost no current flows into it. Instead, the gate-to-source
          voltage shapes the channel between drain and source. Compare the n-channel and p-channel
          versions and watch how the carriers — not the gate — carry the drain current.
        </>
      }
    >
      <div className="lab-toolbar">
        <Toggle
          options={[
            { value: 'nmos', label: 'NMOS' },
            { value: 'pmos', label: 'PMOS' },
          ]}
          value={type}
          onChange={setType}
          ariaLabel="MOSFET type"
        />
        <span className="toolbar-note">
          {type === 'nmos'
            ? 'Enhancement NMOS · source at ground · I_G ≈ 0'
            : 'Enhancement PMOS · source at V_DD · I_G ≈ 0'}
        </span>
      </div>
      {type === 'nmos' ? <NmosLab /> : <PmosLab />}
    </Section>
  )
}

function NmosLab() {
  const [vgg, setVgg] = useState(4)
  const [vdd, setVdd] = useState(12)
  const [rd, setRd] = useState(2_200)
  const [k, setK] = useState(2)
  const [vt, setVt] = useState(2)
  const result = nmosCalc({ vgs: vgg, vdd, rd, k: k * 1e-3, vt })
  const id = useId().replace(/:/g, '')

  const count = particleCount(result.id, 0.004, 8)
  const duration = 5 - flowStrength(result.id, 0.005) * 2.2
  const mainLoop = 'M 700 80 H 500 V 220 L 460 220 V 300 L 500 300 V 500 H 700 V 80'

  return (
    <LabGrid>
      <DiagramCard
        caption={
          <>
            <strong>Figure 3a.</strong> Enhancement NMOS with fixed gate bias. <code>V_GG</code>{' '}
            sets <code>V_GS</code>; <code>V_DD</code> and <code>R_D</code> convert drain current
            into a drain voltage. The gate draws essentially no DC current.
          </>
        }
      >
        <SchematicSVG viewBox="0 0 780 560" label="NMOS transistor circuit with labelled voltage sources, drain current and animated flows">
          <defs>
            <marker id={`fet-arrow-${id}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#9db0c9" />
            </marker>
          </defs>
          <rect x="30" y="34" width="720" height="500" rx="18" className="device-well" />
          <text x="54" y="62" className="s-kicker">NMOS / ENHANCEMENT</text>

          <Wire d="M 500 80 H 700" />
          <Wire d="M 500 80 V 119" />
          <Wire d="M 500 181 V 220" />
          <Wire d="M 500 220 H 460" />
          <Wire d="M 460 300 H 500" />
          <Wire d="M 500 300 V 500" />
          <Wire d="M 442 260 H 180" />
          <Wire d="M 180 260 V 356" />
          <Wire d="M 180 424 V 500" />
          <Wire d="M 180 500 H 700" muted />

          <DCVoltageSource x={700} y={290} label="V_DD" value={fmtV(vdd, 1)} plus="top" labelSide="left" />
          <DCVoltageSource x={180} y={390} label="V_GG" value={fmtV(vgg, 1)} plus="top" labelSide="right" />
          <Ground x={700} y={500} label="GND" labelSide="right" />

          <Resistor x={500} y={150} label="R_D" value={fmtR(rd)} />

          {/* NMOS symbol */}
          <g className="mosfet">
            <path d="M 442 225 V 295" className="device-line device-line--thick" />
            <path d="M 460 215 V 240" className="device-line device-line--thick" />
            <path d="M 460 250 V 270" className="device-line device-line--thick" />
            <path d="M 460 280 V 305" className="device-line device-line--thick" />
            <path
              d="M 482 260 H 462"
              className="device-line"
              markerEnd={`url(#fet-arrow-${id})`}
            />
            <text x="352" y="248" className="s-label s-label--hot" textAnchor="end">G</text>
            <text x="494" y="210" className="s-label s-label--hot" textAnchor="end">D</text>
            <text x="494" y="319" className="s-label s-label--hot" textAnchor="end">S</text>
          </g>

          <Dot x={500} y={220} />
          <Dot x={500} y={300} />
          <Dot x={180} y={260} />
          <Dot x={500} y={80} />

          <FlowDots d={mainLoop} kind="c" count={count} duration={duration} radius={4.6} />
          <FlowDots d={mainLoop} kind="e" count={count} duration={duration} reverse radius={4} />

          <text x="512" y="240" className="s-label s-label--hot">I_D ↓</text>
          <text x="512" y="255" className="s-value">{fmtA(result.id)}</text>

          <path d="M 500 220 H 600 M 500 300 H 600 M 600 220 V 300" className="dimension-line" />
          <path d="M 594 220 H 606 M 594 300 H 606" className="dimension-line" />
          <text x="612" y="256" className="s-label">V_DS</text>
          <text x="612" y="272" className="s-value">{fmtV(result.vds)}</text>

          <text x="238" y="244" className="s-label">V_GS = V_GG</text>
          <text x="238" y="279" className="s-value">{fmtV(vgg)}</text>
          <path d="M 238 262 H 430" className="dimension-line" />
          <path d="M 238 256 V 268" className="dimension-line" />

          <text x="250" y="300" className="s-value s-value--cool">I_G ≈ 0</text>
          <text x="490" y="360" className="s-caption" textAnchor="end">n-channel formed under the gate</text>

          <text x="390" y="522" className="s-caption" textAnchor="middle">
            conventional I_D enters the drain and leaves the source; electrons move source → drain
          </text>
        </SchematicSVG>
      </DiagramCard>

      <Panel>
        <PanelBlock title="Bias controls" action={<StateBadge state={result.state} />}>
          <Range label="V_GG (= V_GS)" value={vgg} min={0} max={8} step={0.05} onChange={setVgg} display={(v) => fmtV(v)} />
          <Range label="V_DD" value={vdd} min={3} max={20} step={0.1} onChange={setVdd} display={(v) => fmtV(v, 1)} />
          <LogRange label="R_D" value={rd} min={100} max={50_000} onChange={setRd} display={fmtR} />
          <Range label="k_n (mA/V²)" value={k} min={0.5} max={5} step={0.1} onChange={setK} display={(v) => `${v.toFixed(1)} mA/V²`} />
          <Range label="V_t" value={vt} min={0.5} max={3} step={0.05} onChange={setVt} display={(v) => fmtV(v)} />
        </PanelBlock>

        <PanelBlock title="Live operating point">
          <div className="stat-grid stat-grid--3">
            <Stat label="I_D" value={fmtA(result.id)} tone="hot" />
            <Stat label="V_GS" value={fmtV(result.vgs)} />
            <Stat label="V_DS" value={fmtV(result.vds)} />
            <Stat label="V_OV" value={fmtV(result.vov)} hint="V_GS − V_t" />
            <Stat label="g_m" value={`${(result.gm * 1000).toFixed(2)} mS`} />
            <Stat label="V_t" value={fmtV(vt)} hint="threshold" />
          </div>
        </PanelBlock>

        <PanelBlock title="Analysis">
          <Formula>
            <FormulaLine>V_OV = V_GS − V_t = {fmtV(result.vov)}</FormulaLine>
            <FormulaLine>Saturation: I_D = ½ k_n V_OV²</FormulaLine>
            <FormulaLine>Triode: I_D = k_n [V_OV V_DS − V_DS²/2]</FormulaLine>
            <FormulaLine>V_DS = V_DD − I_D R_D</FormulaLine>
            <FormulaLine result>
              I_D = {fmtA(result.id)} · V_DS = {fmtV(result.vds)} · {result.state}
            </FormulaLine>
          </Formula>
          <div className="analysis-note">
            <span className="inline-key inline-key--hot" />
            Conventional drain current enters the drain and leaves the source.
            <span className="inline-key inline-key--cool" />
            Electrons are attracted into the channel and travel from source to drain.
          </div>
          <div className="analysis-note">
            {result.state === 'cutoff'
              ? 'Cut-off: V_GS is below the threshold voltage, so the channel is not formed.'
              : result.state === 'triode'
                ? 'Triode / ohmic region: V_DS is smaller than V_OV, so the channel is continuous and the device behaves like a voltage-controlled resistor.'
                : 'Saturation: V_DS exceeds V_OV and the channel is pinched off at the drain. I_D is set mainly by V_GS, not V_DS.'}
          </div>
        </PanelBlock>
      </Panel>
    </LabGrid>
  )
}

function PmosLab() {
  const [vgg, setVgg] = useState(8)
  const [vdd, setVdd] = useState(12)
  const [rd, setRd] = useState(2_200)
  const [k, setK] = useState(1)
  const [vt, setVt] = useState(2)
  const result = pmosCalc({ vdd, vgg, rd, k: k * 1e-3, vt })
  const id = useId().replace(/:/g, '')

  const count = particleCount(result.id, 0.004, 8)
  const duration = 5 - flowStrength(result.id, 0.005) * 2.2
  const mainLoop = 'M 700 80 H 500 V 220 L 460 220 V 300 L 500 300 V 500 H 700 V 80'
  const vsd = result.vsd ?? Math.max(0, -result.vds)

  return (
    <LabGrid>
      <DiagramCard
        caption={
          <>
            <strong>Figure 3b.</strong> Enhancement PMOS with the source tied to <code>V_DD</code>.
            A gate voltage below <code>V_DD − |V_tp|</code> turns the device on. The gate still draws
            essentially no DC current.
          </>
        }
      >
        <SchematicSVG viewBox="0 0 780 560" label="PMOS transistor circuit with labelled voltage sources, drain current and animated flows">
          <defs>
            <marker id={`fet-arrow-${id}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#9db0c9" />
            </marker>
          </defs>
          <rect x="30" y="34" width="720" height="500" rx="18" className="device-well" />
          <text x="54" y="62" className="s-kicker">PMOS / ENHANCEMENT</text>

          <Wire d="M 500 80 H 700" />
          <Wire d="M 500 80 V 220" />
          <Wire d="M 500 220 H 460" />
          <Wire d="M 460 300 H 500" />
          <Wire d="M 500 300 V 369" />
          <Wire d="M 500 431 V 500" />
          <Wire d="M 442 260 H 180" />
          <Wire d="M 180 260 V 356" />
          <Wire d="M 180 424 V 500" />
          <Wire d="M 180 500 H 700" muted />

          <DCVoltageSource x={700} y={290} label="V_DD" value={fmtV(vdd, 1)} plus="top" labelSide="left" />
          <DCVoltageSource x={180} y={390} label="V_GG" value={fmtV(vgg, 1)} plus="top" labelSide="right" />
          <Ground x={700} y={500} label="GND" labelSide="right" />

          <Resistor x={500} y={400} label="R_D" value={fmtR(rd)} />

          <g className="mosfet">
            <path d="M 442 225 V 295" className="device-line device-line--thick" />
            <path d="M 460 215 V 240" className="device-line device-line--thick" />
            <path d="M 460 250 V 270" className="device-line device-line--thick" />
            <path d="M 460 280 V 305" className="device-line device-line--thick" />
            <path
              d="M 458 260 H 478"
              className="device-line"
              markerEnd={`url(#fet-arrow-${id})`}
            />
            <text x="352" y="248" className="s-label s-label--hot" textAnchor="end">G</text>
            <text x="494" y="210" className="s-label s-label--hot" textAnchor="end">S</text>
            <text x="494" y="319" className="s-label s-label--hot" textAnchor="end">D</text>
          </g>

          <Dot x={500} y={220} />
          <Dot x={500} y={300} />
          <Dot x={180} y={260} />
          <Dot x={500} y={80} />

          <FlowDots d={mainLoop} kind="c" count={count} duration={duration} radius={4.6} />
          <FlowDots d={mainLoop} kind="e" count={count} duration={duration} reverse radius={4} />

          <text x="512" y="330" className="s-label s-label--hot">I_D ↓</text>
          <text x="512" y="345" className="s-value">{fmtA(result.id)}</text>

          <path d="M 500 220 H 600 M 500 300 H 600 M 600 220 V 300" className="dimension-line" />
          <path d="M 594 220 H 606 M 594 300 H 606" className="dimension-line" />
          <text x="612" y="256" className="s-label">V_SD</text>
          <text x="612" y="272" className="s-value">{fmtV(vsd)}</text>

          <text x="238" y="244" className="s-label">V_SG = V_DD − V_GG</text>
          <text x="238" y="279" className="s-value">{fmtV(result.vsg ?? 0)}</text>
          <path d="M 238 262 H 430" className="dimension-line" />
          <path d="M 238 256 V 268" className="dimension-line" />

          <text x="250" y="300" className="s-value s-value--cool">I_G ≈ 0</text>
          <text x="490" y="360" className="s-caption" textAnchor="end">p-channel formed under the gate</text>

          <text x="390" y="522" className="s-caption" textAnchor="middle">
            conventional I_D enters the source and leaves the drain; electrons move drain → source
          </text>
        </SchematicSVG>
      </DiagramCard>

      <Panel>
        <PanelBlock title="Bias controls" action={<StateBadge state={result.state} />}>
          <Range label="V_GG" value={vgg} min={0} max={20} step={0.05} onChange={setVgg} display={(v) => fmtV(v)} />
          <Range label="V_DD" value={vdd} min={3} max={20} step={0.1} onChange={setVdd} display={(v) => fmtV(v, 1)} />
          <LogRange label="R_D" value={rd} min={100} max={50_000} onChange={setRd} display={fmtR} />
          <Range label="k_p (mA/V²)" value={k} min={0.5} max={5} step={0.1} onChange={setK} display={(v) => `${v.toFixed(1)} mA/V²`} />
          <Range label="|V_tp|" value={vt} min={0.5} max={3} step={0.05} onChange={setVt} display={(v) => fmtV(v)} />
        </PanelBlock>

        <PanelBlock title="Live operating point">
          <div className="stat-grid stat-grid--3">
            <Stat label="I_D" value={fmtA(result.id)} tone="hot" />
            <Stat label="V_SG" value={fmtV(result.vsg ?? 0)} />
            <Stat label="V_SD" value={fmtV(vsd)} />
            <Stat label="V_OV" value={fmtV(result.vov)} hint="V_SG − |V_tp|" />
            <Stat label="g_m" value={`${(result.gm * 1000).toFixed(2)} mS`} />
            <Stat label="|V_tp|" value={fmtV(vt)} hint="threshold" />
          </div>
        </PanelBlock>

        <PanelBlock title="Analysis">
          <Formula>
            <FormulaLine>V_SG = V_DD − V_GG = {fmtV(result.vsg ?? 0)}</FormulaLine>
            <FormulaLine>V_OV = V_SG − |V_tp| = {fmtV(result.vov)}</FormulaLine>
            <FormulaLine>Saturation: I_D = ½ k_p V_OV²</FormulaLine>
            <FormulaLine>V_SD = V_DD − I_D R_D</FormulaLine>
            <FormulaLine result>
              I_D = {fmtA(result.id)} · V_SD = {fmtV(vsd)} · {result.state}
            </FormulaLine>
          </Formula>
          <div className="analysis-note">
            <span className="inline-key inline-key--hot" />
            Conventional drain current enters the source at V_DD and leaves the drain toward ground.
            <span className="inline-key inline-key--cool" />
            Electrons travel the opposite way, from drain to source.
          </div>
          <div className="analysis-note">
            {result.state === 'cutoff'
              ? 'Cut-off: V_SG is below |V_tp|, so no p-channel is formed.'
              : result.state === 'triode'
                ? 'Triode / ohmic region: V_SD is smaller than V_OV, so the channel is continuous and I_D depends strongly on V_SD.'
                : 'Saturation: V_SD exceeds V_OV and the channel is pinched off near the drain. I_D is set mainly by V_SG.'}
          </div>
        </PanelBlock>
      </Panel>
    </LabGrid>
  )
}
