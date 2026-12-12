import { useFlow } from '../flow'
import { FlowDots, SchematicSVG } from '../components/schematic'
import { FlowKey } from '../components/ui'

export function Hero() {
  const { showConventional, showElectron } = useFlow()
  return (
    <section className="hero">
      <div className="hero-glow hero-glow--amber" />
      <div className="hero-glow hero-glow--cyan" />
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="eyebrow eyebrow--live">
            <span className="live-dot" />
            Interactive semiconductor lab
          </p>
          <h1>
            See the current.
            <br />
            <span className="gradient-text">See the electrons.</span>
          </h1>
          <p className="hero-sub">
            Conventional current and electron flow move in opposite directions — but they describe
            the same circuit. Explore both at once across p-n junctions, BJTs, MOSFETs and
            differential amplifiers, with every source labelled and every operating point solved live.
          </p>
          <div className="hero-actions">
            <a className="button button--primary" href="#junction">
              Start with the junction
              <span aria-hidden="true">↓</span>
            </a>
            <a className="button button--ghost" href="#bjt">
              Jump to a device
            </a>
          </div>
          <div className="hero-stats">
            <div>
              <strong>04</strong>
              <span>interactive labs</span>
            </div>
            <div>
              <strong>02</strong>
              <span>carrier flows</span>
            </div>
            <div>
              <strong>Live</strong>
              <span>KVL / KCL analysis</span>
            </div>
          </div>
          <FlowKey />
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="scope-head">
            <span>FLOW SCOPE / 01</span>
            <span className="scope-status">
              <i />
              RUNNING
            </span>
          </div>
          <SchematicSVG viewBox="0 0 560 440" label="A closed circuit showing conventional current and electron flow in opposite directions">
            <defs>
              <linearGradient id="hero-loop" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.9" />
              </linearGradient>
            </defs>
            <path
              d="M 110 110 H 450 Q 480 110 480 140 V 200 M 480 262 V 310 Q 480 340 450 340 H 110 Q 80 340 80 310 V 264 M 80 196 V 140 Q 80 110 110 110"
              className="hero-loop"
              stroke="url(#hero-loop)"
            />
            <circle cx="80" cy="230" r="20" className="source-ring" />
            <text x="80" y="226" className="s-pole" textAnchor="middle">+</text>
            <text x="80" y="244" className="s-pole" textAnchor="middle">−</text>
            <text x="42" y="226" className="s-label" textAnchor="end">V</text>
            <text x="42" y="242" className="s-value" textAnchor="end">DC</text>
            <polyline
              points="480,200 471,216 489,216 480,232 471,248 489,248 480,262"
              className="wire resistor-body"
            />
            <text x="506" y="230" className="s-label" textAnchor="start">R</text>
            <text x="506" y="246" className="s-value" textAnchor="start">LOAD</text>

            <FlowDots
              d="M 110 110 H 450 Q 480 110 480 140 V 310 Q 480 340 450 340 H 110 Q 80 340 80 310 V 140 Q 80 110 110 110"
              kind="c"
              count={9}
              duration={7}
            />
            <FlowDots
              d="M 110 110 H 450 Q 480 110 480 140 V 310 Q 480 340 450 340 H 110 Q 80 340 80 310 V 140 Q 80 110 110 110"
              kind="e"
              count={9}
              duration={7}
              reverse
              radius={3.6}
              opacity={0.9}
            />

            <rect x="170" y="164" width="220" height="136" rx="18" className="scope-card" />
            <text x="280" y="196" className="scope-kicker" textAnchor="middle">ONE CIRCUIT</text>
            <text x="280" y="226" className="scope-title" textAnchor="middle">TWO CARRIER</text>
            <text x="280" y="256" className="scope-title" textAnchor="middle">STORIES</text>
            <text x="280" y="280" className="scope-sub" textAnchor="middle">same magnitude · opposite direction</text>

            {showConventional ? (
              <text x="280" y="88" className="s-label s-label--hot" textAnchor="middle">
                conventional current →
              </text>
            ) : null}
            {showElectron ? (
              <text x="280" y="370" className="s-label s-label--cool" textAnchor="middle">
                ← electron flow
              </text>
            ) : null}
          </SchematicSVG>
          <div className="scope-foot">
            <span><i className="swatch swatch--conv" /> Conventional current</span>
            <span><i className="swatch swatch--elec" /> Electron flow</span>
          </div>
        </div>
      </div>
    </section>
  )
}
