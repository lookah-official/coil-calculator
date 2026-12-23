/**
 * Coil resistance and wire geometry calculator
 *
 * Uses resistivity, wire diameter (AWG or mm), inner diameter, wraps, leg length, coil count and spacing
 * to estimate single and parallel resistance, wire length, surface area, heat flux and wire mass.
 *
 * @author imhuso
 */

export interface CoilResistanceInput {
  /** Resistivity at 20°C (Ω·mm²/m) */
  resistivityOhmMm2PerM: number
  /** Density (g/cm³), used to estimate wire mass */
  densityGPerCm3: number
  /** Wire diameter (mm) */
  wireDiameterMm: number
  /** Coil inner diameter (mm) */
  innerDiameterMm: number
  /** Number of wraps; half wraps such as 5.5 are allowed */
  wraps: number
  /** Combined length of both legs of one coil (mm) */
  legLengthMm: number
  /** Number of coils in parallel (1 to 4) */
  coilCount: number
  /** Extra gap between wraps (mm): 0 for contact coils, above 0 for spaced coils */
  wrapSpacingMm?: number
  /** Optional reference power (W), used to estimate heat flux (mW/mm²) */
  referencePowerW?: number
}

export interface CoilResistanceSuccess {
  ok: true
  wireDiameterMm: number
  crossSectionMm2: number
  /** Total wire length of one coil (mm) */
  singleCoilWireLengthMm: number
  /** Cold resistance of one coil (Ω) */
  singleCoilResistanceOhm: number
  /** Total cold resistance in parallel (Ω) */
  totalResistanceOhm: number
  /** Wire mass of one coil (g) */
  singleCoilMassG: number
  /** Total wire mass (g) */
  totalMassG: number
  /** Heating surface of one coil, wraps only (mm²) */
  singleCoilSurfaceAreaMm2: number
  /** Total heating surface (mm²) */
  totalSurfaceAreaMm2: number
  /** Heat flux at the reference power (mW/mm²) */
  heatFluxMwPerMm2?: number
}

export interface CoilResistanceError {
  ok: false
  message: string
}

export type CoilResistanceResult = CoilResistanceSuccess | CoilResistanceError

/** Common heating wire gauges (AWG) */
export const COMMON_AWG_GAUGES: readonly number[] = [
  18,
  20,
  22,
  24,
  26,
  27,
  28,
  29,
  30,
  32,
  34,
  36,
]

/** Convert AWG to wire diameter (mm) per ASTM B258 */
export function awgToMm(awg: number): number {
  return 0.127 * 92 ** ((36 - awg) / 39)
}

/** Convert wire diameter (mm) to an approximate AWG value */
export function mmToAwg(diameterMm: number): number {
  return 36 - (39 * Math.log(diameterMm / 0.127)) / Math.log(92)
}

/** Calculate coil resistance and geometry */
export function calculateCoilResistance(input: CoilResistanceInput): CoilResistanceResult {
  const {
    resistivityOhmMm2PerM,
    densityGPerCm3,
    wireDiameterMm,
    innerDiameterMm,
    wraps,
    legLengthMm,
    coilCount,
    wrapSpacingMm = 0,
    referencePowerW,
  } = input

  if (!Number.isFinite(resistivityOhmMm2PerM) || resistivityOhmMm2PerM <= 0) {
    return { ok: false, message: 'Material resistivity must be greater than 0.' }
  }
  if (!Number.isFinite(densityGPerCm3) || densityGPerCm3 <= 0) {
    return { ok: false, message: 'Material density must be greater than 0.' }
  }
  if (!Number.isFinite(wireDiameterMm) || wireDiameterMm <= 0) {
    return { ok: false, message: 'Wire diameter must be greater than 0 mm.' }
  }
  if (!Number.isFinite(innerDiameterMm) || innerDiameterMm <= 0) {
    return { ok: false, message: 'Coil inner diameter must be greater than 0 mm.' }
  }
  if (!Number.isFinite(wraps) || wraps <= 0) {
    return { ok: false, message: 'Number of wraps must be greater than 0.' }
  }
  if (!Number.isFinite(legLengthMm) || legLengthMm < 0) {
    return { ok: false, message: 'Total leg length cannot be negative.' }
  }
  if (!Number.isInteger(coilCount) || coilCount < 1 || coilCount > 8) {
    return { ok: false, message: 'Coil count must be an integer between 1 and 8.' }
  }
  if (!Number.isFinite(wrapSpacingMm) || wrapSpacingMm < 0) {
    return { ok: false, message: 'Wrap spacing cannot be negative.' }
  }

  const radiusMm = wireDiameterMm / 2
  const crossSectionMm2 = Math.PI * radiusMm * radiusMm

  // Helix length per wrap, from mean diameter (innerDiameter + wireDiameter) and pitch (wireDiameter + wrapSpacing)
  const meanDiameterMm = innerDiameterMm + wireDiameterMm
  const pitchMm = wireDiameterMm + wrapSpacingMm
  const circumferenceMm = Math.PI * meanDiameterMm
  const singleTurnLengthMm = Math.hypot(circumferenceMm, pitchMm)

  const wrappedLengthMm = singleTurnLengthMm * wraps
  const singleCoilWireLengthMm = wrappedLengthMm + legLengthMm

  // R = ρ × L(m) / A(mm²), where L(m) = L(mm) / 1000
  const singleCoilResistanceOhm = (resistivityOhmMm2PerM * (singleCoilWireLengthMm / 1000)) / crossSectionMm2
  const totalResistanceOhm = singleCoilResistanceOhm / coilCount

  // Wire mass, including legs
  const singleCoilVolumeCm3 = (crossSectionMm2 * singleCoilWireLengthMm) / 1000
  const singleCoilMassG = singleCoilVolumeCm3 * densityGPerCm3
  const totalMassG = singleCoilMassG * coilCount

  // Heating surface: cylinder side area, π × d × wrapped length
  const singleCoilSurfaceAreaMm2 = Math.PI * wireDiameterMm * wrappedLengthMm
  const totalSurfaceAreaMm2 = singleCoilSurfaceAreaMm2 * coilCount

  const heatFluxMwPerMm2 = referencePowerW !== undefined && Number.isFinite(referencePowerW) && referencePowerW > 0
    ? (referencePowerW * 1000) / totalSurfaceAreaMm2
    : undefined

  return {
    ok: true,
    wireDiameterMm,
    crossSectionMm2,
    singleCoilWireLengthMm,
    singleCoilResistanceOhm,
    totalResistanceOhm,
    singleCoilMassG,
    totalMassG,
    singleCoilSurfaceAreaMm2,
    totalSurfaceAreaMm2,
    heatFluxMwPerMm2,
  }
}
