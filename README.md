# LOOKAH Coil Calculator

Free heating coil calculators in plain English. Pick a question, enter what you know, and get the answer. No formulas needed.

**[Open the calculator](https://lookah-official.github.io/coil-calculator/)**

[![Heat settings compared for a LOOKAH Seahorse 3.0](docs/screenshot.png)](https://lookah-official.github.io/coil-calculator/#/device)

- Works on phones and computers, with nothing to install
- Works offline as a single HTML file
- Runs entirely in your browser

## What it can answer

### For LOOKAH devices

Based on the specifications published on [lookah.com](https://www.lookah.com/).

| Question | You need |
| --- | --- |
| [What does each setting do?](https://lookah-official.github.io/coil-calculator/#/device) | Your device name |
| [Which coil fits my device?](https://lookah-official.github.io/coil-calculator/#/fit) | Your device name |

### For any coil or brand

| Question | You need |
| --- | --- |
| [How much power does my coil get?](https://lookah-official.github.io/coil-calculator/#/power) | Any two of volts, amps, ohms and watts |
| [What voltage do I need?](https://lookah-official.github.io/coil-calculator/#/voltage) | Target watts and coil resistance |
| [How hot is my coil?](https://lookah-official.github.io/coil-calculator/#/temp) | Wire type and cold resistance |
| [What resistance will my coil have?](https://lookah-official.github.io/coil-calculator/#/coil) | Wire type, wire size and wraps |
| [How fast can it heat up?](https://lookah-official.github.io/coil-calculator/#/heat) | Watts, and wire size or weight |
| [Which wire should I use?](https://lookah-official.github.io/coil-calculator/#/wires) | Nothing: compare 13 materials side by side |

New to coils? [Learn the basics in two minutes](https://lookah-official.github.io/coil-calculator/#/learn).

## Use it offline

Download [`index.html`](https://raw.githubusercontent.com/lookah-official/coil-calculator/main/index.html) (right-click, then save the link) and open it in a browser.

## How accurate is it?

Results are estimates for reference only.

- Wire properties are typical published values. Real wire can vary by about ±10% between makers and batches.
- Heat-up times assume no heat is lost, so real coils take longer.
- Temperature readings are unreliable for wires whose resistance barely changes with heat, such as Kanthal A1.

Always check your wire's datasheet and stay within the safety ratings of your battery and device.

## For developers

The formulas and wire data are also a small JavaScript library with no runtime dependencies. It is not on npm, so install it from GitHub:

```bash
npm install github:lookah-official/coil-calculator
```

```js
import { awgToMm, calculateCoilResistance, getWireMaterialById, solveOhmsLaw } from '@lookah/coil-calculator'

// Power and current for a 0.2 Ω coil at 4.2 V
const power = solveOhmsLaw({ voltageV: 4.2, resistanceOhm: 0.2 })
if (power.ok)
  console.log(power.powerW.toFixed(1), power.currentA.toFixed(1)) // 88.2 21.0

// Resistance of a 6-wrap, 3 mm coil in 26 AWG SS316L
const wire = getWireMaterialById('ss316l')
const coil = calculateCoilResistance({
  resistivityOhmMm2PerM: wire.resistivityOhmMm2PerM,
  densityGPerCm3: wire.densityGPerCm3,
  wireDiameterMm: awgToMm(26),
  innerDiameterMm: 3,
  wraps: 6,
  legLengthMm: 10,
  coilCount: 1,
})
if (coil.ok)
  console.log(coil.totalResistanceOhm.toFixed(3)) // 0.427
```

Each calculator returns `ok: false` when the input is invalid, so check `ok` before reading the result.

| Path | Contents |
| --- | --- |
| `src/` | Formulas and wire data (TypeScript) |
| `app/` | Web page source |
| `dist/`, `index.html` | Generated files, do not edit by hand |

To make changes, edit `src/` or `app/`, then rebuild and test. You need [Node.js](https://nodejs.org) 20 or later and [Bun](https://bun.sh).

```bash
npm run build
npm test
```

Found a mistake or have an idea? [Open an issue](https://github.com/lookah-official/coil-calculator/issues).

## License

The code is under the [MIT License](LICENSE). The LOOKAH name and logo are trademarks and are not covered by it. The Inter font is used under the [SIL Open Font License](app/assets/inter-license.txt).
