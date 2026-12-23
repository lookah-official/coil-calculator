/**
 * Two-way conversion between resistance and temperature by TCR, plus R–T table data
 *
 * Linear approximation:
 * - Resistance: R(T) = R_ref × [1 + α × (T − T_ref)]
 * - Temperature: T = T_ref + (R_hot / R_ref − 1) / α
 * where α = TCR (ppm/°C) × 10^-6.
 *
 * @author imhuso
 */

import { tcrPpmToAlpha } from './materials'

/** Standard temperature points for the lookup table (°C) */
export const STANDARD_RT_TEMPS_C: readonly number[] = [
  25,
  50,
  80,
  100,
  150,
  180,
  200,
  230,
  250,
  280,
  300,
  350,
]

export interface TcrInput {
  /** TCR (ppm/°C) */
  tcrPpm: number
  /** Cold resistance R_ref (Ω) */
  coldResistanceOhm: number
  /** Reference temperature T_ref at which cold resistance was measured (°C) */
  referenceTempC: number
  /** Optional measured hot resistance R_hot (Ω), used to find temperature */
  hotResistanceOhm?: number | null
  /** Optional target temperature T_target (°C), used to find resistance */
  targetTempC?: number | null
}

export interface RtPoint {
  tempC: number
  resistanceOhm: number
  ratio: number
  deltaOhm: number
}

export interface TcrSuccess {
  ok: true
  alphaPerC: number
  /** Low TCR warning: below 600 ppm/°C, resistance is a poor guide to temperature */
  isLowTcrWarning: boolean
  /** Temperature from hot resistance, when hotResistanceOhm is given */
  fromHotResistance?: {
    ratio: number
    deltaOhm: number
    estimatedTempC: number
    deltaTempC: number
  }
  /** Resistance at the target temperature, when targetTempC is given */
  fromTargetTemp?: {
    resistanceOhm: number
    ratio: number
    deltaOhm: number
    deltaTempC: number
  }
  /** Resistance at each standard temperature */
  table: RtPoint[]
}

export interface TcrError {
  ok: false
  message: string
}

export type TcrResult = TcrSuccess | TcrError

/** Calculate linear resistance at one temperature */
export function resistanceAtTemp(
  coldResistanceOhm: number,
  referenceTempC: number,
  alphaPerC: number,
  tempC: number,
): RtPoint {
  const ratio = 1 + alphaPerC * (tempC - referenceTempC)
  const resistanceOhm = coldResistanceOhm * ratio
  return {
    tempC,
    resistanceOhm,
    ratio,
    deltaOhm: resistanceOhm - coldResistanceOhm,
  }
}

/** Convert between resistance and temperature by TCR */
export function calculateTcr(input: TcrInput): TcrResult {
  const { tcrPpm, coldResistanceOhm, referenceTempC, hotResistanceOhm, targetTempC } = input

  if (!Number.isFinite(tcrPpm) || tcrPpm <= 0) {
    return { ok: false, message: 'TCR must be a positive number (ppm/°C).' }
  }
  if (!Number.isFinite(coldResistanceOhm) || coldResistanceOhm <= 0) {
    return { ok: false, message: 'Cold resistance must be greater than 0 Ω.' }
  }
  if (!Number.isFinite(referenceTempC)) {
    return { ok: false, message: 'Reference temperature must be a valid number.' }
  }

  const alphaPerC = tcrPpmToAlpha(tcrPpm)

  let fromHotResistance: TcrSuccess['fromHotResistance']
  if (hotResistanceOhm !== null && hotResistanceOhm !== undefined) {
    if (!Number.isFinite(hotResistanceOhm) || hotResistanceOhm <= 0) {
      return { ok: false, message: 'Measured hot resistance must be greater than 0 Ω.' }
    }
    const ratio = hotResistanceOhm / coldResistanceOhm
    const deltaTempC = (ratio - 1) / alphaPerC
    fromHotResistance = {
      ratio,
      deltaOhm: hotResistanceOhm - coldResistanceOhm,
      estimatedTempC: referenceTempC + deltaTempC,
      deltaTempC,
    }
  }

  let fromTargetTemp: TcrSuccess['fromTargetTemp']
  if (targetTempC !== null && targetTempC !== undefined) {
    if (!Number.isFinite(targetTempC)) {
      return { ok: false, message: 'Target temperature must be a valid number.' }
    }
    const pt = resistanceAtTemp(coldResistanceOhm, referenceTempC, alphaPerC, targetTempC)
    if (pt.ratio <= 0) {
      return {
        ok: false,
        message: 'Target temperature is too low for the linear TCR model (predicted resistance would be non-positive).',
      }
    }
    fromTargetTemp = {
      resistanceOhm: pt.resistanceOhm,
      ratio: pt.ratio,
      deltaOhm: pt.deltaOhm,
      deltaTempC: targetTempC - referenceTempC,
    }
  }

  const table = STANDARD_RT_TEMPS_C.map(tempC =>
    resistanceAtTemp(coldResistanceOhm, referenceTempC, alphaPerC, tempC),
  )

  return {
    ok: true,
    alphaPerC,
    isLowTcrWarning: tcrPpm < 600,
    fromHotResistance,
    fromTargetTemp,
    table,
  }
}
