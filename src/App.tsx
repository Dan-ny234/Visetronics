import { FlowProvider } from './flow'
import { FlowControlDeck } from './components/ui'
import { Hero } from './sections/Hero'
import { Fundamentals } from './sections/Fundamentals'
import { BJTLab } from './sections/BJTLab'
import { FETLab } from './sections/FETLab'
import { DiffAmpLab } from './sections/DiffAmpLab'

const navLinks = [
  { href: '#junction', label: 'Junction' },
  { href: '#bjt', label: 'BJT' },
  { href: '#fet', label: 'MOSFET' },
  { href: '#diffamp', label: 'Diff amp' },
  { href: '#concepts', label: 'Concepts' },
]

export default function App() {
  return (
    <FlowProvider>
      <div className="site-shell" id="top">
        <header className="site-header">
          <div className="header-inner">
            <a className="brand" href="#top" aria-label="Carrier Lab home">
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 34 34">
                  <rect x="1" y="1" width="32" height="32" rx="10" />
                  <path className="brand-arrow brand-arrow--hot" d="M8 13h13l-3.5-3.5" />
                  <path className="brand-arrow brand-arrow--hot" d="M21 13l-3.5 3.5" />
                  <path className="brand-arrow brand-arrow--cool" d="M26 21H13l3.5 3.5" />
                  <path className="brand-arrow brand-arrow--cool" d="M13 21l3.5-3.5" />
                </svg>
              </span>
              <span className="brand-text">
                <strong>CARRIER LAB</strong>
                <span>semiconductor flow visualiser</span>
              </span>
            </a>
            <nav className="main-nav" aria-label="Lab sections">
              {navLinks.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="header-deck">
              <FlowControlDeck compact />
            </div>
          </div>
        </header>

        <main>
          <Hero />
          <Fundamentals />
          <BJTLab />
          <FETLab />
          <DiffAmpLab />
          <Concepts />
        </main>

        <footer className="site-footer">
          <div className="footer-grid">
            <div>
              <p className="eyebrow">Carrier Lab</p>
              <h2>Same circuit. Two ways to see it.</h2>
              <p>
                An interactive teaching instrument for conventional current, electron flow and the
                operating point of semiconductor devices. All models are idealised for clarity.
              </p>
            </div>
            <div className="footer-links">
              <a href="#junction">01 · p-n junction</a>
              <a href="#bjt">02 · BJT</a>
              <a href="#fet">03 · MOSFET</a>
              <a href="#diffamp">04 · differential amplifier</a>
              <a href="#concepts">05 · concepts</a>
            </div>
            <div className="footer-note">
              <p><span className="inline-key inline-key--hot" /> Conventional current</p>
              <p><span className="inline-key inline-key--cool" /> Electron flow</p>
              <p className="footer-small">
                V_T = 25.85 mV at 300 K. BJT V_BE = 0.70 V, V_CE(sat) = 0.20 V. MOSFET body effect and
                channel-length modulation are neglected.
              </p>
            </div>
          </div>
          <div className="footer-bar">
            <span>Built with React + Vite · ready for Vercel</span>
            <a href="#top">Back to top ↑</a>
          </div>
        </footer>
      </div>
    </FlowProvider>
  )
}

function Concepts() {
  return (
    <section id="concepts" className="concepts-section">
      <div className="section-heading">
        <div className="section-index">05</div>
        <div>
          <p className="eyebrow">Reference</p>
          <h2>How to read the two flows</h2>
          <p className="section-copy">
            The amber dots and the cyan dots are not two different currents. They are two ways of
            accounting for the same charge transport. These four ideas keep the picture consistent.
          </p>
        </div>
      </div>

      <div className="concept-grid">
        <article className="concept-card">
          <span className="concept-number">01</span>
          <h3>Conventional current</h3>
          <p>
            Defined as the flow of <strong>positive charge</strong>. Outside a source it runs from
            the <strong>+</strong> terminal, through the circuit, to the <strong>−</strong> terminal.
            Every <code>I</code> label in this lab uses this convention.
          </p>
          <div className="concept-flow concept-flow--hot">
            <span>+ terminal</span>
            <i />
            <span>− terminal</span>
          </div>
        </article>

        <article className="concept-card">
          <span className="concept-number">02</span>
          <h3>Electron flow</h3>
          <p>
            Electrons are negatively charged, so they drift in the <strong>opposite</strong>{' '}
            direction to conventional current. The magnitude of the current is exactly the same:
            <code> I = dQ/dt</code>.
          </p>
          <div className="concept-flow concept-flow--cool">
            <span>− terminal</span>
            <i />
            <span>+ terminal</span>
          </div>
        </article>

        <article className="concept-card">
          <span className="concept-number">03</span>
          <h3>Holes are mobile too</h3>
          <p>
            In a semiconductor, a missing valence electron behaves like a mobile positive carrier.
            Holes drift <strong>with</strong> conventional current, while conduction electrons drift
            against it. Both contribute to the same current.
          </p>
          <div className="carrier-pair">
            <span className="carrier-chip carrier-chip--hole">h⁺ hole</span>
            <span className="carrier-chip carrier-chip--electron">e⁻ electron</span>
          </div>
        </article>

        <article className="concept-card">
          <span className="concept-number">04</span>
          <h3>Sources pump charge</h3>
          <p>
            Inside a voltage source, conventional current runs from <strong>−</strong> to{' '}
            <strong>+</strong> as the source does work on the charge. The current is never “used
            up”; KCL holds at every node.
          </p>
          <div className="source-rule">
            <span>inside source</span>
            <strong>− → +</strong>
            <span className="source-rule-hint">conventional</span>
          </div>
        </article>
      </div>

      <div className="nomenclature">
        <h3>Nomenclature used in every schematic</h3>
        <div className="nomenclature-grid">
          <div><code>V_CC</code><span>positive supply rail for BJTs</span></div>
          <div><code>V_DD</code><span>positive supply rail for MOSFETs</span></div>
          <div><code>V_BB</code><span>base bias supply</span></div>
          <div><code>V_GG</code><span>gate bias supply</span></div>
          <div><code>V_EE</code><span>negative rail of the differential pair</span></div>
          <div><code>I_TAIL</code><span>ideal current source in the diff pair</span></div>
          <div><code>R_B / R_C / R_D</code><span>base, collector and drain resistors</span></div>
          <div><code>V_BE / V_CE / V_GS / V_DS</code><span>terminal voltages measured at the device</span></div>
        </div>
      </div>
    </section>
  )
}
