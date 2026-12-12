import { FlowKey } from '../components/ui'

const conceptCards = [
  {
    number: '01',
    title: 'Conventional current',
    body: (
      <>
        Defined as the flow of <strong>positive charge</strong>. Outside a source it runs from the{' '}
        <strong>+</strong> terminal, through the circuit, to the <strong>−</strong> terminal. Every{' '}
        <code>I</code> label in this lab uses this convention.
      </>
    ),
    footer: (
      <div className="concept-flow concept-flow--hot">
        <span>+ terminal</span>
        <i />
        <span>− terminal</span>
      </div>
    ),
  },
  {
    number: '02',
    title: 'Electron flow',
    body: (
      <>
        Electrons are negatively charged, so they drift in the <strong>opposite</strong> direction to
        conventional current. The magnitude of the current is exactly the same:
        <code> I = dQ/dt</code>.
      </>
    ),
    footer: (
      <div className="concept-flow concept-flow--cool">
        <span>− terminal</span>
        <i />
        <span>+ terminal</span>
      </div>
    ),
  },
  {
    number: '03',
    title: 'Holes are mobile too',
    body: (
      <>
        In a semiconductor, a missing valence electron behaves like a mobile positive carrier. Holes
        drift <strong>with</strong> conventional current, while conduction electrons drift against
        it. Both contribute to the same current.
      </>
    ),
    footer: (
      <div className="carrier-pair">
        <span className="carrier-chip carrier-chip--hole">h⁺ hole</span>
        <span className="carrier-chip carrier-chip--electron">e⁻ electron</span>
      </div>
    ),
  },
  {
    number: '04',
    title: 'Sources pump charge',
    body: (
      <>
        Inside a voltage source, conventional current runs from <strong>−</strong> to{' '}
        <strong>+</strong> as the source does work on the charge. The current is never “used up”;
        KCL holds at every node.
      </>
    ),
    footer: (
      <div className="source-rule">
        <span>inside source</span>
        <strong>− → +</strong>
        <span className="source-rule-hint">conventional</span>
      </div>
    ),
  },
]

const nomenclature = [
  ['V_CC', 'positive supply rail for BJTs'],
  ['V_DD', 'positive supply rail for MOSFETs'],
  ['V_BB', 'base bias supply'],
  ['V_GG', 'gate bias supply'],
  ['V_EE', 'negative rail of the differential pair'],
  ['I_TAIL', 'ideal current source in the diff pair'],
  ['R_B / R_C / R_D', 'base, collector and drain resistors'],
  ['V_BE / V_CE', 'terminal voltages measured at the BJT (V_EB / V_EC for PNP)'],
  ['V_GS / V_DS', 'terminal voltages measured at the MOSFET'],
  ['A_OL', 'open-loop gain of the op-amp'],
  ['GBW / SR', 'gain-bandwidth product and slew rate'],
  ['V_OS', 'input offset voltage of the op-amp'],
  ['R1 / R2', 'input and feedback resistors around the op-amp'],
]

export function Concepts() {
  return (
    <div className="module concepts-view">
      <div className="module-head">
        <div className="module-heading">
          <span className="module-tag">06 · Reference</span>
          <h1 className="module-title">
            Two flows, <em>one circuit</em>
          </h1>
          <p className="module-sub">
            Amber and indigo dots are not two different currents — they are two ways of accounting
            for the same charge transport.
          </p>
        </div>
        <FlowKey />
      </div>

      <div className="concept-grid">
        {conceptCards.map((card) => (
          <article className="concept-card" key={card.number}>
            <span className="concept-number">{card.number}</span>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
            {card.footer}
          </article>
        ))}
      </div>

      <div className="nomenclature">
        <h2>Nomenclature used in every schematic</h2>
        <div className="nomenclature-grid">
          {nomenclature.map(([symbol, meaning]) => (
            <div key={symbol}>
              <code>{symbol}</code>
              <span>{meaning}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
