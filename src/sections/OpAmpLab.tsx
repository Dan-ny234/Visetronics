import { useId, useState } from 'react'
import { fmtA, fmtR, fmtV } from '../lib/format'
import { flowStrength, opAmpInverting, particleCount } from '../lib/physics'
import {
  DCVoltageSource,
  Dot,
  FlowDots,
  Ground,
  OpAmpSymbol,
  Probe,
  Resistor,
  SchematicSVG,
  Wire,
} from '../components/schematic'
import {
  DiagramCard,
  Formula,
  FormulaLine,
  LogRange,
  Panel,
  PanelBlock,
  Range,
  Stat,
  StateBadge,
  Toggle,
  Workspace,
} from '../components/ui'

type AmpKind = 'ideal' | 'real'

function fmtHz(value: number): string {
  if (!Number.isFinite(value)) return '∞'
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)} MHz`
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)} kHz`
  return `${value.toFixed(0)} Hz`
}

function fmtMicro(value: number): string {
  if (!Number.isFinite(value)) return '—'
  if (Math.abs(value) < 1e-9) return '0 µV'
  if (Math.abs(value) < 1e-3) return `${(value * 1e6).toFixed(0)} µV`
  return fmtV(value, 3)
}

export function OpAmpLab() {
  const [kind, setKind] = useState<AmpKind>('ideal')
  const [vin, setVin] = useState(1)
  const [rin, setRin] = useState(10_000)
  const [rf, setRf] = useState(47_000)
  const [freq, setFreq] = useState(1_000)
  const [aolDb, setAolDb] = useState(100)
  const [gbwMhz, setGbwMhz] = useState(1)
  const [srVus, setSrVus] = useState(1)
  const [vosMv, setVosMv] = useState(2)
  const [headroom, setHeadroom] = useState(1.2)
  const id = useId().replace(/:/g, '')

  const ideal = kind === 'ideal'
  const vs = 12
  const result = opAmpInverting({
    vin,
    rin,
    rf,
    vs,
    a0: ideal ? Number.POSITIVE_INFINITY : 10 ** (aolDb / 20),
    gbw: ideal ? Number.POSITIVE_INFINITY : gbwMhz * 1e6,
    slew: ideal ? Number.POSITIVE_INFINITY : srVus * 1e6,
    vos: ideal ? 0 : vosMv / 1000,
    headroom: ideal ? 0 : headroom,
    fTest: freq,
  })

  const current = Math.abs(result.iR1)
  const count = particleCount(current, 1e-3, 6)
  const duration = 5.6 - flowStrength(current, 1e-3) * 2
  const state = result.clipped ? 'clipped' : result.slewLimited ? 'slew' : ideal ? 'ideal' : 'real'
  const loop = 'M 140 250 H 410 V 160 H 680 V 300'

  return (
    <Workspace
      tag="05 · Operational amplifier"
      title={
        <>
          The op-amp, <em>tamed by feedback</em>
        </>
      }
      subtitle="An inverting stage: two resistors set the closed-loop gain while the op-amp works to keep its two inputs at the same potential. Switch to Real to see finite gain, bandwidth, offset and slew."
      circuit="opamp"
      tabs={
        <Toggle
          options={[
            { value: 'ideal', label: 'Ideal' },
            { value: 'real', label: 'Real' },
          ]}
          value={kind}
          onChange={setKind}
          ariaLabel="Op-amp model"
        />
      }
    >
      <DiagramCard
        caption={
          <>
            <strong>Figure 5.</strong> Inverting amplifier with a virtual ground at the{' '}
            <code>V−</code> node. <code>R1</code> sets the input current and <code>R2</code>{' '}
            returns it to the output. Supplies are <code>±12 V</code>; the output clips at{' '}
            {fmtV(result.vSatPos, 1)}.
          </>
        }
      >
        <SchematicSVG
          viewBox="0 0 820 620"
          label="Inverting op-amp amplifier with input resistor, feedback resistor, supply rails and animated current"
        >
          <defs>
            <marker id={`opamp-arrow-${id}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#1F2421" />
            </marker>
          </defs>
          <rect x="24" y="30" width="772" height="520" rx="18" className="device-well" />
          <text x="48" y="58" className="s-kicker">INVERTING STAGE / VIRTUAL GROUND</text>

          {/* ground bus */}
          <Wire d="M 140 500 H 680" muted />
          <Wire d="M 140 250 V 296" />
          <Wire d="M 140 364 V 500" />
          <Wire d="M 470 350 H 390 V 500" />
          <Wire d="M 470 250 H 350" />
          <Wire d="M 250 250 H 140" />

          {/* feedback network */}
          <Wire d="M 410 250 V 160" />
          <Wire d="M 410 160 H 440" />
          <Wire d="M 540 160 H 680" />
          <Wire d="M 680 160 V 300" />
          <Wire d="M 620 300 H 680" />

          {/* supply stubs */}
          <Wire d="M 560 260 V 150" />
          <Wire d="M 542 150 H 578" />
          <Wire d="M 560 340 V 450" />
          <Wire d="M 542 450 H 578" />

          <DCVoltageSource
            x={140}
            y={330}
            label="V_IN"
            value={fmtV(vin)}
            plus={vin >= 0 ? 'top' : 'bottom'}
            labelSide="left"
          />

          <Resistor x={300} y={250} length={100} vertical={false} label="R1" value={fmtR(rin)} labelSide="left" />
          <Resistor x={490} y={160} length={100} vertical={false} label="R2" value={fmtR(rf)} labelSide="left" />

          <OpAmpSymbol x={470} y={300} width={150} height={200} label="A" />

          <Ground x={680} y={500} label="GND" labelSide="right" />

          <text x={560} y={140} className="s-label" textAnchor="middle">+V_S = +12 V</text>
          <text x={560} y={470} className="s-label" textAnchor="middle">−V_S = −12 V</text>

          {/* input and feedback current loops */}
          <FlowDots d={loop} kind="c" count={count} duration={duration} reverse={vin < 0} radius={4.4} />
          <FlowDots d={loop} kind="e" count={count} duration={duration} reverse={vin >= 0} radius={3.8} />

          <text x={300} y={222} className="s-label s-label--hot" textAnchor="middle">I_R1 →</text>
          <text x={300} y={236} className="s-value" textAnchor="middle">{fmtA(result.iR1)}</text>
          <text x={490} y={132} className="s-label s-label--hot" textAnchor="middle">I_R2 →</text>
          <text x={490} y={146} className="s-value" textAnchor="middle">{fmtA(result.iR1)}</text>

          <Dot x={410} y={250} />
          <text x={398} y={238} className="s-caption" textAnchor="end">V− node</text>
          <text x={398} y={276} className="s-caption s-caption--cool" textAnchor="end">
            {fmtMicro(result.vMinus)}
          </text>

          <Probe x={680} y={300} label="V_OUT" value={fmtV(result.vOut)} />

          <text x={470} y={372} className="s-caption" textAnchor="end">virtual short</text>
          <text x={300} y={430} className="s-caption" textAnchor="middle">
            input current set by V_IN / R1
          </text>
          <text x={490} y={205} className="s-caption" textAnchor="middle">
            feedback returns the same current
          </text>
          <text x={410} y={548} className="s-caption" textAnchor="middle">
            {ideal
              ? 'ideal: infinite gain, zero input current, V− = V+ exactly'
              : 'real: finite gain leaves a small V− and a gain error'}
          </text>
        </SchematicSVG>
      </DiagramCard>

      <Panel>
        <PanelBlock title={ideal ? 'Ideal amplifier controls' : 'Amplifier + device controls'} action={<StateBadge state={state} />}>
          <div className="range-grid">
            <Range label="V_IN" value={vin} min={-2} max={2} step={0.01} onChange={setVin} display={(v) => fmtV(v)} />
            <LogRange label="R1 (input)" value={rin} min={1_000} max={100_000} onChange={setRin} display={fmtR} />
            <LogRange label="R2 (feedback)" value={rf} min={1_000} max={220_000} onChange={setRf} display={fmtR} />
            <LogRange label="Frequency" value={freq} min={10} max={1_000_000} onChange={setFreq} display={fmtHz} />
            {ideal ? null : (
              <>
                <Range label="A_OL (dB)" value={aolDb} min={60} max={120} step={1} onChange={setAolDb} display={(v) => `${v.toFixed(0)} dB`} />
                <LogRange label="GBW" value={gbwMhz * 1e6} min={1e5} max={2e7} onChange={(v) => setGbwMhz(v / 1e6)} display={(v) => fmtHz(v)} />
                <LogRange label="Slew rate" value={srVus * 1e6} min={1e5} max={2e7} onChange={(v) => setSrVus(v / 1e6)} display={(v) => `${(v / 1e6).toFixed(1)} V/µs`} />
                <Range label="V_OS" value={vosMv} min={0} max={15} step={0.1} onChange={setVosMv} display={(v) => `${v.toFixed(1)} mV`} />
                <Range label="Output headroom" value={headroom} min={0.4} max={2.5} step={0.05} onChange={setHeadroom} display={(v) => fmtV(v, 2)} />
              </>
            )}
          </div>
          <p className="control-note">
            Supplies <strong>±12 V</strong> · noise gain <strong>1 + R2/R1</strong> ={' '}
            {(1 + rf / rin).toFixed(2)}
          </p>
        </PanelBlock>

        <PanelBlock title="Live operating point">
          <div className="stat-grid stat-grid--3">
            <Stat label="A_v" value={result.gainActual.toFixed(2)} tone="hot" />
            <Stat label="V_OUT" value={fmtV(result.vOut)} tone="hot" />
            <Stat label="V−" value={fmtMicro(result.vMinus)} />
            <Stat label="I_R1" value={fmtA(result.iR1)} />
            <Stat label="Error" value={fmtMicro(result.vOut - result.vOutIdeal)} />
            <Stat label="Bandwidth" value={fmtHz(result.bandwidth)} />
            <Stat label="A at f" value={result.gainAtTest.toFixed(2)} hint={fmtHz(freq)} />
            <Stat label="Full-power BW" value={fmtHz(result.fMaxSlew)} hint="slew limit" />
            <Stat label="Swing" value={`±${fmtV(result.vSatPos, 1)}`} hint="output clip" />
          </div>
        </PanelBlock>

        <details className="analysis-fold">
          <summary>Closed-loop derivation</summary>
          <Formula>
            <FormulaLine>A_v(ideal) = −R2 / R1 = {result.gainIdeal.toFixed(2)}</FormulaLine>
            <FormulaLine>
              A_v(real) = −R2 / (R1 + (R1 + R2)/A_OL) = {result.gainActual.toFixed(4)}
            </FormulaLine>
            <FormulaLine>
              V_OUT = A_v·V_IN + (1 + R2/R1)·V_OS = {fmtV(result.vOut)}
            </FormulaLine>
            <FormulaLine>
              V− = −V_OUT / A_OL = {fmtMicro(result.vMinus)} → 0 as A_OL → ∞
            </FormulaLine>
            <FormulaLine>
              f_3dB = GBW / (1 + R2/R1) = {fmtHz(result.bandwidth)}
            </FormulaLine>
            <FormulaLine>
              f_full-power = SR / (2π·|V_OUT|) = {fmtHz(result.fMaxSlew)}
            </FormulaLine>
            <FormulaLine result>
              ideal error vs real: {(result.vOut - result.vOutIdeal).toFixed(4)} V
            </FormulaLine>
          </Formula>
          <div className="analysis-note">
            Negative feedback forces the <code>V−</code> node to match <code>V+</code> (ground), so
            the input current <code>V_IN / R1</code> is forced through <code>R2</code> and the gain
            is set by the resistors, not by the op-amp. An ideal part has infinite gain, bandwidth
            and slew rate, so <code>V−</code> is exactly 0 V and the output is exactly{' '}
            {result.gainIdeal.toFixed(2)} × V_IN.
          </div>
          <div className="analysis-note">
            A real part falls short four ways: finite <strong>A_OL</strong> leaves a small{' '}
            <code>V−</code> and a gain error; finite <strong>GBW</strong> rolls the gain off above{' '}
            {fmtHz(result.bandwidth)}; <strong>V_OS</strong> shifts the output by the noise gain;
            and <strong>slew rate</strong> limits large signals above {fmtHz(result.fMaxSlew)}.
            {result.clipped ? ' The output is currently clipped against a supply rail.' : ''}
            {result.slewLimited ? ' The selected frequency is beyond the slew limit.' : ''}
          </div>
          <div className="analysis-note">
            <span className="inline-key inline-key--hot" /> Conventional current runs from{' '}
            <code>V_IN</code> through <code>R1</code>, through <code>R2</code> and into the output;
            the op-amp supplies that current from its rails.{' '}
            <span className="inline-key inline-key--cool" /> Electrons trace the same loop
            backwards.
          </div>
        </details>
      </Panel>
    </Workspace>
  )
}
