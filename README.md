# LOOKAH Heating Wire & Coil Calculators

Zero-dependency open-source engineering calculators for heating wire electrical parameters, TCR temperature conversion, adiabatic heat-up limits, and coil resistance.

- **GitHub Pages Live Demo**: [https://lookah-official.github.io/coil-calculator/](https://lookah-official.github.io/coil-calculator/)

The LOOKAH name and logo (`app/assets/logo.png`, `app/assets/icon.png`) are trademarks and are not covered by the MIT License. The Inter font is used under the SIL Open Font License (`app/assets/inter-license.txt`).

## Included Tools

### For LOOKAH devices

- **My device**: pick a LOOKAH device and coil to see the power at each heat setting, using specifications published on lookah.com.
- **Coil finder**: see which LOOKAH coils fit a device and how they differ.

### For any coil or brand

1. **Ohm's Law & Power** — solve any 2 of Voltage (V/mV), Current (A/mA), Resistance (Ω/mΩ/kΩ), and Power (W/mW) with battery safety notices.
2. **Target Power** — compute required voltage & current for a target wattage, plus optional hot-state TCR comparison.
3. **Coil Temperature (TCR)** — bidirectional resistance ↔ temperature conversion with live R–T curve and 12-point table.
4. **Wire Material Library** — 13 heating wire alloys (Ni200, Ti Gr1, NiFe30, SS430, SS304, SS316L, SS316, SS317L, Ni80, Kanthal A1, Pt, Cu, W).
5. **Heat-Up Estimate** — adiabatic heating ceiling from wire mass or wire dimensions (alloy + AWG + length).
6. **Coil Resistance** — single or parallel coil resistance, wire length, net mass, surface area, and heat flux.
7. **Formulas & Pitfalls** — plain-English equations, physical limits, and calibration notes.

## Usage

- **Offline / Browser**: Download and open `index.html` directly in any modern browser (zero build step, zero network calls).
- **JavaScript / TypeScript Library**: Import from `dist/coil-calc.mjs`, `dist/coil-calc.cjs`, or the TypeScript sources in `src/`.
- **Make changes**: edit the files in `app/` or `src/`, then run `npm run build` (requires [Bun](https://bun.sh)) to regenerate `dist/` and `index.html`.
- **Run Tests** (Node.js ≥ 20, zero dependencies):

```bash
node --test test/coil-calc.test.mjs
```

## License

MIT — see [LICENSE](./LICENSE).
