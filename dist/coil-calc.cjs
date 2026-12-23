var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toCommonJS = (from) => {
  var entry = (__moduleCache ??= new WeakMap).get(from), desc;
  if (entry)
    return entry;
  entry = __defProp({}, "__esModule", { value: true });
  if (from && typeof from === "object" || typeof from === "function") {
    for (var key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(entry, key))
        __defProp(entry, key, {
          get: __accessProp.bind(from, key),
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
        });
  }
  __moduleCache.set(from, entry);
  return entry;
};
var __moduleCache;
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};

// src/index.ts
var exports_src = {};
__export(exports_src, {
  COMMON_AWG_GAUGES: () => COMMON_AWG_GAUGES,
  ENGINEERING_DISCLAIMER: () => ENGINEERING_DISCLAIMER,
  STANDARD_RT_TEMPS_C: () => STANDARD_RT_TEMPS_C,
  WIRE_MATERIALS: () => WIRE_MATERIALS,
  awgToMm: () => awgToMm,
  calculateCoilResistance: () => calculateCoilResistance,
  calculateHeatUp: () => calculateHeatUp,
  calculateTargetPower: () => calculateTargetPower,
  calculateTcr: () => calculateTcr,
  calculateWireMassG: () => calculateWireMassG,
  celsiusToFahrenheit: () => celsiusToFahrenheit,
  fahrenheitToCelsius: () => fahrenheitToCelsius,
  formatMetric: () => formatMetric,
  fromBaseCurrent: () => fromBaseCurrent,
  fromBasePower: () => fromBasePower,
  fromBaseResistance: () => fromBaseResistance,
  fromBaseVoltage: () => fromBaseVoltage,
  getWireMaterialById: () => getWireMaterialById,
  mmToAwg: () => mmToAwg,
  parseFiniteNumber: () => parseFiniteNumber,
  parsePositiveNumber: () => parsePositiveNumber,
  resistanceAtTemp: () => resistanceAtTemp,
  solveOhmsLaw: () => solveOhmsLaw,
  tcrPpmToAlpha: () => tcrPpmToAlpha,
  toBaseCurrent: () => toBaseCurrent,
  toBasePower: () => toBasePower,
  toBaseResistance: () => toBaseResistance,
  toBaseVoltage: () => toBaseVoltage
});
module.exports = __toCommonJS(exports_src);

// src/coil-resistance.ts
var COMMON_AWG_GAUGES = [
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
  36
];
function awgToMm(awg) {
  return 0.127 * 92 ** ((36 - awg) / 39);
}
function mmToAwg(diameterMm) {
  return 36 - 39 * Math.log(diameterMm / 0.127) / Math.log(92);
}
function calculateCoilResistance(input) {
  const {
    resistivityOhmMm2PerM,
    densityGPerCm3,
    wireDiameterMm,
    innerDiameterMm,
    wraps,
    legLengthMm,
    coilCount,
    wrapSpacingMm = 0,
    referencePowerW
  } = input;
  if (!Number.isFinite(resistivityOhmMm2PerM) || resistivityOhmMm2PerM <= 0) {
    return { ok: false, message: "Material resistivity must be greater than 0." };
  }
  if (!Number.isFinite(densityGPerCm3) || densityGPerCm3 <= 0) {
    return { ok: false, message: "Material density must be greater than 0." };
  }
  if (!Number.isFinite(wireDiameterMm) || wireDiameterMm <= 0) {
    return { ok: false, message: "Wire diameter must be greater than 0 mm." };
  }
  if (!Number.isFinite(innerDiameterMm) || innerDiameterMm <= 0) {
    return { ok: false, message: "Coil inner diameter must be greater than 0 mm." };
  }
  if (!Number.isFinite(wraps) || wraps <= 0) {
    return { ok: false, message: "Number of wraps must be greater than 0." };
  }
  if (!Number.isFinite(legLengthMm) || legLengthMm < 0) {
    return { ok: false, message: "Total leg length cannot be negative." };
  }
  if (!Number.isInteger(coilCount) || coilCount < 1 || coilCount > 8) {
    return { ok: false, message: "Coil count must be an integer between 1 and 8." };
  }
  if (!Number.isFinite(wrapSpacingMm) || wrapSpacingMm < 0) {
    return { ok: false, message: "Wrap spacing cannot be negative." };
  }
  const radiusMm = wireDiameterMm / 2;
  const crossSectionMm2 = Math.PI * radiusMm * radiusMm;
  const meanDiameterMm = innerDiameterMm + wireDiameterMm;
  const pitchMm = wireDiameterMm + wrapSpacingMm;
  const circumferenceMm = Math.PI * meanDiameterMm;
  const singleTurnLengthMm = Math.hypot(circumferenceMm, pitchMm);
  const wrappedLengthMm = singleTurnLengthMm * wraps;
  const singleCoilWireLengthMm = wrappedLengthMm + legLengthMm;
  const singleCoilResistanceOhm = resistivityOhmMm2PerM * (singleCoilWireLengthMm / 1000) / crossSectionMm2;
  const totalResistanceOhm = singleCoilResistanceOhm / coilCount;
  const singleCoilVolumeCm3 = crossSectionMm2 * singleCoilWireLengthMm / 1000;
  const singleCoilMassG = singleCoilVolumeCm3 * densityGPerCm3;
  const totalMassG = singleCoilMassG * coilCount;
  const singleCoilSurfaceAreaMm2 = Math.PI * wireDiameterMm * wrappedLengthMm;
  const totalSurfaceAreaMm2 = singleCoilSurfaceAreaMm2 * coilCount;
  const heatFluxMwPerMm2 = referencePowerW !== undefined && Number.isFinite(referencePowerW) && referencePowerW > 0 ? referencePowerW * 1000 / totalSurfaceAreaMm2 : undefined;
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
    heatFluxMwPerMm2
  };
}
// src/format.ts
function parsePositiveNumber(raw) {
  if (raw === null || raw === undefined)
    return null;
  const text = typeof raw === "number" ? String(raw) : raw.trim();
  if (!text)
    return null;
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0)
    return null;
  return value;
}
function parseFiniteNumber(raw) {
  if (raw === null || raw === undefined)
    return null;
  const text = typeof raw === "number" ? String(raw) : raw.trim();
  if (!text)
    return null;
  const value = Number(text);
  if (!Number.isFinite(value))
    return null;
  return value;
}
function formatMetric(value, maxDecimals = 3) {
  if (!Number.isFinite(value))
    return "—";
  if (Math.abs(value) < 0.000000000001)
    return "0";
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(value * factor) / factor;
  return rounded.toFixed(maxDecimals).replace(/\.?0+$/, "");
}
function celsiusToFahrenheit(c) {
  return c * 9 / 5 + 32;
}
function fahrenheitToCelsius(f) {
  return (f - 32) * 5 / 9;
}
// src/heat-up.ts
function calculateWireMassG(input) {
  const { diameterMm, lengthMm, densityGPerCm3 } = input;
  if (!Number.isFinite(diameterMm) || diameterMm <= 0 || !Number.isFinite(lengthMm) || lengthMm <= 0 || !Number.isFinite(densityGPerCm3) || densityGPerCm3 <= 0) {
    return null;
  }
  const radiusMm = diameterMm / 2;
  const volumeCm3 = Math.PI * radiusMm * radiusMm * lengthMm / 1000;
  return volumeCm3 * densityGPerCm3;
}
function calculateHeatUp(input) {
  const { powerW, massG, specificHeatJPerGC, startTempC, targetTempC } = input;
  if (!Number.isFinite(powerW) || powerW <= 0) {
    return { ok: false, message: "Heating power must be greater than 0 W." };
  }
  if (!Number.isFinite(massG) || massG <= 0) {
    return { ok: false, message: "Wire mass must be greater than 0 g." };
  }
  if (!Number.isFinite(specificHeatJPerGC) || specificHeatJPerGC <= 0) {
    return { ok: false, message: "Specific heat capacity must be greater than 0 J/(g·°C)." };
  }
  if (!Number.isFinite(startTempC) || !Number.isFinite(targetTempC)) {
    return { ok: false, message: "Start and target temperatures must be valid numbers." };
  }
  if (targetTempC <= startTempC) {
    return { ok: false, message: "Target temperature must be higher than the starting temperature." };
  }
  const deltaTempC = targetTempC - startTempC;
  const thermalMassJPerC = massG * specificHeatJPerGC;
  const heatingRateCPerS = powerW / thermalMassJPerC;
  const energyRequiredJ = thermalMassJPerC * deltaTempC;
  const adiabaticTimeS = energyRequiredJ / powerW;
  return {
    ok: true,
    deltaTempC,
    thermalMassJPerC,
    heatingRateCPerS,
    adiabaticTimeS,
    energyRequiredJ,
    steadyStateDissipationW: powerW
  };
}
// src/materials.ts
var WIRE_MATERIALS = [
  {
    id: "ni200",
    name: "Ni200 (Pure Nickel)",
    shortName: "Ni200",
    tcrPpm: 6200,
    alphaPerC: 0.0062,
    tcSuitability: "recommended",
    tcSuitabilityLabel: "Yes — Highest TC sensitivity",
    resistivityOhmMm2PerM: 0.096,
    densityGPerCm3: 8.89,
    specificHeatJPerGC: 0.44,
    notes: "Standard RTD metal with strong resistance shift per °C. Soft wire that deforms easily; use spaced coils and TC mode only."
  },
  {
    id: "ti1",
    name: "Titanium Grade 1 (Ti1)",
    shortName: "Ti Gr1",
    tcrPpm: 3500,
    alphaPerC: 0.0035,
    tcSuitability: "recommended",
    tcSuitabilityLabel: "Yes — Good TC accuracy",
    resistivityOhmMm2PerM: 0.42,
    densityGPerCm3: 4.51,
    specificHeatJPerGC: 0.52,
    notes: "Roughly half the TCR of Ni200 with much higher mechanical strength. Avoid overheating or dry-burning to prevent surface oxidation."
  },
  {
    id: "nife30",
    name: "NiFe30 / Resistherm",
    shortName: "NiFe30",
    tcrPpm: 3200,
    alphaPerC: 0.0032,
    tcSuitability: "recommended",
    tcSuitabilityLabel: "Yes — Balanced TC wire",
    resistivityOhmMm2PerM: 0.24,
    densityGPerCm3: 8.11,
    specificHeatJPerGC: 0.48,
    notes: "Nickel-iron alloy with higher resistivity than Ni200, achieving the same resistance with fewer wraps while keeping solid TC precision."
  },
  {
    id: "ss430",
    name: "Stainless Steel 430 (SS430)",
    shortName: "SS430",
    tcrPpm: 1550,
    alphaPerC: 0.00155,
    tcSuitability: "recommended",
    tcSuitabilityLabel: "Yes — Better TC than SS316L",
    resistivityOhmMm2PerM: 0.6,
    densityGPerCm3: 7.74,
    specificHeatJPerGC: 0.46,
    notes: "Ferritic stainless steel offering noticeably higher TCR and sharper temperature tracking than austenitic 316L."
  },
  {
    id: "ss304",
    name: "Stainless Steel 304 (SS304)",
    shortName: "SS304",
    tcrPpm: 1050,
    alphaPerC: 0.00105,
    tcSuitability: "limited",
    tcSuitabilityLabel: "Moderate TC accuracy",
    resistivityOhmMm2PerM: 0.72,
    densityGPerCm3: 7.93,
    specificHeatJPerGC: 0.5,
    notes: "General-purpose austenitic stainless steel. Works in wattage or TC mode, though TC accuracy is sensitive to contact resistance."
  },
  {
    id: "ss316l",
    name: "Stainless Steel 316L (SS316L)",
    shortName: "SS316L",
    tcrPpm: 920,
    alphaPerC: 0.00092,
    tcSuitability: "limited",
    tcSuitabilityLabel: "Usable, modest TC precision",
    resistivityOhmMm2PerM: 0.74,
    densityGPerCm3: 7.99,
    specificHeatJPerGC: 0.5,
    notes: "Versatile alloy usable in both wattage and TC modes. Low TCR means wire gauge variance and contact resistance noticeably amplify temperature error."
  },
  {
    id: "ss316",
    name: "Stainless Steel 316 (SS316)",
    shortName: "SS316",
    tcrPpm: 915,
    alphaPerC: 0.000915,
    tcSuitability: "limited",
    tcSuitabilityLabel: "Usable, modest TC precision",
    resistivityOhmMm2PerM: 0.74,
    densityGPerCm3: 7.99,
    specificHeatJPerGC: 0.5,
    notes: "Electrical and thermal characteristics closely mirror SS316L; suitable for wattage mode and basic TC."
  },
  {
    id: "ss317l",
    name: "Stainless Steel 317L (SS317L)",
    shortName: "SS317L",
    tcrPpm: 880,
    alphaPerC: 0.00088,
    tcSuitability: "limited",
    tcSuitabilityLabel: "Usable, lower TC precision",
    resistivityOhmMm2PerM: 0.75,
    densityGPerCm3: 7.99,
    specificHeatJPerGC: 0.5,
    notes: "Slightly lower TCR than SS316L with improved corrosion resistance. Best for wattage mode or well-calibrated TC boards."
  },
  {
    id: "ni80",
    name: "Nichrome 80 (Ni80 80/20)",
    shortName: "Ni80",
    tcrPpm: 400,
    alphaPerC: 0.0004,
    tcSuitability: "not-suitable",
    tcSuitabilityLabel: "No — Wattage mode only",
    resistivityOhmMm2PerM: 1.09,
    densityGPerCm3: 8.31,
    specificHeatJPerGC: 0.45,
    notes: "Mainstream wattage wire with strong oxidation resistance and fast ramp-up. Resistance barely shifts with heat, so TC sensing is unreliable."
  },
  {
    id: "kanthal-a1",
    name: "Kanthal A1 (FeCrAl)",
    shortName: "Kanthal A1",
    tcrPpm: 2,
    alphaPerC: 0.000002,
    tcSuitability: "not-suitable",
    tcSuitabilityLabel: "No — Pure wattage wire",
    resistivityOhmMm2PerM: 1.45,
    densityGPerCm3: 7.1,
    specificHeatJPerGC: 0.46,
    notes: "Ultra-low TCR keeps resistance virtually constant across operating temperatures. High heat tolerance; strictly for wattage / voltage control."
  },
  {
    id: "pt",
    name: "Platinum (Pt)",
    shortName: "Pt",
    tcrPpm: 3920,
    alphaPerC: 0.00392,
    tcSuitability: "recommended",
    tcSuitabilityLabel: "Yes — Reference RTD standard",
    resistivityOhmMm2PerM: 0.106,
    densityGPerCm3: 21.45,
    specificHeatJPerGC: 0.133,
    notes: "Gold-standard RTD sensing metal offering top linearity and chemical stability, though expensive for everyday coils."
  },
  {
    id: "cu",
    name: "Copper (Cu)",
    shortName: "Cu",
    tcrPpm: 4270,
    alphaPerC: 0.00427,
    tcSuitability: "recommended",
    tcSuitabilityLabel: "Yes (high TCR, rarely used)",
    resistivityOhmMm2PerM: 0.0172,
    densityGPerCm3: 8.96,
    specificHeatJPerGC: 0.385,
    notes: "High TCR but oxidizes readily and has extremely low resistivity, making it unsuitable as a direct heating element."
  },
  {
    id: "w",
    name: "Tungsten (W)",
    shortName: "W",
    tcrPpm: 4500,
    alphaPerC: 0.0045,
    tcSuitability: "recommended",
    tcSuitabilityLabel: "Yes — Specialty high-temp",
    resistivityOhmMm2PerM: 0.055,
    densityGPerCm3: 19.25,
    specificHeatJPerGC: 0.134,
    notes: "Extremely high melting point and high TCR, but brittle at room temperature; reserved for specialty heating elements."
  }
];
function getWireMaterialById(id) {
  if (!id)
    return;
  const normalized = id.trim().toLowerCase();
  return WIRE_MATERIALS.find((material) => material.id === normalized);
}
function tcrPpmToAlpha(tcrPpm) {
  return tcrPpm * 0.000001;
}
var ENGINEERING_DISCLAIMER = "All values and formulas are theoretical engineering estimates based on typical published reference data (Vapetime TCR charts, Thermometrics RTD references, Sandvik/Kanthal datasheets, and Evolv community measurements). Actual alloy TCR and resistivity can vary by ±10% across manufacturers and batches. Always verify against your wire datasheet and stay within your battery and device safety ratings.";
// src/ohms-law.ts
var VOLTAGE_TO_BASE = { V: 1, mV: 0.001 };
var CURRENT_TO_BASE = { A: 1, mA: 0.001 };
var RESISTANCE_TO_BASE = { ohm: 1, mohm: 0.001, kohm: 1000 };
var POWER_TO_BASE = { W: 1, mW: 0.001 };
function toBaseVoltage(value, unit) {
  return value * VOLTAGE_TO_BASE[unit];
}
function fromBaseVoltage(valueV, unit) {
  return valueV / VOLTAGE_TO_BASE[unit];
}
function toBaseCurrent(value, unit) {
  return value * CURRENT_TO_BASE[unit];
}
function fromBaseCurrent(valueA, unit) {
  return valueA / CURRENT_TO_BASE[unit];
}
function toBaseResistance(value, unit) {
  return value * RESISTANCE_TO_BASE[unit];
}
function fromBaseResistance(valueOhm, unit) {
  return valueOhm / RESISTANCE_TO_BASE[unit];
}
function toBasePower(value, unit) {
  return value * POWER_TO_BASE[unit];
}
function fromBasePower(valueW, unit) {
  return valueW / POWER_TO_BASE[unit];
}
function isValidPositive(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
function hasInvalidNumber(value) {
  return value !== null && value !== undefined && (!Number.isFinite(value) || value <= 0);
}
function solveOhmsLaw(input, preferredOrder = ["voltage", "resistance", "current", "power"]) {
  if (hasInvalidNumber(input.voltageV) || hasInvalidNumber(input.currentA) || hasInvalidNumber(input.resistanceOhm) || hasInvalidNumber(input.powerW)) {
    return {
      ok: false,
      reason: "invalid-value",
      message: "All entered electrical values must be positive numbers greater than zero."
    };
  }
  const providedMap = {};
  if (isValidPositive(input.voltageV))
    providedMap.voltage = input.voltageV;
  if (isValidPositive(input.currentA))
    providedMap.current = input.currentA;
  if (isValidPositive(input.resistanceOhm))
    providedMap.resistance = input.resistanceOhm;
  if (isValidPositive(input.powerW))
    providedMap.power = input.powerW;
  const orderedProvided = preferredOrder.filter((field) => providedMap[field] !== undefined);
  if (orderedProvided.length < 2) {
    return {
      ok: false,
      reason: "need-two-inputs",
      message: "Enter any 2 values to calculate the remaining 2 automatically."
    };
  }
  const [first, second] = orderedProvided;
  const pair = new Set([first, second]);
  let voltageV = providedMap.voltage ?? 0;
  let currentA = providedMap.current ?? 0;
  let resistanceOhm = providedMap.resistance ?? 0;
  let powerW = providedMap.power ?? 0;
  if (pair.has("voltage") && pair.has("current")) {
    resistanceOhm = voltageV / currentA;
    powerW = voltageV * currentA;
  } else if (pair.has("voltage") && pair.has("resistance")) {
    currentA = voltageV / resistanceOhm;
    powerW = voltageV * voltageV / resistanceOhm;
  } else if (pair.has("voltage") && pair.has("power")) {
    currentA = powerW / voltageV;
    resistanceOhm = voltageV * voltageV / powerW;
  } else if (pair.has("current") && pair.has("resistance")) {
    voltageV = currentA * resistanceOhm;
    powerW = currentA * currentA * resistanceOhm;
  } else if (pair.has("current") && pair.has("power")) {
    voltageV = powerW / currentA;
    resistanceOhm = powerW / (currentA * currentA);
  } else {
    voltageV = Math.sqrt(powerW * resistanceOhm);
    currentA = Math.sqrt(powerW / resistanceOhm);
  }
  const allFields = ["voltage", "current", "resistance", "power"];
  const computedFields = allFields.filter((field) => !pair.has(field));
  const warnings = [];
  if (orderedProvided.length > 2) {
    const solvedValues = {
      voltage: voltageV,
      current: currentA,
      resistance: resistanceOhm,
      power: powerW
    };
    const extraFields = orderedProvided.slice(2);
    const mismatched = extraFields.some((field) => {
      const expected = solvedValues[field];
      const actual = providedMap[field] ?? 0;
      return Math.abs(actual - expected) / Math.max(expected, 0.000000001) > 0.02;
    });
    if (mismatched) {
      warnings.push({
        severity: "warning",
        code: "over-constrained",
        message: "More than 2 values were entered and they do not match Ohm's Law. Results are calculated from the first two active inputs; clear extra fields for unambiguous calculation."
      });
    }
  }
  if (voltageV > 4.2) {
    warnings.push({
      severity: "info",
      code: "high-voltage",
      message: "Voltage exceeds a single Li-ion cell's full charge (4.2 V). Verify that you are using a regulated boost circuit or multi-cell series pack."
    });
  }
  if (currentA > 30) {
    warnings.push({
      severity: "warning",
      code: "very-high-current",
      message: "Current exceeds 30 A. Most single 18650 cells are rated 15–30 A CDR — verify your battery's continuous discharge rating and circuit protection."
    });
  } else if (currentA > 20) {
    warnings.push({
      severity: "info",
      code: "high-current",
      message: "Current exceeds 20 A. Ensure your battery cell's continuous discharge rating (CDR) comfortably covers this draw."
    });
  }
  if (resistanceOhm < 0.1) {
    warnings.push({
      severity: "warning",
      code: "low-resistance",
      message: "Resistance is below 0.1 Ω. Ultra-low builds amplify contact resistance error and may trigger short-circuit protection on many devices."
    });
  }
  if (powerW > 100) {
    warnings.push({
      severity: "info",
      code: "high-power",
      message: "Power exceeds 100 W. Confirm adequate airflow, wicking, and multi-cell or high-CDR power supply."
    });
  }
  return {
    ok: true,
    voltageV,
    currentA,
    resistanceOhm,
    powerW,
    solvedFrom: [first, second],
    computedFields,
    warnings
  };
}
// src/target-power.ts
function calculateTargetPower(input) {
  const { targetPowerW, coldResistanceOhm, tcrPpm, referenceTempC = 25, operatingTempC } = input;
  if (!Number.isFinite(targetPowerW) || targetPowerW <= 0) {
    return { ok: false, message: "Target power must be greater than 0 W." };
  }
  if (!Number.isFinite(coldResistanceOhm) || coldResistanceOhm <= 0) {
    return { ok: false, message: "Working resistance must be greater than 0 Ω." };
  }
  const requiredVoltageV = Math.sqrt(targetPowerW * coldResistanceOhm);
  const requiredCurrentA = Math.sqrt(targetPowerW / coldResistanceOhm);
  let hotState;
  if (tcrPpm !== undefined && Number.isFinite(tcrPpm) && tcrPpm >= 0 && operatingTempC !== undefined && Number.isFinite(operatingTempC) && Number.isFinite(referenceTempC)) {
    const alpha = tcrPpmToAlpha(tcrPpm);
    const resistanceRatio = 1 + alpha * (operatingTempC - referenceTempC);
    if (resistanceRatio > 0) {
      const hotResistanceOhm = coldResistanceOhm * resistanceRatio;
      hotState = {
        hotResistanceOhm,
        resistanceRatio,
        requiredVoltageV: Math.sqrt(targetPowerW * hotResistanceOhm),
        requiredCurrentA: Math.sqrt(targetPowerW / hotResistanceOhm),
        powerAtFixedColdVoltageW: requiredVoltageV * requiredVoltageV / hotResistanceOhm
      };
    }
  }
  return {
    ok: true,
    requiredVoltageV,
    requiredCurrentA,
    hotState
  };
}
// src/tcr.ts
var STANDARD_RT_TEMPS_C = [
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
  350
];
function resistanceAtTemp(coldResistanceOhm, referenceTempC, alphaPerC, tempC) {
  const ratio = 1 + alphaPerC * (tempC - referenceTempC);
  const resistanceOhm = coldResistanceOhm * ratio;
  return {
    tempC,
    resistanceOhm,
    ratio,
    deltaOhm: resistanceOhm - coldResistanceOhm
  };
}
function calculateTcr(input) {
  const { tcrPpm, coldResistanceOhm, referenceTempC, hotResistanceOhm, targetTempC } = input;
  if (!Number.isFinite(tcrPpm) || tcrPpm <= 0) {
    return { ok: false, message: "TCR must be a positive number (ppm/°C)." };
  }
  if (!Number.isFinite(coldResistanceOhm) || coldResistanceOhm <= 0) {
    return { ok: false, message: "Cold resistance must be greater than 0 Ω." };
  }
  if (!Number.isFinite(referenceTempC)) {
    return { ok: false, message: "Reference temperature must be a valid number." };
  }
  const alphaPerC = tcrPpmToAlpha(tcrPpm);
  let fromHotResistance;
  if (hotResistanceOhm !== null && hotResistanceOhm !== undefined) {
    if (!Number.isFinite(hotResistanceOhm) || hotResistanceOhm <= 0) {
      return { ok: false, message: "Measured hot resistance must be greater than 0 Ω." };
    }
    const ratio = hotResistanceOhm / coldResistanceOhm;
    const deltaTempC = (ratio - 1) / alphaPerC;
    fromHotResistance = {
      ratio,
      deltaOhm: hotResistanceOhm - coldResistanceOhm,
      estimatedTempC: referenceTempC + deltaTempC,
      deltaTempC
    };
  }
  let fromTargetTemp;
  if (targetTempC !== null && targetTempC !== undefined) {
    if (!Number.isFinite(targetTempC)) {
      return { ok: false, message: "Target temperature must be a valid number." };
    }
    const pt = resistanceAtTemp(coldResistanceOhm, referenceTempC, alphaPerC, targetTempC);
    if (pt.ratio <= 0) {
      return {
        ok: false,
        message: "Target temperature is too low for the linear TCR model (predicted resistance would be non-positive)."
      };
    }
    fromTargetTemp = {
      resistanceOhm: pt.resistanceOhm,
      ratio: pt.ratio,
      deltaOhm: pt.deltaOhm,
      deltaTempC: targetTempC - referenceTempC
    };
  }
  const table = STANDARD_RT_TEMPS_C.map((tempC) => resistanceAtTemp(coldResistanceOhm, referenceTempC, alphaPerC, tempC));
  return {
    ok: true,
    alphaPerC,
    isLowTcrWarning: tcrPpm < 600,
    fromHotResistance,
    fromTargetTemp,
    table
  };
}
