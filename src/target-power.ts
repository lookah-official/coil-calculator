/**
 * Target power: find the voltage and current needed for power P at resistance R
 *
 * Optionally compares cold and hot states: given a TCR and a temperature rise,
 * it shows how resistance drift changes the voltage and current required.
 *
 * @author imhuso
 */

import { tcrPpmToAlpha } from './materials'

export interface TargetPowerInput {
  /** Target power (W) */
  targetPowerW: number
  /** Cold resistance (Ω) */
  coldResistanceOhm: number
  /** Optional TCR (ppm/°C), used for the hot-state comparison */
  tcrPpm?: number
  /** Optional reference temperature (°C), 25 by default */
  referenceTempC?: number
  /** Optional hot wire temperature (°C) */
  operatingTempC?: number
}

export interface TargetPowerHotState {
  hotResistanceOhm: number
  resistanceRatio: number
  requiredVoltageV: number
  requiredCurrentA: number
  /** Power after heating if the cold-state voltage is kept unchanged */
  powerAtFixedColdVoltageW: number
}

export interface TargetPowerSuccess {
  ok: true
  requiredVoltageV: number
  requiredCurrentA: number
  hotState?: TargetPowerHotState
}

export interface TargetPowerError {
  ok: false
  message: string
}

export type TargetPowerResult = TargetPowerSuccess | TargetPowerError

/** Calculate the voltage and current needed for a target power */
export function calculateTargetPower(input: TargetPowerInput): TargetPowerResult {
  const { targetPowerW, coldResistanceOhm, tcrPpm, referenceTempC = 25, operatingTempC } = input

  if (!Number.isFinite(targetPowerW) || targetPowerW <= 0) {
    return { ok: false, message: 'Target power must be greater than 0 W.' }
  }
  if (!Number.isFinite(coldResistanceOhm) || coldResistanceOhm <= 0) {
    return { ok: false, message: 'Working resistance must be greater than 0 Ω.' }
  }

  const requiredVoltageV = Math.sqrt(targetPowerW * coldResistanceOhm)
  const requiredCurrentA = Math.sqrt(targetPowerW / coldResistanceOhm)

  let hotState: TargetPowerHotState | undefined
  if (
    tcrPpm !== undefined
    && Number.isFinite(tcrPpm)
    && tcrPpm >= 0
    && operatingTempC !== undefined
    && Number.isFinite(operatingTempC)
    && Number.isFinite(referenceTempC)
  ) {
    const alpha = tcrPpmToAlpha(tcrPpm)
    const resistanceRatio = 1 + alpha * (operatingTempC - referenceTempC)
    if (resistanceRatio > 0) {
      const hotResistanceOhm = coldResistanceOhm * resistanceRatio
      hotState = {
        hotResistanceOhm,
        resistanceRatio,
        requiredVoltageV: Math.sqrt(targetPowerW * hotResistanceOhm),
        requiredCurrentA: Math.sqrt(targetPowerW / hotResistanceOhm),
        powerAtFixedColdVoltageW: (requiredVoltageV * requiredVoltageV) / hotResistanceOhm,
      }
    }
  }

  return {
    ok: true,
    requiredVoltageV,
    requiredCurrentA,
    hotState,
  }
}
