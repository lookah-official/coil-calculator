import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  awgToMm,
  calculateCoilResistance,
  calculateHeatUp,
  calculateTargetPower,
  calculateTcr,
  getWireMaterialById,
  solveOhmsLaw,
  WIRE_MATERIALS,
} from '../dist/coil-calc.mjs'

describe('LOOKAH coil-calculator core', () => {
  it('contains all 13 reference heating wire alloys', () => {
    assert.equal(WIRE_MATERIALS.length, 13)
    assert.equal(getWireMaterialById('ni200')?.tcrPpm, 6200)
    assert.equal(getWireMaterialById('kanthal-a1')?.tcrPpm, 2)
  })

  it('solves Ohm\'s Law for 4.2 V @ 0.2 Ω', () => {
    const res = solveOhmsLaw({ voltageV: 4.2, resistanceOhm: 0.2 })
    assert.equal(res.ok, true)
    assert.ok(Math.abs(res.currentA - 21) < 1e-6)
    assert.ok(Math.abs(res.powerW - 88.2) < 1e-6)
  })

  it('calculates target power drive output for 15 W @ 0.2 Ω', () => {
    const res = calculateTargetPower({ targetPowerW: 15, coldResistanceOhm: 0.2 })
    assert.equal(res.ok, true)
    assert.ok(Math.abs(res.requiredVoltageV - Math.sqrt(3)) < 1e-6)
    assert.ok(Math.abs(res.requiredCurrentA - Math.sqrt(75)) < 1e-6)
  })

  it('converts TCR resistance and temperature for Ni200', () => {
    const res = calculateTcr({
      tcrPpm: 6200,
      coldResistanceOhm: 0.15,
      referenceTempC: 25,
      hotResistanceOhm: 0.18,
      targetTempC: 230,
    })
    assert.equal(res.ok, true)
    assert.ok(Math.abs(res.fromTargetTemp.resistanceOhm - 0.34065) < 1e-6)
  })

  it('estimates adiabatic heat-up for 15 W into 0.08 g (c = 0.46)', () => {
    const res = calculateHeatUp({
      powerW: 15,
      massG: 0.08,
      specificHeatJPerGC: 0.46,
      startTempC: 25,
      targetTempC: 230,
    })
    assert.equal(res.ok, true)
    assert.ok(Math.abs(res.energyRequiredJ - 7.544) < 1e-6)
  })

  it('computes single and dual parallel coil resistance', () => {
    const kanthal = getWireMaterialById('kanthal-a1')
    const single = calculateCoilResistance({
      resistivityOhmMm2PerM: kanthal.resistivityOhmMm2PerM,
      densityGPerCm3: kanthal.densityGPerCm3,
      wireDiameterMm: awgToMm(26),
      innerDiameterMm: 2.5,
      wraps: 6,
      legLengthMm: 10,
      coilCount: 1,
    })
    const dual = calculateCoilResistance({
      resistivityOhmMm2PerM: kanthal.resistivityOhmMm2PerM,
      densityGPerCm3: kanthal.densityGPerCm3,
      wireDiameterMm: awgToMm(26),
      innerDiameterMm: 2.5,
      wraps: 6,
      legLengthMm: 10,
      coilCount: 2,
    })
    assert.equal(single.ok, true)
    assert.equal(dual.ok, true)
    assert.ok(Math.abs(dual.totalResistanceOhm - single.singleCoilResistanceOhm / 2) < 1e-9)
  })
})
