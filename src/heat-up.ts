/**
 * Adiabatic heat-up estimate from power to wire temperature (theoretical upper limit)
 *
 * Wire mass can come from:
 * 1. A wire mass m (g) entered directly
 * 2. Wire diameter d (mm), length L (mm) and density ρ (g/cm³)
 *
 * Adiabatic formulas:
 * - Thermal mass C = m × c (J/°C)
 * - Heating rate dT/dt = P / (m × c) (°C/s)
 * - Heat needed to reach the target Q = m × c × (T1 − T0) (J)
 * - Heat-up time t = Q / P (s)
 *
 * @author imhuso
 */

export interface WireMassFromDimensionsInput {
  /** Wire diameter (mm) */
  diameterMm: number
  /** Total wire length (mm) */
  lengthMm: number
  /** Density (g/cm³) */
  densityGPerCm3: number
}

export interface HeatUpInput {
  /** Heating power (W) */
  powerW: number
  /** Wire mass (g) */
  massG: number
  /** Specific heat c (J/(g·°C)) */
  specificHeatJPerGC: number
  /** Start temperature T0 (°C) */
  startTempC: number
  /** Target temperature T1 (°C) */
  targetTempC: number
}

export interface HeatUpSuccess {
  ok: true
  /** Temperature rise ΔT (°C) */
  deltaTempC: number
  /** Thermal mass m × c (J/°C) */
  thermalMassJPerC: number
  /** Adiabatic heating rate (°C/s) */
  heatingRateCPerS: number
  /** Theoretical minimum time to reach the target (s) */
  adiabaticTimeS: number
  /** Heat needed to reach the target (J) */
  energyRequiredJ: number
  /** Heat loss needed to hold steady at the target (W), equal to input power */
  steadyStateDissipationW: number
}

export interface HeatUpError {
  ok: false
  message: string
}

export type HeatUpResult = HeatUpSuccess | HeatUpError

/** Calculate wire mass (g) from cylindrical geometry */
export function calculateWireMassG(input: WireMassFromDimensionsInput): number | null {
  const { diameterMm, lengthMm, densityGPerCm3 } = input
  if (
    !Number.isFinite(diameterMm) || diameterMm <= 0
    || !Number.isFinite(lengthMm) || lengthMm <= 0
    || !Number.isFinite(densityGPerCm3) || densityGPerCm3 <= 0
  ) {
    return null
  }
  const radiusMm = diameterMm / 2
  // Divide by 1000 to convert mm³ to cm³
  const volumeCm3 = (Math.PI * radiusMm * radiusMm * lengthMm) / 1000
  return volumeCm3 * densityGPerCm3
}

/** Estimate adiabatic heat-up */
export function calculateHeatUp(input: HeatUpInput): HeatUpResult {
  const { powerW, massG, specificHeatJPerGC, startTempC, targetTempC } = input

  if (!Number.isFinite(powerW) || powerW <= 0) {
    return { ok: false, message: 'Heating power must be greater than 0 W.' }
  }
  if (!Number.isFinite(massG) || massG <= 0) {
    return { ok: false, message: 'Wire mass must be greater than 0 g.' }
  }
  if (!Number.isFinite(specificHeatJPerGC) || specificHeatJPerGC <= 0) {
    return { ok: false, message: 'Specific heat capacity must be greater than 0 J/(g·°C).' }
  }
  if (!Number.isFinite(startTempC) || !Number.isFinite(targetTempC)) {
    return { ok: false, message: 'Start and target temperatures must be valid numbers.' }
  }
  if (targetTempC <= startTempC) {
    return { ok: false, message: 'Target temperature must be higher than the starting temperature.' }
  }

  const deltaTempC = targetTempC - startTempC
  const thermalMassJPerC = massG * specificHeatJPerGC
  const heatingRateCPerS = powerW / thermalMassJPerC
  const energyRequiredJ = thermalMassJPerC * deltaTempC
  const adiabaticTimeS = energyRequiredJ / powerW

  return {
    ok: true,
    deltaTempC,
    thermalMassJPerC,
    heatingRateCPerS,
    adiabaticTimeS,
    energyRequiredJ,
    steadyStateDissipationW: powerW,
  }
}
