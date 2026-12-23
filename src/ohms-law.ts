/**
 * Ohm's law and DC power: any two of V / I / R / P give the other two
 *
 * Base units: volts, amps, ohms and watts.
 * Includes unit conversion (mV / mA / mΩ / kΩ / mW) and safety notices for common cells and coils.
 *
 * @author imhuso
 */

export type VoltageUnit = 'V' | 'mV'
export type CurrentUnit = 'A' | 'mA'
export type ResistanceUnit = 'ohm' | 'mohm' | 'kohm'
export type PowerUnit = 'W' | 'mW'

export type OhmsLawField = 'voltage' | 'current' | 'resistance' | 'power'

export interface OhmsLawWarning {
  severity: 'info' | 'warning'
  code: 'over-constrained' | 'high-voltage' | 'high-current' | 'very-high-current' | 'low-resistance' | 'high-power'
  message: string
}

export interface OhmsLawInput {
  /** Voltage (V) */
  voltageV?: number | null
  /** Current (A) */
  currentA?: number | null
  /** Resistance (Ω) */
  resistanceOhm?: number | null
  /** Power (W) */
  powerW?: number | null
}

export interface OhmsLawSuccess {
  ok: true
  voltageV: number
  currentA: number
  resistanceOhm: number
  powerW: number
  /** The two known fields used for this solution */
  solvedFrom: [OhmsLawField, OhmsLawField]
  /** The two fields calculated from them */
  computedFields: [OhmsLawField, OhmsLawField]
  warnings: OhmsLawWarning[]
}

export interface OhmsLawIncomplete {
  ok: false
  reason: 'need-two-inputs' | 'invalid-value'
  message: string
}

export type OhmsLawResult = OhmsLawSuccess | OhmsLawIncomplete

const VOLTAGE_TO_BASE: Record<VoltageUnit, number> = { V: 1, mV: 1e-3 }
const CURRENT_TO_BASE: Record<CurrentUnit, number> = { A: 1, mA: 1e-3 }
const RESISTANCE_TO_BASE: Record<ResistanceUnit, number> = { ohm: 1, mohm: 1e-3, kohm: 1e3 }
const POWER_TO_BASE: Record<PowerUnit, number> = { W: 1, mW: 1e-3 }

export function toBaseVoltage(value: number, unit: VoltageUnit): number {
  return value * VOLTAGE_TO_BASE[unit]
}

export function fromBaseVoltage(valueV: number, unit: VoltageUnit): number {
  return valueV / VOLTAGE_TO_BASE[unit]
}

export function toBaseCurrent(value: number, unit: CurrentUnit): number {
  return value * CURRENT_TO_BASE[unit]
}

export function fromBaseCurrent(valueA: number, unit: CurrentUnit): number {
  return valueA / CURRENT_TO_BASE[unit]
}

export function toBaseResistance(value: number, unit: ResistanceUnit): number {
  return value * RESISTANCE_TO_BASE[unit]
}

export function fromBaseResistance(valueOhm: number, unit: ResistanceUnit): number {
  return valueOhm / RESISTANCE_TO_BASE[unit]
}

export function toBasePower(value: number, unit: PowerUnit): number {
  return value * POWER_TO_BASE[unit]
}

export function fromBasePower(valueW: number, unit: PowerUnit): number {
  return valueW / POWER_TO_BASE[unit]
}

function isValidPositive(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

function hasInvalidNumber(value: number | null | undefined): boolean {
  return value !== null && value !== undefined && (!Number.isFinite(value) || value <= 0)
}

/**
 * Ohm's law solver
 *
 * @param input Known values in base units (V / A / Ω / W)
 * @param preferredOrder Which fields to use first when more than two are given (default V, R, I, P)
 */
export function solveOhmsLaw(
  input: OhmsLawInput,
  preferredOrder: readonly OhmsLawField[] = ['voltage', 'resistance', 'current', 'power'],
): OhmsLawResult {
  if (
    hasInvalidNumber(input.voltageV)
    || hasInvalidNumber(input.currentA)
    || hasInvalidNumber(input.resistanceOhm)
    || hasInvalidNumber(input.powerW)
  ) {
    return {
      ok: false,
      reason: 'invalid-value',
      message: 'All entered electrical values must be positive numbers greater than zero.',
    }
  }

  const providedMap: Partial<Record<OhmsLawField, number>> = {}
  if (isValidPositive(input.voltageV))
    providedMap.voltage = input.voltageV
  if (isValidPositive(input.currentA))
    providedMap.current = input.currentA
  if (isValidPositive(input.resistanceOhm))
    providedMap.resistance = input.resistanceOhm
  if (isValidPositive(input.powerW))
    providedMap.power = input.powerW

  const orderedProvided = preferredOrder.filter(field => providedMap[field] !== undefined)
  if (orderedProvided.length < 2) {
    return {
      ok: false,
      reason: 'need-two-inputs',
      message: 'Enter any 2 values to calculate the remaining 2 automatically.',
    }
  }

  const [first, second] = orderedProvided as [OhmsLawField, OhmsLawField]
  const pair = new Set<OhmsLawField>([first, second])

  let voltageV = providedMap.voltage ?? 0
  let currentA = providedMap.current ?? 0
  let resistanceOhm = providedMap.resistance ?? 0
  let powerW = providedMap.power ?? 0

  if (pair.has('voltage') && pair.has('current')) {
    resistanceOhm = voltageV / currentA
    powerW = voltageV * currentA
  }
  else if (pair.has('voltage') && pair.has('resistance')) {
    currentA = voltageV / resistanceOhm
    powerW = (voltageV * voltageV) / resistanceOhm
  }
  else if (pair.has('voltage') && pair.has('power')) {
    currentA = powerW / voltageV
    resistanceOhm = (voltageV * voltageV) / powerW
  }
  else if (pair.has('current') && pair.has('resistance')) {
    voltageV = currentA * resistanceOhm
    powerW = currentA * currentA * resistanceOhm
  }
  else if (pair.has('current') && pair.has('power')) {
    voltageV = powerW / currentA
    resistanceOhm = powerW / (currentA * currentA)
  }
  else {
    // resistance + power
    voltageV = Math.sqrt(powerW * resistanceOhm)
    currentA = Math.sqrt(powerW / resistanceOhm)
  }

  const allFields: OhmsLawField[] = ['voltage', 'current', 'resistance', 'power']
  const computedFields = allFields.filter(field => !pair.has(field)) as [OhmsLawField, OhmsLawField]

  const warnings: OhmsLawWarning[] = []

  // With more than two inputs, check that they agree within 2% rounding tolerance
  if (orderedProvided.length > 2) {
    const solvedValues: Record<OhmsLawField, number> = {
      voltage: voltageV,
      current: currentA,
      resistance: resistanceOhm,
      power: powerW,
    }
    const extraFields = orderedProvided.slice(2)
    const mismatched = extraFields.some((field) => {
      const expected = solvedValues[field]
      const actual = providedMap[field] ?? 0
      return Math.abs(actual - expected) / Math.max(expected, 1e-9) > 0.02
    })
    if (mismatched) {
      warnings.push({
        severity: 'warning',
        code: 'over-constrained',
        message: 'More than 2 values were entered and they do not match Ohm\'s Law. Results are calculated from the first two active inputs; clear extra fields for unambiguous calculation.',
      })
    }
  }

  if (voltageV > 4.2) {
    warnings.push({
      severity: 'info',
      code: 'high-voltage',
      message: 'Voltage exceeds a single Li-ion cell\'s full charge (4.2 V). Verify that you are using a regulated boost circuit or multi-cell series pack.',
    })
  }

  if (currentA > 30) {
    warnings.push({
      severity: 'warning',
      code: 'very-high-current',
      message: 'Current exceeds 30 A. Most single 18650 cells are rated 15–30 A CDR — verify your battery\'s continuous discharge rating and circuit protection.',
    })
  }
  else if (currentA > 20) {
    warnings.push({
      severity: 'info',
      code: 'high-current',
      message: 'Current exceeds 20 A. Ensure your battery cell\'s continuous discharge rating (CDR) comfortably covers this draw.',
    })
  }

  if (resistanceOhm < 0.1) {
    warnings.push({
      severity: 'warning',
      code: 'low-resistance',
      message: 'Resistance is below 0.1 Ω. Ultra-low builds amplify contact resistance error and may trigger short-circuit protection on many devices.',
    })
  }

  if (powerW > 100) {
    warnings.push({
      severity: 'info',
      code: 'high-power',
      message: 'Power exceeds 100 W. Confirm adequate airflow, wicking, and multi-cell or high-CDR power supply.',
    })
  }

  return {
    ok: true,
    voltageV,
    currentA,
    resistanceOhm,
    powerW,
    solvedFrom: [first, second],
    computedFields,
    warnings,
  }
}
