import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type FlowMode = 'both' | 'conventional' | 'electron'

interface FlowContextValue {
  mode: FlowMode
  speed: number
  paused: boolean
  setMode: (mode: FlowMode) => void
  setSpeed: (speed: number) => void
  setPaused: (paused: boolean) => void
  togglePaused: () => void
  showConventional: boolean
  showElectron: boolean
}

const FlowContext = createContext<FlowContextValue | null>(null)

export function FlowProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<FlowMode>('conventional')
  const [speed, setSpeed] = useState(1)
  // The lab opens frozen: nothing moves until the visitor presses Run.
  const [paused, setPaused] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches) setPaused(true)
  }, [])

  const value = useMemo<FlowContextValue>(
    () => ({
      mode,
      speed,
      paused,
      setMode,
      setSpeed,
      setPaused,
      togglePaused: () => setPaused((p) => !p),
      showConventional: mode !== 'electron',
      showElectron: mode !== 'conventional',
    }),
    [mode, speed, paused],
  )

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>
}

export function useFlow(): FlowContextValue {
  const ctx = useContext(FlowContext)
  if (!ctx) throw new Error('useFlow must be used inside FlowProvider')
  return ctx
}
