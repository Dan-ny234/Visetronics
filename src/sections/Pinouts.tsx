import type { ReactNode } from 'react'

interface PinGroup {
  label: string
  pins: [string, string][]
}

interface PinoutCard {
  id: string
  title: string
  subtitle: string
  figure: ReactNode
  groups: PinGroup[]
  note?: string
}

const to92: ReactNode = (
  <svg viewBox="0 0 220 200" className="pinout-svg" aria-hidden="true">
    <path d="M 70 34 H 150 V 104 A 40 40 0 0 1 70 104 Z" className="pkg-body" />
    <path d="M 92 144 V 174 M 110 144 V 174 M 128 144 V 174" className="pkg-lead" />
    <circle cx="110" cy="62" r="3.4" className="pkg-mark" />
    <text x="92" y="190" className="pkg-num">1</text>
    <text x="110" y="190" className="pkg-num">2</text>
    <text x="128" y="190" className="pkg-num">3</text>
    <text x="110" y="24" className="pkg-caption">flat face</text>
  </svg>
)

const to220: ReactNode = (
  <svg viewBox="0 0 220 200" className="pinout-svg" aria-hidden="true">
    <rect x="68" y="10" width="84" height="18" rx="4" className="pkg-tab" />
    <rect x="46" y="26" width="128" height="96" rx="7" className="pkg-body" />
    <path d="M 78 122 V 172 M 110 122 V 172 M 142 122 V 172" className="pkg-lead" />
    <circle cx="66" cy="42" r="3.4" className="pkg-mark" />
    <text x="78" y="190" className="pkg-num">1</text>
    <text x="110" y="190" className="pkg-num">2</text>
    <text x="142" y="190" className="pkg-num">3</text>
    <text x="110" y="152" className="pkg-caption">metal tab (usually drain / collector)</text>
  </svg>
)

const sot23: ReactNode = (
  <svg viewBox="0 0 220 200" className="pinout-svg" aria-hidden="true">
    <rect x="70" y="62" width="80" height="66" rx="9" className="pkg-body" />
    <path d="M 92 62 V 34 M 92 128 V 158 M 128 128 V 158" className="pkg-lead" />
    <circle cx="80" cy="72" r="2.8" className="pkg-mark" />
    <text x="82" y="30" className="pkg-num">3</text>
    <text x="82" y="176" className="pkg-num">1</text>
    <text x="140" y="176" className="pkg-num">2</text>
    <text x="110" y="190" className="pkg-caption">top view</text>
  </svg>
)

const dip8: ReactNode = (
  <svg viewBox="0 0 220 200" className="pinout-svg" aria-hidden="true">
    <rect x="64" y="26" width="92" height="150" rx="7" className="pkg-body" />
    <path d="M 96 26 A 14 14 0 0 0 124 26" className="pkg-notch" />
    <circle cx="110" cy="152" r="3.2" className="pkg-mark" />
    <path
      d="M 46 46 H 64 M 46 84 H 64 M 46 122 H 64 M 46 160 H 64"
      className="pkg-lead"
    />
    <path
      d="M 156 46 H 174 M 156 84 H 174 M 156 122 H 174 M 156 160 H 174"
      className="pkg-lead"
    />
    <text x="38" y="50" className="pkg-num pkg-num--edge">1</text>
    <text x="38" y="88" className="pkg-num pkg-num--edge">2</text>
    <text x="38" y="126" className="pkg-num pkg-num--edge">3</text>
    <text x="38" y="164" className="pkg-num pkg-num--edge">4</text>
    <text x="182" y="50" className="pkg-num pkg-num--edge">8</text>
    <text x="182" y="88" className="pkg-num pkg-num--edge">7</text>
    <text x="182" y="126" className="pkg-num pkg-num--edge">6</text>
    <text x="182" y="164" className="pkg-num pkg-num--edge">5</text>
  </svg>
)

const cards: PinoutCard[] = [
  {
    id: 'to92',
    title: 'TO-92',
    subtitle: '2N3904 · 2N3906',
    figure: to92,
    groups: [
      {
        label: 'Flat face towards you, leads down',
        pins: [
          ['1', 'Emitter'],
          ['2', 'Base'],
          ['3', 'Collector'],
        ],
      },
    ],
    note: 'Both the 2N3904 (NPN) and 2N3906 (PNP) use E-B-C in this package. Some clone parts swap collector and emitter — trust the datasheet, not the drawing.',
  },
  {
    id: 'to220',
    title: 'TO-220',
    subtitle: 'IRFZ44N · TIP31C',
    figure: to220,
    groups: [
      {
        label: 'IRFZ44N (NMOS)',
        pins: [
          ['1', 'Gate'],
          ['2', 'Drain'],
          ['3', 'Source'],
        ],
      },
      {
        label: 'TIP31C (NPN)',
        pins: [
          ['1', 'Base'],
          ['2', 'Collector'],
          ['3', 'Emitter'],
        ],
      },
    ],
    note: 'The tab is internally connected to pin 2 on both parts, so the heatsink is live.',
  },
  {
    id: 'sot23',
    title: 'SOT-23',
    subtitle: '2N7002 · MMBT3904',
    figure: sot23,
    groups: [
      {
        label: '2N7002 (NMOS)',
        pins: [
          ['1', 'Gate'],
          ['2', 'Source'],
          ['3', 'Drain'],
        ],
      },
      {
        label: 'MMBT3904 (NPN)',
        pins: [
          ['1', 'Base'],
          ['2', 'Emitter'],
          ['3', 'Collector'],
        ],
      },
    ],
    note: 'The 2N7002 and the MMBT3904 do not share a pinout, even though the packages look identical.',
  },
  {
    id: 'dip8-single',
    title: 'DIP-8 · single op-amp',
    subtitle: 'LM741 · TL071',
    figure: dip8,
    groups: [
      {
        label: 'Pin 1 is the top-left pin beside the notch',
        pins: [
          ['1', 'Offset null'],
          ['2', 'IN −'],
          ['3', 'IN +'],
          ['4', 'V −'],
          ['5', 'Offset null'],
          ['6', 'OUT'],
          ['7', 'V +'],
          ['8', 'NC'],
        ],
      },
    ],
    note: 'Pin 1 is identified by the notch or the dot. Numbering runs counter-clockwise seen from the top.',
  },
  {
    id: 'dip8-dual',
    title: 'DIP-8 · dual op-amp',
    subtitle: 'TL072 · LM358',
    figure: dip8,
    groups: [
      {
        label: 'Two independent amplifiers share the supplies',
        pins: [
          ['1', 'OUT 1'],
          ['2', 'IN 1 −'],
          ['3', 'IN 1 +'],
          ['4', 'V −'],
          ['5', 'IN 2 +'],
          ['6', 'IN 2 −'],
          ['7', 'OUT 2'],
          ['8', 'V +'],
        ],
      },
    ],
    note: 'Note the mirror: amplifier 2 has its non-inverting input on pin 5, above its inverting input on pin 6.',
  },
]

export function Pinouts({ onBack }: { onBack: () => void }) {
  return (
    <div className="module pinout-view">
      <div className="module-head">
        <div className="module-heading">
          <span className="module-tag">Reference</span>
          <h1 className="module-title">
            Package <em>pinouts</em>
          </h1>
          <p className="module-sub">
            The parts behind the schematics, drawn from the top with pin 1 marked. Always confirm
            against the manufacturer datasheet before wiring a real board.
          </p>
        </div>
        <button type="button" className="back-btn" onClick={onBack}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to circuit
        </button>
      </div>

      <div className="pinout-grid">
        {cards.map((card) => (
          <article className="pinout-card" key={card.id}>
            <div className="pinout-head">
              <h2>{card.title}</h2>
              <span>{card.subtitle}</span>
            </div>
            <div className="pinout-body">
              <div className="pinout-figure">{card.figure}</div>
              <div className="pinout-groups">
                {card.groups.map((group) => (
                  <div className="pinout-group" key={group.label}>
                    <p className="pinout-group-label">{group.label}</p>
                    <div className="pinout-legend">
                      {group.pins.map(([number, name]) => (
                        <div className="pinout-row" key={number}>
                          <span className="pinout-number">{number}</span>
                          <span className="pinout-name">{name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {card.note ? <p className="pinout-note">{card.note}</p> : null}
          </article>
        ))}
      </div>
    </div>
  )
}
