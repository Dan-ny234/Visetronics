import { clamp, VT } from './format'

export type OperatingState = 'cutoff' | 'active' | 'saturation' | 'forward' | 'reverse' | 'triode'

export interface PnJunctionResult {
  current: number
  depletion: number
  barrier: number
  state: 'forward' | 'reverse' | 'equilibrium'
  conductivity: number
}

/** Shockley diode with a light-emitting-diode-like ideality factor. */
export function pnJunction(vBias: number): PnJunctionResult {
  const Is = 1e-9
  const n = 1.82
  const exponent = clamp(vBias / (n * VT), -40, 36)
  const current = Is * (Math.exp(exponent) - 1)
  const builtIn = 0.72
  // Normalised depletion width, 1.00x at equilibrium. W ∝ sqrt(V_bi − V).
  // Once forward bias reaches the built-in potential the barrier is gone.
  const depletion = clamp(Math.sqrt(Math.max(0, builtIn - vBias) / builtIn), 0.08, 3)
  const state = vBias > 0.012 ? 'forward' : vBias < -0.012 ? 'reverse' : 'equilibrium'
  return {
    current,
    depletion,
    barrier: builtIn,
    state,
    conductivity: clamp(Math.abs(current) / 0.012, 0, 1),
  }
}

export type BjtState = 'cutoff' | 'active' | 'saturation'

export interface BjtResult {
  iB: number
  iC: number
  iE: number
  vbe: number
  vce: number
  vbc: number
  state: BjtState
  forcedBeta: number
}

export function npnFixedBias(p: {
  vbb: number
  vcc: number
  rb: number
  rc: number
  beta: number
}): BjtResult {
  const vbeOn = 0.7
  const vceSat = 0.2
  if (p.vbb <= vbeOn || p.vcc <= 0) {
    return {
      iB: 0,
      iC: 0,
      iE: 0,
      vbe: Math.min(p.vbb, vbeOn),
      vce: Math.max(0, p.vcc),
      vbc: Math.min(p.vbb, vbeOn) - Math.max(0, p.vcc),
      state: 'cutoff',
      forcedBeta: 0,
    }
  }
  const iB = (p.vbb - vbeOn) / p.rb
  let iC = p.beta * iB
  let vce = p.vcc - iC * p.rc
  let state: BjtState = 'active'
  if (vce <= vceSat) {
    state = 'saturation'
    vce = clamp(p.vcc, 0, vceSat)
    iC = Math.max(0, (p.vcc - vce) / p.rc)
  }
  const iE = iB + iC
  return {
    iB,
    iC,
    iE,
    vbe: vbeOn,
    vce,
    vbc: vbeOn - vce,
    state,
    forcedBeta: iB > 0 ? iC / iB : 0,
  }
}

export function pnpFixedBias(p: {
  vcc: number
  vbb: number
  rb: number
  rc: number
  beta: number
}): BjtResult {
  const vebOn = 0.7
  const vecSat = 0.2
  if (p.vcc - p.vbb <= vebOn || p.vcc <= 0) {
    return {
      iB: 0,
      iC: 0,
      iE: 0,
      vbe: -Math.min(Math.max(p.vcc - p.vbb, 0), vebOn),
      vce: -Math.max(0, p.vcc),
      vbc: -Math.min(Math.max(p.vcc - p.vbb, 0), vebOn) + Math.max(0, p.vcc),
      state: 'cutoff',
      forcedBeta: 0,
    }
  }
  const iB = (p.vcc - p.vbb - vebOn) / p.rb
  let iC = p.beta * iB
  let vec = p.vcc - iC * p.rc
  let state: BjtState = 'active'
  if (vec <= vecSat) {
    state = 'saturation'
    vec = clamp(p.vcc, 0, vecSat)
    iC = Math.max(0, (p.vcc - vec) / p.rc)
  }
  const iE = iB + iC
  return {
    iB,
    iC,
    iE,
    vbe: -vebOn,
    vce: -vec,
    vbc: vec - vebOn,
    state,
    forcedBeta: iB > 0 ? iC / iB : 0,
  }
}

export interface FetResult {
  id: number
  vds: number
  vov: number
  vgs: number
  gm: number
  state: 'cutoff' | 'triode' | 'saturation'
  vsd?: number
  vsg?: number
}

export function nmosCalc(p: {
  vgs: number
  vdd: number
  rd: number
  k: number
  vt: number
}): FetResult {
  const vov = p.vgs - p.vt
  if (vov <= 0 || p.vdd <= 0) {
    return { id: 0, vds: Math.max(0, p.vdd), vov: Math.max(0, vov), vgs: p.vgs, gm: 0, state: 'cutoff' }
  }
  const idSat = 0.5 * p.k * vov * vov
  const vdsSat = vov
  const vdsIfSat = p.vdd - idSat * p.rd
  if (vdsIfSat >= vdsSat) {
    return {
      id: idSat,
      vds: vdsIfSat,
      vov,
      vgs: p.vgs,
      gm: p.k * vov,
      state: 'saturation',
    }
  }
  // Triode: solve VDD = ID(VDS) * RD + VDS by bisection.
  let lo = 0
  let hi = vdsSat
  for (let i = 0; i < 70; i += 1) {
    const mid = (lo + hi) / 2
    const id = p.k * (vov * mid - (mid * mid) / 2)
    const f = p.vdd - id * p.rd - mid
    if (f > 0) lo = mid
    else hi = mid
  }
  const vds = (lo + hi) / 2
  const id = p.k * (vov * vds - (vds * vds) / 2)
  return { id, vds, vov, vgs: p.vgs, gm: p.k * vds, state: 'triode' }
}

export function pmosCalc(p: {
  vdd: number
  vgg: number
  rd: number
  k: number
  vt: number
}): FetResult {
  const vsg = p.vdd - p.vgg
  const vov = vsg - p.vt
  if (vov <= 0 || p.vdd <= 0) {
    return {
      id: 0,
      vds: -Math.max(0, p.vdd),
      vsd: Math.max(0, p.vdd),
      vsg,
      vov: Math.max(0, vov),
      vgs: p.vgg - p.vdd,
      gm: 0,
      state: 'cutoff',
    }
  }
  const idSat = 0.5 * p.k * vov * vov
  const vsdIfSat = p.vdd - idSat * p.rd
  if (vsdIfSat >= vov) {
    return {
      id: idSat,
      vds: -(vsdIfSat),
      vsd: vsdIfSat,
      vsg,
      vov,
      vgs: p.vgg - p.vdd,
      gm: p.k * vov,
      state: 'saturation',
    }
  }
  let lo = 0
  let hi = vov
  for (let i = 0; i < 70; i += 1) {
    const mid = (lo + hi) / 2
    const id = p.k * (vov * mid - (mid * mid) / 2)
    const f = p.vdd - id * p.rd - mid
    if (f > 0) lo = mid
    else hi = mid
  }
  const vsd = (lo + hi) / 2
  const id = p.k * (vov * vsd - (vsd * vsd) / 2)
  return {
    id,
    vds: -vsd,
    vsd,
    vsg,
    vov,
    vgs: p.vgg - p.vdd,
    gm: p.k * vsd,
    state: 'triode',
  }
}

export interface DiffPairResult {
  v1: number
  v2: number
  vcm: number
  vid: number
  ie1: number
  ie2: number
  ic1: number
  ic2: number
  ib1: number
  ib2: number
  vc1: number
  vc2: number
  ve: number
  vod: number
  vbe1: number
  vbe2: number
  gm: number
  gain: number
  tailHeadroom: number
  saturated: boolean
}

export function diffPairCalc(p: {
  v1: number
  v2: number
  vcc: number
  vee: number
  rc: number
  itail: number
  beta: number
  alpha: number
}): DiffPairResult {
  // The two base voltages are the independent input; common mode and
  // differential mode are only convenient combinations of them.
  const v1 = p.v1
  const v2 = p.v2
  const vcm = (v1 + v2) / 2
  const vid = v1 - v2
  const x = clamp(vid / VT, -40, 40)
  const fraction = 1 / (1 + Math.exp(-x))
  const ie1 = p.itail * fraction
  const ie2 = p.itail - ie1
  const ic1 = p.alpha * ie1
  const ic2 = p.alpha * ie2
  const ib1 = ic1 / p.beta
  const ib2 = ic2 / p.beta
  // Collectors cannot be driven outside the supply rails. The warning below
  // still reports when the pair has lost headroom.
  const vc1 = clamp(p.vcc - ic1 * p.rc, p.vee, p.vcc)
  const vc2 = clamp(p.vcc - ic2 * p.rc, p.vee, p.vcc)
  const vbe1 = 0.7 + vid / 2
  const vbe2 = 0.7 - vid / 2
  const ve = vcm - 0.7
  const vod = vc1 - vc2
  const gm = (p.alpha * p.itail) / (2 * VT)
  const gain = -gm * p.rc
  const tailHeadroom = ve - p.vee
  const saturated = vc1 < v1 - 0.3 || vc2 < v2 - 0.3 || tailHeadroom < 0.3
  return {
    v1,
    v2,
    vcm,
    vid,
    ie1,
    ie2,
    ic1,
    ic2,
    ib1,
    ib2,
    vc1,
    vc2,
    ve,
    vod,
    vbe1,
    vbe2,
    gm,
    gain,
    tailHeadroom,
    saturated,
  }
}

/* --------------------------------------------------------------- op-amp */

export interface OpAmpResult {
  gainIdeal: number
  gainActual: number
  gainAtTest: number
  openLoopGain: number
  vOut: number
  vOutIdeal: number
  vOutRaw: number
  vMinus: number
  vMinusIdeal: number
  iR1: number
  bandwidth: number
  fMaxSlew: number
  slewLimited: boolean
  clipped: boolean
  vSatPos: number
  vSatNeg: number
}

/**
 * Inverting amplifier around a real op-amp.
 *
 * The ideal device is the limit A_OL → ∞, GBW → ∞, SR → ∞, V_OS → 0 and zero
 * output headroom. Everything that separates a real part from that limit is a
 * parameter, so the same expression covers both cases.
 */
export function opAmpInverting(p: {
  vin: number
  rin: number
  rf: number
  vs: number
  a0: number
  gbw: number
  slew: number
  vos: number
  headroom: number
  fTest: number
}): OpAmpResult {
  const gainIdeal = -p.rf / p.rin
  const noiseGain = 1 + p.rf / p.rin
  const vSatPos = Math.max(0, p.vs - Math.max(0, p.headroom))
  const vSatNeg = -vSatPos

  // Single dominant pole: A(f) = A_OL / sqrt(1 + (f / f_p)²) with f_p = GBW / A_OL.
  const openLoopAt = (f: number): number => {
    if (!Number.isFinite(p.a0) || p.a0 <= 0) return Infinity
    if (!Number.isFinite(p.gbw) || p.gbw <= 0 || f <= 0) return p.a0
    const pole = Math.max(p.gbw / p.a0, 1e-3)
    return p.a0 / Math.sqrt(1 + (f / pole) ** 2)
  }

  // Nodal solution of the inverting stage with finite open-loop gain.
  const closedLoopGain = (a: number): number =>
    Number.isFinite(a) ? -p.rf / (p.rin + (p.rin + p.rf) / a) : gainIdeal

  const openLoopGain = openLoopAt(0)
  const gainActual = closedLoopGain(openLoopGain)
  const gainAtTest = closedLoopGain(openLoopAt(p.fTest))

  // Input offset voltage appears at the output with the noise gain.
  const vOutRaw = gainActual * p.vin + noiseGain * p.vos
  const clipped = vOutRaw > vSatPos || vOutRaw < vSatNeg
  const vOut = clamp(vOutRaw, vSatNeg, vSatPos)
  const vOutIdeal = clamp(gainIdeal * p.vin, vSatNeg, vSatPos)

  // Virtual ground is only exact when the open-loop gain is infinite.
  const vMinusIdeal = 0
  const vMinus = Number.isFinite(openLoopGain) && openLoopGain > 0 ? -vOut / openLoopGain : 0
  const iR1 = (p.vin - vMinus) / p.rin

  const bandwidth =
    Number.isFinite(p.gbw) && p.gbw > 0 ? p.gbw / noiseGain : Number.POSITIVE_INFINITY

  const amplitude = Math.abs(vOut)
  const fMaxSlew =
    Number.isFinite(p.slew) && p.slew > 0 && amplitude > 1e-9
      ? p.slew / (2 * Math.PI * amplitude)
      : Number.POSITIVE_INFINITY
  const slewLimited = p.fTest > fMaxSlew

  return {
    gainIdeal,
    gainActual,
    gainAtTest,
    openLoopGain,
    vOut,
    vOutIdeal,
    vOutRaw,
    vMinus,
    vMinusIdeal,
    iR1,
    bandwidth,
    fMaxSlew,
    slewLimited,
    clipped,
    vSatPos,
    vSatNeg,
  }
}

export function flowStrength(value: number, reference: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  return clamp(Math.sqrt(value / Math.max(reference, 1e-12)), 0.04, 1)
}

export function particleCount(value: number, reference: number, max = 8): number {
  if (value <= 0) return 0
  const ratio = clamp(Math.sqrt(value / Math.max(reference, 1e-12)), 0, 1)
  return Math.max(1, Math.round(1 + ratio * (max - 1)))
}
