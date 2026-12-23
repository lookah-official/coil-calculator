/**
 * Heating wire materials and reference properties
 *
 * TCR values come from the Vapetime TCR chart, Thermometrics RTD references and Evolv community measurements.
 * Resistivity, density and specific heat are typical published values (Sandvik / Kanthal datasheets, NIST).
 * All values are for engineering reference only. Verify against the wire maker's datasheet before production or testing.
 *
 * @author imhuso
 */

export type TcSuitability = 'recommended' | 'limited' | 'not-suitable'

export interface WireMaterial {
  /** Unique ID, used in URL parameters and form controls */
  id: string
  /** Display name */
  name: string
  /** Short name */
  shortName: string
  /** Temperature coefficient of resistance, TCR (ppm/°C) */
  tcrPpm: number
  /** Temperature coefficient α (1/°C) = tcrPpm × 10^-6 */
  alphaPerC: number
  /** Suitability for resistance-based temperature control (TC) */
  tcSuitability: TcSuitability
  /** Short label for TC suitability */
  tcSuitabilityLabel: string
  /** Reference resistivity at 20°C (Ω·mm²/m) */
  resistivityOhmMm2PerM: number
  /** Density (g/cm³) */
  densityGPerCm3: number
  /** Specific heat (J/(g·°C)) */
  specificHeatJPerGC: number
  /** Notes on material behavior */
  notes: string
}

export const WIRE_MATERIALS: readonly WireMaterial[] = [
  {
    id: 'ni200',
    name: 'Ni200 (Pure Nickel)',
    shortName: 'Ni200',
    tcrPpm: 6200,
    alphaPerC: 0.0062,
    tcSuitability: 'recommended',
    tcSuitabilityLabel: 'Yes — Highest TC sensitivity',
    resistivityOhmMm2PerM: 0.096,
    densityGPerCm3: 8.89,
    specificHeatJPerGC: 0.44,
    notes: 'Standard RTD metal with strong resistance shift per °C. Soft wire that deforms easily; use spaced coils and TC mode only.',
  },
  {
    id: 'ti1',
    name: 'Titanium Grade 1 (Ti1)',
    shortName: 'Ti Gr1',
    tcrPpm: 3500,
    alphaPerC: 0.0035,
    tcSuitability: 'recommended',
    tcSuitabilityLabel: 'Yes — Good TC accuracy',
    resistivityOhmMm2PerM: 0.42,
    densityGPerCm3: 4.51,
    specificHeatJPerGC: 0.52,
    notes: 'Roughly half the TCR of Ni200 with much higher mechanical strength. Avoid overheating or dry-burning to prevent surface oxidation.',
  },
  {
    id: 'nife30',
    name: 'NiFe30 / Resistherm',
    shortName: 'NiFe30',
    tcrPpm: 3200,
    alphaPerC: 0.0032,
    tcSuitability: 'recommended',
    tcSuitabilityLabel: 'Yes — Balanced TC wire',
    resistivityOhmMm2PerM: 0.24,
    densityGPerCm3: 8.11,
    specificHeatJPerGC: 0.48,
    notes: 'Nickel-iron alloy with higher resistivity than Ni200, achieving the same resistance with fewer wraps while keeping solid TC precision.',
  },
  {
    id: 'ss430',
    name: 'Stainless Steel 430 (SS430)',
    shortName: 'SS430',
    tcrPpm: 1550,
    alphaPerC: 0.00155,
    tcSuitability: 'recommended',
    tcSuitabilityLabel: 'Yes — Better TC than SS316L',
    resistivityOhmMm2PerM: 0.6,
    densityGPerCm3: 7.74,
    specificHeatJPerGC: 0.46,
    notes: 'Ferritic stainless steel offering noticeably higher TCR and sharper temperature tracking than austenitic 316L.',
  },
  {
    id: 'ss304',
    name: 'Stainless Steel 304 (SS304)',
    shortName: 'SS304',
    tcrPpm: 1050,
    alphaPerC: 0.00105,
    tcSuitability: 'limited',
    tcSuitabilityLabel: 'Moderate TC accuracy',
    resistivityOhmMm2PerM: 0.72,
    densityGPerCm3: 7.93,
    specificHeatJPerGC: 0.5,
    notes: 'General-purpose austenitic stainless steel. Works in wattage or TC mode, though TC accuracy is sensitive to contact resistance.',
  },
  {
    id: 'ss316l',
    name: 'Stainless Steel 316L (SS316L)',
    shortName: 'SS316L',
    tcrPpm: 920,
    alphaPerC: 0.00092,
    tcSuitability: 'limited',
    tcSuitabilityLabel: 'Usable, modest TC precision',
    resistivityOhmMm2PerM: 0.74,
    densityGPerCm3: 7.99,
    specificHeatJPerGC: 0.5,
    notes: 'Versatile alloy usable in both wattage and TC modes. Low TCR means wire gauge variance and contact resistance noticeably amplify temperature error.',
  },
  {
    id: 'ss316',
    name: 'Stainless Steel 316 (SS316)',
    shortName: 'SS316',
    tcrPpm: 915,
    alphaPerC: 0.000915,
    tcSuitability: 'limited',
    tcSuitabilityLabel: 'Usable, modest TC precision',
    resistivityOhmMm2PerM: 0.74,
    densityGPerCm3: 7.99,
    specificHeatJPerGC: 0.5,
    notes: 'Electrical and thermal characteristics closely mirror SS316L; suitable for wattage mode and basic TC.',
  },
  {
    id: 'ss317l',
    name: 'Stainless Steel 317L (SS317L)',
    shortName: 'SS317L',
    tcrPpm: 880,
    alphaPerC: 0.00088,
    tcSuitability: 'limited',
    tcSuitabilityLabel: 'Usable, lower TC precision',
    resistivityOhmMm2PerM: 0.75,
    densityGPerCm3: 7.99,
    specificHeatJPerGC: 0.5,
    notes: 'Slightly lower TCR than SS316L with improved corrosion resistance. Best for wattage mode or well-calibrated TC boards.',
  },
  {
    id: 'ni80',
    name: 'Nichrome 80 (Ni80 80/20)',
    shortName: 'Ni80',
    tcrPpm: 400,
    alphaPerC: 0.0004,
    tcSuitability: 'not-suitable',
    tcSuitabilityLabel: 'No — Wattage mode only',
    resistivityOhmMm2PerM: 1.09,
    densityGPerCm3: 8.31,
    specificHeatJPerGC: 0.45,
    notes: 'Mainstream wattage wire with strong oxidation resistance and fast ramp-up. Resistance barely shifts with heat, so TC sensing is unreliable.',
  },
  {
    id: 'kanthal-a1',
    name: 'Kanthal A1 (FeCrAl)',
    shortName: 'Kanthal A1',
    tcrPpm: 2,
    alphaPerC: 0.000002,
    tcSuitability: 'not-suitable',
    tcSuitabilityLabel: 'No — Pure wattage wire',
    resistivityOhmMm2PerM: 1.45,
    densityGPerCm3: 7.1,
    specificHeatJPerGC: 0.46,
    notes: 'Ultra-low TCR keeps resistance virtually constant across operating temperatures. High heat tolerance; strictly for wattage / voltage control.',
  },
  {
    id: 'pt',
    name: 'Platinum (Pt)',
    shortName: 'Pt',
    tcrPpm: 3920,
    alphaPerC: 0.00392,
    tcSuitability: 'recommended',
    tcSuitabilityLabel: 'Yes — Reference RTD standard',
    resistivityOhmMm2PerM: 0.106,
    densityGPerCm3: 21.45,
    specificHeatJPerGC: 0.133,
    notes: 'Gold-standard RTD sensing metal offering top linearity and chemical stability, though expensive for everyday coils.',
  },
  {
    id: 'cu',
    name: 'Copper (Cu)',
    shortName: 'Cu',
    tcrPpm: 4270,
    alphaPerC: 0.00427,
    tcSuitability: 'recommended',
    tcSuitabilityLabel: 'Yes (high TCR, rarely used)',
    resistivityOhmMm2PerM: 0.0172,
    densityGPerCm3: 8.96,
    specificHeatJPerGC: 0.385,
    notes: 'High TCR but oxidizes readily and has extremely low resistivity, making it unsuitable as a direct heating element.',
  },
  {
    id: 'w',
    name: 'Tungsten (W)',
    shortName: 'W',
    tcrPpm: 4500,
    alphaPerC: 0.0045,
    tcSuitability: 'recommended',
    tcSuitabilityLabel: 'Yes — Specialty high-temp',
    resistivityOhmMm2PerM: 0.055,
    densityGPerCm3: 19.25,
    specificHeatJPerGC: 0.134,
    notes: 'Extremely high melting point and high TCR, but brittle at room temperature; reserved for specialty heating elements.',
  },
] as const

/** Find a material by ID */
export function getWireMaterialById(id: string | null | undefined): WireMaterial | undefined {
  if (!id)
    return undefined
  const normalized = id.trim().toLowerCase()
  return WIRE_MATERIALS.find(material => material.id === normalized)
}

/** Convert TCR (ppm/°C) to α (1/°C) */
export function tcrPpmToAlpha(tcrPpm: number): number {
  return tcrPpm * 1e-6
}

/** Engineering disclaimer shown in the web app */
export const ENGINEERING_DISCLAIMER = 'All values and formulas are theoretical engineering estimates based on typical published reference data (Vapetime TCR charts, Thermometrics RTD references, Sandvik/Kanthal datasheets, and Evolv community measurements). Actual alloy TCR and resistivity can vary by ±10% across manufacturers and batches. Always verify against your wire datasheet and stay within your battery and device safety ratings.'
