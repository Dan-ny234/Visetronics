import { useId, useState } from 'react'
import { fmtA, fmtR, fmtV } from '../lib/format'
import { diffPairCalc, flowStrength, particleCount } from '../lib/physics'
import {
  CurrentSource,
  DCVoltageSource,
  Dot,
  FlowDots,
  Ground,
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
  Workspace,
} from '../components/ui'

export function DiffAmpLab() {
  const [v1, setV1] = useState(0)
  const [v2, setV2] = useState(0)
  const [vcc, setVcc] = useState(12)
  const [vee, setVee] = useState(-12)
  const [rc, setRc] = useState(3_300)
  const [itailMa, setItailMa] = useState(2)
  const id = useId().replace(/:/g, '')

  const itail = itailMa / 1000
  const result = diffPairCalc({
    v1,
    v2,
    vcc,
    vee,
    rc,
    itail,
    beta: 150,
    alpha: 0.99,
  })

  const count1 = particleCount(result.ic1, itail / 2, 7)
  const count2 = particleCount(result.ic2, itail / 2, 7)
  const dur1 = 5.4 - flowStrength(result.ic1, itail / 2) * 1.8
  const dur2 = 5.4 - flowStrength(result.ic2, itail / 2) * 1.8
  const totalIc = Math.max(result.ic1 + result.ic2, 1e-12)

  const loop1 = 'M 730 70 H 370 V 235 L 330 267 V 293 L 370 325 V 360 H 465 V 550 H 730 V 70'
  const loop2 = 'M 730 70 H 600 V 235 L 560 267 V 293 L 600 325 V 360 H 465 V 550 H 730 V 70'

  const state = result.saturated ? 'warning' : Math.abs(result.vid) < 0.001 ? 'balanced' : 'steering'

  return (
    <Workspace
      tag="04 · Differential amplifier"
      title={
        <>
          Steering <em>one current</em>
        </>
      }
      subtitle="Two matched transistors share a fixed tail current. The difference input decides how it splits; the sum stays constant while the difference becomes the output."
      circuit="diffamp"
    >
      <DiagramCard
          caption={
            <>
              <strong>Figure 4.</strong> BJT differential pair with an ideal tail current source.{' '}
              <code>V_CC</code> and <code>V_EE</code> set the headroom; <code>V1</code> and{' '}
              <code>V2</code> are independent inputs. The tail splits according to{' '}
              <code>V1 − V2</code>, so only their difference is amplified. Base currents are
              neglected in the animation but reported in the analysis.
            </>
          }
        >
          <SchematicSVG viewBox="0 0 820 600" label="BJT differential amplifier with labelled supplies, input sources, tail current source and animated collector currents">
            <defs>
              <marker id={`diff-arrow-${id}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#1F2421" />
              </marker>
            </defs>
            <rect x="24" y="30" width="772" height="540" rx="18" className="device-well" />
            <text x="48" y="58" className="s-kicker">DIFFERENTIAL PAIR / IDEAL TAIL</text>

            {/* rails */}
            <Wire d="M 370 70 H 730" />
            <Wire d="M 370 70 V 129" />
            <Wire d="M 370 191 V 235" />
            <Wire d="M 600 70 V 129" />
            <Wire d="M 600 191 V 235" />
            <Wire d="M 730 70 V 236" />
            <Wire d="M 730 304 V 460" />
            <Wire d="M 730 460 V 471" />
            <Wire d="M 730 539 V 550" />
            <Wire d="M 465 550 H 730" muted />
            <Wire d="M 465 539 V 550" />
            <Wire d="M 730 460 H 776" muted />

            {/* input and emitter routing */}
            <Wire d="M 150 280 H 330" />
            <Wire d="M 520 280 H 560" />
            <Wire d="M 250 326 V 120 H 520 V 280" />
            <Wire d="M 370 325 V 360 H 465" />
            <Wire d="M 600 325 V 360 H 465" />
            <Wire d="M 465 360 V 471" />
            <Wire d="M 150 280 V 356" />
            <Wire d="M 150 424 V 460" />
            <Wire d="M 250 394 V 460" />
            <Wire d="M 150 460 H 730" muted />

            <DCVoltageSource x={730} y={270} label="V_CC" value={fmtV(vcc, 1)} plus="top" labelSide="left" />
            <DCVoltageSource x={730} y={505} label="V_EE" value={fmtV(vee, 1)} plus="top" labelSide="left" />
            <DCVoltageSource
              x={150}
              y={390}
              label="V1"
              value={fmtV(result.v1)}
              plus={result.v1 >= 0 ? 'top' : 'bottom'}
              labelSide="left"
            />
            <DCVoltageSource
              x={250}
              y={360}
              label="V2"
              value={fmtV(result.v2)}
              plus={result.v2 >= 0 ? 'top' : 'bottom'}
              labelSide="right"
            />
            <Ground x={776} y={474} />

            <Resistor x={370} y={160} label="R_C1" value={fmtR(rc)} labelSide="left" />
            <Resistor x={600} y={160} label="R_C2" value={fmtR(rc)} labelSide="right" />

            <CurrentSource x={465} y={505} label="I_TAIL" value={fmtA(itail)} direction="down" />

            {/* Q1 */}
            <g className="bjt">
              <path d="M 330 250 V 310" className="device-line device-line--thick" />
              <path d="M 330 267 L 370 235" className="device-line" />
              <path
                d="M 330 293 L 370 325"
                className="device-line"
                markerEnd={`url(#diff-arrow-${id})`}
              />
              <text x="318" y="240" className="s-label s-label--hot" textAnchor="end">Q1</text>
            </g>
            {/* Q2 */}
            <g className="bjt">
              <path d="M 560 250 V 310" className="device-line device-line--thick" />
              <path d="M 560 267 L 600 235" className="device-line" />
              <path
                d="M 560 293 L 600 325"
                className="device-line"
                markerEnd={`url(#diff-arrow-${id})`}
              />
              <text x="548" y="240" className="s-label s-label--hot" textAnchor="end">Q2</text>
            </g>

            <Dot x={465} y={360} />
            <Dot x={730} y={460} />
            <Dot x={730} y={70} />
            <Dot x={370} y={235} />
            <Dot x={600} y={235} />

            <FlowDots d={loop1} kind="c" count={count1} duration={dur1} radius={4.4} />
            <FlowDots d={loop1} kind="e" count={count1} duration={dur1} reverse radius={3.8} />
            <FlowDots d={loop2} kind="c" count={count2} duration={dur2} radius={4.4} />
            <FlowDots d={loop2} kind="e" count={count2} duration={dur2} reverse radius={3.8} />

            {/* currents and voltages */}
            <text x="384" y="205" className="s-label s-label--hot">I_C1 ↓</text>
            <text x="384" y="220" className="s-value">{fmtA(result.ic1)}</text>
            <Probe x={370} y={235} label="V_C1" value={fmtV(result.vc1)} />

            <text x="614" y="205" className="s-label s-label--hot">I_C2 ↓</text>
            <text x="614" y="220" className="s-value">{fmtA(result.ic2)}</text>
            <Probe x={600} y={235} label="V_C2" value={fmtV(result.vc2)} />

            <text x="485" y="388" className="s-label">V_E</text>
            <text x="485" y="404" className="s-value">{fmtV(result.ve)}</text>
            <text x="485" y="432" className="s-label">V_OD</text>
            <text x="485" y="448" className="s-value s-value--hot">{fmtV(result.vod)}</text>

            <text x="330" y="335" className="s-caption" textAnchor="end">I_E1</text>
            <text x="600" y="335" className="s-caption" textAnchor="start">I_E2</text>

            <text x="410" y="558" className="s-caption" textAnchor="middle">
              I_TAIL is constant · the difference input decides how it splits
            </text>
          </SchematicSVG>
        </DiagramCard>

        <Panel>
          <PanelBlock title="Input and supply controls" action={<StateBadge state={state} />}>
            <div className="range-grid">
              <Range label="V1" value={v1} min={-3} max={3} step={0.01} onChange={setV1} display={(v) => fmtV(v)} />
              <Range label="V2" value={v2} min={-3} max={3} step={0.01} onChange={setV2} display={(v) => fmtV(v)} />
              <Range label="V_CC" value={vcc} min={5} max={15} step={0.1} onChange={setVcc} display={(v) => fmtV(v, 1)} />
              <Range label="V_EE" value={vee} min={-15} max={-5} step={0.1} onChange={setVee} display={(v) => fmtV(v, 1)} />
              <LogRange label="R_C1 = R_C2" value={rc} min={1_000} max={20_000} onChange={setRc} display={fmtR} />
              <Range label="I_TAIL" value={itailMa} min={0.2} max={4} step={0.05} onChange={setItailMa} display={(v) => `${v.toFixed(2)} mA`} />
            </div>
          </PanelBlock>

          <PanelBlock title="Live operating point">
            <div className="stat-grid stat-grid--3">
              <Stat label="V_CM" value={fmtV(result.vcm)} />
              <Stat label="V_ID" value={fmtV(result.vid)} />
              <Stat label="V_E" value={fmtV(result.ve)} />
              <Stat label="I_C1" value={fmtA(result.ic1)} tone="hot" />
              <Stat label="I_C2" value={fmtA(result.ic2)} tone="hot" />
              <Stat label="I_TAIL" value={fmtA(itail)} />
              <Stat label="V_C1" value={fmtV(result.vc1)} />
              <Stat label="V_C2" value={fmtV(result.vc2)} />
              <Stat label="V_OD" value={fmtV(result.vod)} tone="hot" />
              <Stat label="g_m" value={`${(result.gm * 1000).toFixed(2)} mS`} hint="I_C / V_T per side" />
              <Stat label="A_vd" value={result.gain.toFixed(1)} hint="≈ −g_m R_C" />
            </div>
            <div className="steer-meter" aria-label="Tail current split between Q1 and Q2">
              <div className="steer-side">
                <span>Q1</span>
                <strong>{((result.ic1 / totalIc) * 100).toFixed(0)}%</strong>
              </div>
              <div className="steer-track">
                <div className="steer-fill" style={{ width: `${(result.ic1 / totalIc) * 100}%` }} />
              </div>
              <div className="steer-side steer-side--right">
                <span>Q2</span>
                <strong>{((result.ic2 / totalIc) * 100).toFixed(0)}%</strong>
              </div>
            </div>
          </PanelBlock>

          <details className="analysis-fold">
            <summary>Small-signal derivation</summary>
            <Formula>
              <FormulaLine>
                V_ID = V1 − V2 = {fmtV(result.vid)} · V_CM = (V1 + V2)/2 = {fmtV(result.vcm)}
              </FormulaLine>
              <FormulaLine>
                I_E1 = I_TAIL / (1 + e<sup>−V_ID/V_T</sup>) ≈ {fmtA(result.ie1)}
              </FormulaLine>
              <FormulaLine>I_E2 = I_TAIL − I_E1 ≈ {fmtA(result.ie2)}</FormulaLine>
              <FormulaLine>
                I_C1 = α I_E1 ≈ {fmtA(result.ic1)} · I_C2 = α I_E2 ≈ {fmtA(result.ic2)}
              </FormulaLine>
              <FormulaLine>V_C1 = V_CC − I_C1 R_C = {fmtV(result.vc1)}</FormulaLine>
              <FormulaLine>V_C2 = V_CC − I_C2 R_C = {fmtV(result.vc2)}</FormulaLine>
              <FormulaLine>V_OD = V_C1 − V_C2 = {fmtV(result.vod)}</FormulaLine>
              <FormulaLine result>
                g_m = {fmtA(result.gm)}/V · A_vd = {result.gain.toFixed(1)}
              </FormulaLine>
            </Formula>
            <div className="analysis-note">
              <span className="inline-key inline-key--hot" />
              Conventional current flows from <strong>V_CC</strong> through each{' '}
              <code>R_C</code>, down the collectors, out the emitters and through the tail source to{' '}
              <strong>V_EE</strong>.
              <span className="inline-key inline-key--cool" />
              Electrons climb the same path in reverse.
            </div>
            <div className="analysis-note">
              {result.saturated
                ? 'Warning: one side is running out of collector voltage headroom or the tail source is out of compliance. Reduce I_TAIL, R_C or the common-mode input.'
                : Math.abs(result.vid) < 0.001
                  ? 'Balanced: V_ID = 0, the tail current splits equally and V_OD = 0. Common-mode changes shift both outputs together.'
                  : 'Steering: a small differential input strongly changes the split because the BJT exponential is steep. The sum I_C1 + I_C2 stays close to I_TAIL.'}
            </div>
            <div className="analysis-note">
              An ideal tail current source has infinite output resistance, so the common-mode gain is
              nearly zero. The differential pair amplifies only the <em>difference</em> between V1
              and V2.
            </div>
          </details>
        </Panel>
    </Workspace>
  )
}
