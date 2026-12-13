import { useEffect, useState } from 'react'
import { FlowProvider } from './flow'
import { CircuitSelect, FlowControlDeck, type CircuitOption } from './components/ui'
import { Fundamentals } from './sections/Fundamentals'
import { BJTLab } from './sections/BJTLab'
import { FETLab } from './sections/FETLab'
import { DiffAmpLab } from './sections/DiffAmpLab'
import { OpAmpLab } from './sections/OpAmpLab'
import { Pinouts } from './sections/Pinouts'
import { Concepts } from './sections/Concepts'

const circuits: CircuitOption[] = [
  {
    value: 'junction',
    label: 'p-n junction',
    index: '01',
    hint: 'Barrier, depletion width, diffusion',
  },
  {
    value: 'bjt',
    label: 'Bipolar transistor',
    index: '02',
    hint: 'NPN & PNP fixed bias',
  },
  {
    value: 'fet',
    label: 'MOSFET',
    index: '03',
    hint: 'NMOS & PMOS channels',
  },
  {
    value: 'diffamp',
    label: 'Differential amplifier',
    index: '04',
    hint: 'The long-tailed pair',
  },
  {
    value: 'opamp',
    label: 'Op-amp',
    index: '05',
    hint: 'Ideal vs real · coming soon',
    // Kept in the bundle, but disabled in the selector until the lab is ready.
    disabled: true,
  },
  {
    value: 'concepts',
    label: 'Concepts & legend',
    index: '06',
    hint: 'How to read the two flows',
  },
]

const routeIds = new Set([
  ...circuits.filter((circuit) => !circuit.disabled).map((circuit) => circuit.value),
  'pinout',
])

function readRoute(): string {
  const hash = window.location.hash.replace(/^#\/?/, '')
  return routeIds.has(hash) ? hash : 'junction'
}

function useRoute() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    const initial = readRoute()
    if (window.location.hash !== `#${initial}`) {
      window.history.replaceState(null, '', `#${initial}`)
    }
    const onHash = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = (next: string) => {
    if (!routeIds.has(next)) return
    if (window.location.hash !== `#${next}`) window.location.hash = next
    setRoute(next)
    window.scrollTo({ top: 0 })
  }

  return [route, navigate] as const
}

const views: Record<string, () => JSX.Element> = {
  junction: Fundamentals,
  bjt: BJTLab,
  fet: FETLab,
  diffamp: DiffAmpLab,
  opamp: OpAmpLab,
  concepts: Concepts,
}

export default function App() {
  return (
    <FlowProvider>
      <Shell />
    </FlowProvider>
  )
}

function Shell() {
  const [route, navigate] = useRoute()
  const [lastCircuit, setLastCircuit] = useState('junction')
  const View = views[route] ?? Fundamentals

  useEffect(() => {
    if (route !== 'pinout') setLastCircuit(route)
  }, [route])

  return (
    <div className="app-shell">
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <div className="topbar-inner">
          <a
            className="brand"
            href="#junction"
            aria-label="Carrier Lab home"
            onClick={(event) => {
              event.preventDefault()
              navigate('junction')
            }}
          >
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

          <CircuitSelect
            options={circuits}
            value={route}
            onChange={navigate}
            fallbackLabel="Pinouts & packages"
          />

          <div className="topbar-tools">
            <FlowControlDeck />
          </div>
        </div>
      </header>

      <main className={`workspace ${route === 'concepts' ? 'workspace--concepts' : ''}`}>
        {route === 'pinout' ? (
          <Pinouts onBack={() => navigate(lastCircuit)} />
        ) : (
          <View />
        )}
      </main>
    </div>
  )
}
