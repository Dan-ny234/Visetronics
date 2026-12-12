export const VT = 0.025852

export function fmtV(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—'
  if (Math.abs(value) < 0.0005) return '0 V'
  return `${value.toFixed(digits)} V`
}

export function fmtVShort(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—'
  return `${value.toFixed(digits)} V`
}

export function fmtA(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const abs = Math.abs(value)
  if (abs === 0) return '0 A'
  if (abs >= 1) return `${value.toFixed(2)} A`
  if (abs >= 1e-3) return `${(value * 1e3).toFixed(2)} mA`
  if (abs >= 1e-6) return `${(value * 1e6).toFixed(1)} µA`
  if (abs >= 1e-9) return `${(value * 1e9).toFixed(1)} nA`
  return `${(value * 1e12).toFixed(1)} pA`
}

export function fmtR(value: number): string {
  if (value >= 1000) {
    const k = value / 1000
    return `${k >= 10 ? k.toFixed(0) : k.toFixed(1)} kΩ`
  }
  return `${value.toFixed(0)} Ω`
}

export function fmtC(value: number): string {
  if (Math.abs(value) >= 1) return `${value.toFixed(2)} C`
  if (Math.abs(value) >= 1e-3) return `${(value * 1e3).toFixed(1)} mC`
  if (Math.abs(value) >= 1e-6) return `${(value * 1e6).toFixed(1)} µC`
  return `${(value * 1e9).toFixed(1)} nC`
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
