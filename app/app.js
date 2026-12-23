(function () {
  'use strict'
  const C = window.CoilCalc
  const $ = (sel, root = document) => root.querySelector(sel)
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
  const num = v => C.parseFiniteNumber(String(v ?? '').replace(',', '.'))
  const pos = v => C.parsePositiveNumber(String(v ?? '').replace(',', '.'))
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

  // Four significant digits keeps both 0.0368 and 407.6 readable.
  function fmt(v, digits = 4) {
    if (!Number.isFinite(v)) return '–'
    if (v === 0) return '0'
    const a = Math.abs(v)
    if (a >= 1e7 || a < 1e-5) return v.toExponential(2)
    const decimals = clamp(digits - 1 - Math.floor(Math.log10(a)), 0, 8)
    return String(Number(v.toFixed(decimals)))
  }

  const alloyOf = id => C.getWireMaterialById(id) || C.getWireMaterialById('ss316l')
  const toC = (v, tu) => v === null ? null : tu === 'F' ? C.fahrenheitToCelsius(v) : v
  const showT = (c, tu) => `${fmt(tu === 'F' ? C.celsiusToFahrenheit(c) : c)} °${tu}`
  const showDT = (dc, tu) => `${fmt(tu === 'F' ? dc * 1.8 : dc)} °${tu}`

  // ---------- Tool registry ----------
  // Published specifications only (lookah.com, December 2026). fit: s = Seahorse coil, 7 = 710 coil, c = 510 cartridge, 9 = fixed watts.
  const DEVICES = {
    'seahorse-3': { name: 'Seahorse 3.0', fit: 's', v: [3.2, 3.6, 3.9] },
    'seahorse-mini': { name: 'Seahorse Mini', fit: 's', v: [3.2, 3.6, 3.9] },
    'seahorse-pro-plus': { name: 'Seahorse Pro Plus', fit: 's', v: [3.2, 3.6, 4.1] },
    'seahorse-queen': { name: 'Seahorse Queen', fit: 's', v: [3.2, 3.6, 4.0] },
    'seahorse-max': { name: 'Seahorse Max', fit: 's', v: [3.2, 3.6, 4.1] },
    'seahorse-x': { name: 'Seahorse X', fit: 's7', v: [3.2, 3.6, 4.1] },
    'giraffe': { name: 'Giraffe', fit: 's', v: [3.2, 3.6, 3.9] },
    'dragon-egg': { name: 'Dragon Egg', fit: '7', v: [3.2, 3.6, 4.0] },
    'unicorn-mini': { name: 'Unicorn Mini', fit: '7', v: [3.5, 3.7, 3.9] },
    'dinosaur': { name: 'Dinosaur', fit: '7', v: [3.5, 3.7, 3.9] },
    'swordfish': { name: 'Swordfish', fit: '7', v: [3.5, 3.7, 3.9] },
    'ant': { name: 'Ant', fit: '7', v: [3.2, 3.6, 4.0] },
    'python': { name: 'Python', fit: '7', v: [3.4, 3.7, 4.0] },
    'q7-mini': { name: 'Q7 Mini', fit: '7', v: [3.2, 3.6, 4.0] },
    'mini-dragon-egg': { name: 'Mini Dragon Egg', fit: '9', w: [9, 11, 13], f: [518, 572, 626] },
    'octopus': { name: 'Octopus', fit: '9', w: [9, 11, 13] },
    'hammer': { name: 'Hammer', fit: '9', w: [9, 11, 13, 15, 18], f: [464, 500, 536, 572, 608] },
    'egg': { name: 'Egg', fit: 'c', v: [2.4, 2.8, 3.2, 3.6, 4.0] },
    'cat': { name: 'Cat', fit: 'c', v: [2.4, 2.8, 3.2, 3.6, 4.0] },
    'ff1': { name: 'FF1', fit: 'c', v: [2.4, 2.8, 3.2, 3.6, 4.0] },
    'load': { name: 'Load', fit: 'c', v: [2.4, 2.8, 3.2, 3.6, 4.0] },
    'turtle': { name: 'Turtle', fit: 'c', v: [2.4, 2.8, 3.2, 3.6, 4.0] },
    'astronaut': { name: 'Astronaut', fit: 'c', v: [3.0, 3.2, 3.4, 3.6, 4.0] },
    'firebee': { name: 'Firebee', fit: 'c', v: [3.2, 3.6, 4.0] },
    'guitar': { name: 'Guitar', fit: 'c', v: [3.4, 3.7, 4.0] },
    'zero': { name: 'Zero', fit: 'c', v: [3.4, 3.7, 4.0] },
  }
  // Product page slugs on lookah.com. Coil pages follow the order of the lists in FITS.
  const DEVICE_PAGES = {
    'seahorse-3': 'seahorse-3-0', 'seahorse-mini': 'Mini-Seahorse', 'mini-dragon-egg': 'mini-dragon-egg',
  }
  const COIL_PAGES = {
    s: ['lookah-seahorse-quartz-coil-type-i', 'lookah-seahorse-ceramic-coil-type-ii', 'lookah-seahorse-ceramic-tube-coil-type-iii', 'lookah-seahorse-quartz-coil-type-iv', 'lookah-seahorse-quartz-coil-type-v'],
    7: ['710-quartz-wax-dish-coils-type-a', '710-quartz-wax-dish-coils-type-b', '710-quartz-wax-dish-coils-type-c', '710-quartz-wax-dish-coils-type-d'],
    c: [], wax: ['', '510-wax-atomizer-a'], 910: ['5pcs-910-thread-quartz-coils'], hammer: ['3pcs-510-hammer-quartz-coil-replacement'],
  }
  const official = (path, text, cls = 'more') => `<a class="${cls}" href="https://www.lookah.com/${path}" target="_blank" rel="noopener">${text}</a>`
  const PRODUCT = ['device', 'fit']
  const GROUPS = [['Dab pens with a Seahorse coil', 's'], ['Devices with a 710 coil', '7'], ['Devices set in watts', '9'], ['510 cartridge batteries', 'c']]
  const COILS = {
    i: ['Type I, quartz', 1.2], ii: ['Type II, ceramic rods', 1.2], iii: ['Type III, ceramic tube', 0.6], iv: ['Type IV, quartz with 4 air holes', 1.2], v: ['Type V, see-through quartz', 1.2],
  }

  const TOOLS = {
    device: { tab: 'My device', q: 'What does each setting do?', d: 'Pick your LOOKAH device and compare its heat settings.', need: 'You need: your device name' },
    fit: { tab: 'Coil finder', q: 'Which coil fits my device?', d: 'See the LOOKAH coils that fit and how they differ.', need: 'You need: your device name' },
    power: { tab: 'Power', q: 'How much power does my coil get?', d: 'Enter any two values and get the other two.', need: 'You need: any 2 of volts, amps, ohms, watts' },
    voltage: { tab: 'Voltage', q: 'What voltage do I need?', d: 'Start from the watts you want.', need: 'You need: target watts, coil resistance' },
    temp: { tab: 'Temperature', q: 'How hot is my coil?', d: 'Turn a resistance reading into a temperature, or the reverse.', need: 'You need: wire type, cold resistance' },
    coil: { tab: 'Coil', q: 'What resistance will my coil have?', d: 'Design a coil and see it drawn to scale.', need: 'You need: wire type, wire size, wraps' },
    heat: { tab: 'Heat-up', q: 'How fast can it heat up?', d: 'Find the fastest possible warm-up time.', need: 'You need: watts, wire size or weight' },
    wires: { tab: 'Wires', q: 'Which wire should I use?', d: 'Compare 13 materials side by side.', need: 'No numbers needed' },
    learn: { tab: 'Learn', q: 'What do these numbers mean?', d: 'Plain-English basics and common mistakes.', need: '' },
  }

  // Shown under the title so nobody mistakes a general formula for a product specification.
  const SCOPE = {
    temp: 'Works for any coil when you know the wire material.',
    heat: 'For bare wire. Coils set in quartz or ceramic take much longer.',
  }

  const DEFAULTS = {
    device: { dev: 'seahorse-3', part: 's', coil: 'v', r: '', lvl: '1' },
    fit: { dev: 'seahorse-3', part: 's' },
    power: { v: '4.2', i: '', r: '0.2', p: '', uv: 'V', ui: 'A', ur: 'ohm', up: 'W', known: 'rv' },
    voltage: { p: '15', r: '0.2', hot: 'no', alloy: 'ss316l', t0: '25', t1: '230', tu: 'C' },
    temp: { mode: 'read', alloy: 'ni200', tcr: '6200', r0: '0.15', t0: '25', rh: '0.18', t1: '230', tu: 'C' },
    coil: { alloy: 'ss316l', size: 'awg', awg: '26', mm: '0.4', id: '3', wraps: '7', legs: '10', gap: '0', n: '1', p: '30' },
    heat: { by: 'wire', p: '15', alloy: 'ss316l', size: 'awg', awg: '26', mm: '0.4', len: '80', m: '0.08', c: '0.46', t0: '25', t1: '230', tu: 'C' },
    wires: { show: 'all', sort: 'tcr' },
    learn: {},
  }
  // Fixed choices: anything else arriving through a shared link is ignored.
  const CHOICES = {
    dev: Object.keys(DEVICES), part: ['s', '7'], coil: Object.keys(COILS), lvl: ['0', '1', '2', '3', '4'],
    uv: ['V', 'mV'], ui: ['A', 'mA'], ur: ['ohm', 'mohm', 'kohm'], up: ['W', 'mW'],
    tu: ['C', 'F'], hot: ['no', 'yes'], mode: ['read', 'target'], size: ['awg', 'mm'], by: ['wire', 'mass'],
    n: ['1', '2', '3', '4'], awg: C.COMMON_AWG_GAUGES.map(String),
    show: ['all', 'recommended', 'limited', 'not-suitable'], sort: ['tcr', 'res'],
  }
  const state = JSON.parse(JSON.stringify(DEFAULTS))
  let tool = ''
  let S = {}
  let run = 0

  // ---------- Building blocks ----------
  const field = (k, label, o = {}) => `
    <div class="field">
      ${o.tag ? `<span class="tag" id="tag-${k}"></span>` : ''}
      <label for="f-${k}">${label}</label>
      ${o.help ? `<p class="help" id="h-${k}">${o.help}</p>` : ''}
      <div class="control" id="c-${k}">
        <input id="f-${k}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" value="${esc(S[k])}"${o.help ? ` aria-describedby="h-${k}"` : ''}>
        ${o.units ? `<select class="unit" data-k="${o.uk}" aria-label="${label} unit">${o.units.map(([v, t]) => `<option value="${v}"${S[o.uk] === v ? ' selected' : ''}>${t}</option>`).join('')}</select>` : o.unit ? `<span class="unit">${o.unit}</span>` : ''}
      </div>
      ${o.range ? `<input type="range" data-k="${k}" aria-label="${label} slider" min="${o.range[0]}" max="${o.range[1]}" step="${o.range[2]}" value="${esc(S[k])}">` : ''}
    </div>`

  const seg = (k, legend, opts) => `
    <div role="group" aria-label="${legend}"><span class="legend">${legend}</span>
      <div class="seg">${opts.map(([v, t]) => `<button type="button" id="s-${k}-${v}" data-set="${k}" data-v="${v}" aria-pressed="${S[k] === v}">${t}</button>`).join('')}</div>
    </div>`

  const alloyField = custom => `
    <div class="field"><label for="f-alloy">Wire material</label>
      <div class="control"><select id="f-alloy" data-k="alloy" data-render>
        ${C.WIRE_MATERIALS.map(m => `<option value="${m.id}"${S.alloy === m.id ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}
        ${custom ? `<option value="custom"${S.alloy === 'custom' ? ' selected' : ''}>Other (enter TCR myself)</option>` : ''}
      </select></div>
    </div>`

  const sizeField = () => seg('size', 'Wire thickness', [['awg', 'Gauge (AWG)'], ['mm', 'Millimeters']]) + (S.size === 'awg'
    ? `<div class="field"><label for="f-awg">Gauge</label><p class="help">A higher number means a thinner wire.</p><div class="control"><select id="f-awg" data-k="awg">
        ${C.COMMON_AWG_GAUGES.map(a => `<option value="${a}"${S.awg === String(a) ? ' selected' : ''}>${a} AWG (${C.awgToMm(a).toFixed(2)} mm)</option>`).join('')}</select></div></div>`
    : field('mm', 'Wire diameter', { unit: 'mm', range: [0.1, 1.2, 0.01] }))

  const tuSeg = () => seg('tu', 'Temperature unit', [['C', 'Celsius'], ['F', 'Fahrenheit']])
  const presets = list => `<div class="presets">${list.map(([t, v]) => `<button type="button" class="chip" data-preset="${esc(JSON.stringify(v))}">${t}</button>`).join('')}</div>`
  const answer = (q, value, unit, say) => `<div class="answer"><p class="q">${q}</p><p class="big">${value}<small>${unit}</small></p><p class="say">${say}</p></div>`
  const facts = (rows, cls = '') => `<dl class="facts ${cls}">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
  const note = (kind, title, body) => `<div class="note ${kind}"><b>${title}</b>${body}</div>`
  const math = lines => `<details class="math"${mathOpen ? ' open' : ''}><summary>Show the math</summary>${lines.map(l => `<p class="eq">${l}</p>`).join('')}</details>`
  const viz = (svg, cap) => `<figure class="viz" style="margin-inline:0">${svg}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`
  const link = (to, params, text, dark) => `<a class="btn${dark ? ' dark' : ''}" href="#/${to}?${esc(new URLSearchParams(params))}">${text}</a>`
  const waiting = msg => `<div class="answer"><p class="q">Result</p><p class="big">–</p><p class="say">${esc(msg)}</p></div>`
  const layout = (inputs, extra = '') => `<div class="tool"><section class="panel" aria-label="Your numbers">${inputs}<button type="button" class="mini" id="mini"></button></section><section class="panel" aria-label="Result"><div id="out"></div></section>${extra}</div>`
  let mathOpen = false

  const wireMm = () => S.size === 'awg' ? C.awgToMm(Number(S.awg)) : pos(S.mm)
  const sizeParams = () => S.size === 'awg' ? { size: 'awg', awg: S.awg } : { size: 'mm', mm: S.mm }

  // ---------- Drawings ----------
  // Illustrative tint only: it runs from steel grey at 25 °C to red at 350 °C.
  function tint(tempC) {
    const stops = [[142, 142, 147], [230, 140, 30], [210, 40, 30]]
    const x = clamp((tempC - 25) / 325, 0, 1) * 2
    const i = Math.min(1, Math.floor(x))
    return `rgb(${stops[i].map((a, j) => Math.round(a + (stops[i + 1][j] - a) * (x - i))).join()})`
  }

  function coilSvg({ d, id, wraps, gap, legs, color = '#252524', w = 480, h = 210 }) {
    const turns = clamp(Math.ceil(wraps), 1, 60)
    const pitch = d + gap
    const scale = Math.min((w - 130) / (turns * pitch), (h - 50) / (id + 2 * d), 44)
    const sw = Math.max(1, d * scale)
    const step = pitch * scale
    const half = (id + d) * scale / 2
    const cy = h / 2
    const x0 = (w - turns * step) / 2 + step / 2
    let back = ''
    let front = ''
    // A thin light edge keeps touching wraps visible as separate turns.
    const wire = path => `<path d="${path}" stroke="#f6f6f4" stroke-width="${(sw + 1.5).toFixed(1)}"/><path data-wire d="${path}" stroke="${color}" stroke-width="${Math.max(1, sw - 1.5).toFixed(1)}"/>`
    for (let i = 0; i < turns; i++) {
      const x = x0 + i * step
      front += wire(`M${x.toFixed(1)} ${(cy - half).toFixed(1)}L${(x + step * 0.3).toFixed(1)} ${(cy + half).toFixed(1)}`)
      if (i < turns - 1) back += `M${(x + step * 0.3).toFixed(1)} ${(cy + half).toFixed(1)}L${(x + step).toFixed(1)} ${(cy - half).toFixed(1)}`
    }
    const leg = legs > 0 ? clamp(legs / 2 * scale, 8, 50) : 0
    const xe = x0 + (turns - 1) * step + step * 0.3
    const legPath = leg ? `M${x0} ${cy - half}h${-leg}M${xe} ${cy + half}h${leg}` : ''
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Side view of a coil with ${turns} wraps"><g fill="none" stroke-linecap="round">
      <path d="${back}" stroke="${color}" stroke-width="${sw.toFixed(1)}" opacity=".3"/>${legPath ? wire(legPath) : ''}${front}</g></svg>`
  }

  function scaleSvg({ value, max, zones, unit }) {
    const X = v => 16 + clamp(v / max, 0, 1) * 448
    let from = 0
    const bars = zones.map(([to, color, label]) => {
      const s = `<rect x="${X(from)}" y="46" width="${X(to) - X(from)}" height="16" fill="${color}"/><text x="${(X(from) + X(to)) / 2}" y="86" text-anchor="middle" font-size="16" fill="#656563">${label}</text>`
      from = to
      return s
    }).join('')
    const x = X(value)
    return `<svg viewBox="0 0 480 98" role="img" aria-label="${fmt(value)} ${unit} on a scale of 0 to ${max} ${unit}">${bars}
      <path d="M${x} 44l-8-12h16z" fill="#252524"/><text x="${clamp(x, 50, 430)}" y="24" text-anchor="middle" font-size="19" font-weight="800" fill="#252524">${fmt(value)} ${unit}${value > max ? ' (off scale)' : ''}</text></svg>`
  }

  function lineSvg({ pts, mark, xl, yl, label }) {
    const xs = pts.map(p => p[0]).concat(mark ? mark[0] : [])
    const ys = pts.map(p => p[1]).concat(mark ? mark[1] : [])
    const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const X = v => 74 + (v - x1) / (x2 - x1 || 1) * 380
    const Y = v => 206 - (v - y1) / (y2 - y1 || 1) * 160
    const t = 'font-size="15" fill="#656563"'
    return `<svg viewBox="0 0 480 262" role="img" aria-label="${label}">
      <path d="M74 36V206H464" fill="none" stroke="#d9d9d3"/>
      <text x="66" y="211" text-anchor="end" ${t}>${fmt(y1, 3)}</text><text x="66" y="51" text-anchor="end" ${t}>${fmt(y2, 3)}</text>
      <text x="74" y="228" ${t}>${fmt(x1, 3)}</text><text x="458" y="228" text-anchor="end" ${t}>${fmt(x2, 3)}</text>
      <text x="8" y="20" ${t}>${yl}</text><text x="266" y="252" text-anchor="middle" ${t}>${xl}</text>
      <path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="#252524" stroke-width="3" stroke-linecap="round"/>
      ${mark ? `<path d="M${X(mark[0])} 206V${Y(mark[1])}H74" fill="none" stroke="#252524" stroke-dasharray="4 5"/><circle cx="${X(mark[0])}" cy="${Y(mark[1])}" r="8" fill="#252524" stroke="#fff" stroke-width="3"/>` : ''}</svg>`
  }

  // ---------- Views: html() draws the form, update() refreshes results ----------
  const E = [
    { k: 'v', core: 'voltageV', name: 'Voltage', help: 'The push from the battery', uk: 'uv', units: [['V', 'V'], ['mV', 'mV']], to: C.toBaseVoltage, from: C.fromBaseVoltage },
    { k: 'i', core: 'currentA', name: 'Current', help: 'How much electricity flows', uk: 'ui', units: [['A', 'A'], ['mA', 'mA']], to: C.toBaseCurrent, from: C.fromBaseCurrent },
    { k: 'r', core: 'resistanceOhm', name: 'Resistance', help: 'How strongly the coil resists the flow', uk: 'ur', units: [['ohm', 'Ω'], ['mohm', 'mΩ'], ['kohm', 'kΩ']], to: C.toBaseResistance, from: C.fromBaseResistance },
    { k: 'p', core: 'powerW', name: 'Power', help: 'The heat the coil makes', uk: 'up', units: [['W', 'W'], ['mW', 'mW']], to: C.toBasePower, from: C.fromBasePower },
  ]
  const UNITS1 = { uv: 'V', ui: 'A', ur: 'ohm', up: 'W' }
  const FIELD_NAME = { v: 'voltage', i: 'current', r: 'resistance', p: 'power' }

  const deviceField = () => `<div class="field"><label for="f-dev">Your device</label><div class="control"><select id="f-dev" data-k="dev" data-render>
    ${GROUPS.map(([g, f]) => `<optgroup label="${g}">${Object.entries(DEVICES).filter(([, x]) => x.fit[0] === f).map(([k, x]) => `<option value="${k}"${S.dev === k ? ' selected' : ''}>${x.name}</option>`).join('')}</optgroup>`).join('')}
  </select></div>${official(`products/${DEVICE_PAGES[S.dev] || `lookah-${S.dev}`}/`, `View ${DEVICES[S.dev].name} on lookah.com`)}</div>${DEVICES[S.dev].fit === 's7' ? seg('part', 'Coil family', [['s', 'Seahorse'], ['7', '710 dish']]) : ''}`

  // Compatibility and descriptions come from the coil pages on lookah.com.
  const FITS = {
    s: ['Seahorse', 'coils', [['Type I, quartz', '1.2 Ω. Clean flavor with medium vapor. More fragile than the others.'], ['Type II, ceramic rods', '1.2 Ω. Heats fast and makes dense vapor. Good for harder concentrates.'], ['Type III, ceramic tube', '0.6 Ω. The widest airway. Heats more slowly and clogs less often.'], ['Type IV, quartz with 4 air holes', '1.2 Ω. More airflow, and tougher than Type I.'], ['Type V, see-through quartz', '1.2 Ω. A balance of flavor and durability, and you can watch the vapor.']]],
    7: ['710', 'dish coils', [['Type A, dish', 'Best for taste. Large heating surface with air all around.'], ['Type B, dual hole', 'Best for thick vapor. Heats quickly.'], ['Type C, square', 'Best for saving wax. Use small amounts.'], ['Type D, see-through', 'A balance of taste and vapor. You can see how much is left.']]],
    c: ['510', 'thread', [['510 cartridges', 'Check that the size fits your battery, and check the resistance on the cartridge.']]],
    wax: ['510', 'thread', [['510 cartridges', 'Check that the size fits your battery, and check the resistance on the cartridge.'], ['LOOKAH 510 wax atomizers, Type A to D', 'For wax. LOOKAH lists this device as a match.']]],
    910: ['910', 'dish coils', [['LOOKAH 910 quartz dish coil', 'Made for the Octopus and Mini Dragon Egg. A 710 coil is a different part.']]],
    hammer: ['Hammer', 'coils', [['LOOKAH Hammer quartz coil', 'An insert-style coil made only for the Hammer.']]],
  }

  const VIEWS = {
    fit: {
      html() {
        const D = DEVICES[S.dev]
        if (!D.fit.includes(S.part)) S.part = D.fit[0]
        return layout(`<div class="stack">${deviceField()}</div>`)
      },
      update() {
        const family = S.part === '9' ? (S.dev === 'hammer' ? 'hammer' : '910') : ['load', 'firebee'].includes(S.dev) ? 'wax' : S.part
        const [name, unit, list] = FITS[family]
        const page = i => COIL_PAGES[family][i]
        return answer(`${DEVICES[S.dev].name} uses`, name, unit, list.length > 1 ? 'These options fit:' : 'This is the one that fits:')
          + `<div class="fits">${list.map(([t, d], i) => `<div class="note"><b>${t}</b>${d}${page(i) ? official(`products/${page(i)}/`, `View<span class="sr"> ${t}</span> on lookah.com`) : ''}</div>`).join('')}</div>`
          + `<div class="next">${link('device', { dev: S.dev, part: S.part }, 'Compare heat settings', true)}${family === 's' ? official('blog/ultimate-guide-to-lookah-seahorse-coils-and-tips', 'Read the coil guide', 'btn') : ''}</div>`
      },
    },
    device: {
      html() {
        const D = DEVICES[S.dev]
        if (!D.fit.includes(S.part)) S.part = D.fit[0]
        const levels = D.v || D.w
        if (!levels[S.lvl]) S.lvl = '1'
        const own = S.part === '7' || S.part === 'c'
        return layout(`<div class="stack">
          ${deviceField()}
          ${S.part === 's' ? `<div class="field"><label for="f-coil">Your coil</label><p class="help">Not sure? See the name on the coil box.</p><div class="control"><select id="f-coil" data-k="coil">
            ${Object.entries(COILS).map(([k, [n, r]]) => `<option value="${k}"${S.coil === k ? ' selected' : ''}>${n} (${r} Ω)</option>`).join('')}</select></div></div>` : ''}
          ${own ? field('r', S.part === 'c' ? 'Cartridge resistance' : 'Coil resistance', { unit: 'Ω', help: S.part === 'c' ? 'Look on the cartridge or its box, or ask the maker.' : 'LOOKAH does not list this online. Measure it with an ohm meter, or ask <a href="https://www.lookah.com/support" target="_blank" rel="noopener">LOOKAH support</a>.' }) : ''}
          ${seg('lvl', 'Heat setting', levels.map((x, i) => [String(i), D.v ? `${x.toFixed(1)} V` : `${x} W`]))}</div>`)
      },
      update() {
        const D = DEVICES[S.dev]
        const i = Number(S.lvl)
        const levels = D.v || D.w
        const mood = i === 0 ? 'Lowest setting: lighter vapor and more flavor.' : i === levels.length - 1 ? 'Highest setting: thicker, warmer vapor.' : 'Middle setting: a balance of flavor and vapor.'
        const bars = (vals, text) => `<div class="levels">${vals.map((v, j) => `<div${j === i ? ' class="on"' : ''}><span>${D.v ? `${D.v[j].toFixed(1)} V` : `Setting ${j + 1}`}</span><span class="meter"><i style="width:${v / Math.max(...vals) * 100}%"></i></span><b>${text(v, j)}</b></div>`).join('')}</div>`
        if (D.w) {
          return answer(`${D.name}, setting ${i + 1}`, D.w[i], 'W', mood)
            + bars(D.w, (w, j) => D.f ? `${w} W, ${D.f[j]} °F` : `${w} W`)
            + (D.f ? note('', 'About the temperatures', 'These are the temperatures LOOKAH publishes for each setting.') : '')
            + note('', 'Nothing to calculate', 'This device sets the power for you, so you don’t need to know the coil resistance.')
        }
        const r = S.part === 's' ? COILS[S.coil][1] : pos(S.r)
        if (!r) return waiting(S.part === 'c' ? 'Enter your cartridge resistance to see the power at each setting.' : 'Enter your coil resistance to see the power at each setting.') + note('', mood, 'You can choose a setting by feel. Start low and go up.')
        const all = D.v.map(v => C.solveOhmsLaw({ voltageV: v, resistanceOhm: r }))
        const x = all[i]
        const low = S.dev === 'seahorse-mini' ? 0.4 : S.dev === 'egg' ? 0.8 : 0
        const outside = low && (r < low || r > 10)
        return answer(`${D.name} at ${D.v[i].toFixed(1)} V gives about`, fmt(x.powerW, 3), 'W', mood)
          + bars(all.map(a => a.powerW), w => `${fmt(w, 3)} W`)
          + (outside ? note('bad', 'Outside the supported range', `LOOKAH lists ${low} to 10 Ω for this device.`) : '')
          + facts([['Coil resistance', `${fmt(r)} Ω`], ['Current', `${fmt(x.currentA, 3)} A`]])
          + note('', 'This is an estimate', 'It assumes the coil gets the full voltage on the setting. Real power is a little lower, and changes with battery level and coil temperature.')
          + math([`Power = V² ÷ R = ${D.v[i]}² ÷ ${fmt(r)} = ${fmt(x.powerW)} W`])
      },
    },
    power: {
      html: () => layout(`<h2>Type any two values</h2>
        ${presets([
          ['4.2 V and 0.2 Ω', { ...UNITS1, v: '4.2', r: '0.2', known: 'rv' }],
          ['3.6 V and 1.2 Ω', { ...UNITS1, v: '3.6', r: '1.2', known: 'rv' }],
          ['25 W and 0.5 Ω', { ...UNITS1, p: '25', r: '0.5', known: 'pr' }],
          ['Clear', { v: '', i: '', r: '', p: '', known: '' }],
        ])}
        <div class="stack">${E.map(e => field(e.k, e.name, { help: e.help, units: e.units, uk: e.uk, tag: true })).join('')}</div>`),
      update() {
        const known = [...S.known]
        const input = {}
        for (const e of E) {
          if (!known.includes(e.k)) continue
          const v = num(S[e.k])
          input[e.core] = S[e.k].trim() === '' ? null : v === null ? NaN : e.to(v, S[e.uk])
        }
        const r = C.solveOhmsLaw(input, known.map(k => FIELD_NAME[k]))
        for (const e of E) {
          const mine = known.includes(e.k)
          const el = $(`#f-${e.k}`)
          if (!mine) el.value = r.ok ? fmt(e.from(r[e.core], S[e.uk])) : ''
          $(`#c-${e.k}`).className = `control${mine ? '' : ' calc'}`
          $(`#tag-${e.k}`).textContent = mine ? 'You entered' : r.ok ? 'Calculated' : ''
        }
        if (!r.ok) return waiting(r.reason === 'invalid-value' ? 'Use numbers greater than zero.' : 'Fill in one more value to see the result.')
        const { voltageV: V, currentA: A, resistanceOhm: R, powerW: W } = r
        return answer('Your coil gets', fmt(W), 'W', `At <b>${fmt(V)} V</b>, a <b>${fmt(R)} Ω</b> coil draws <b>${fmt(A)} A</b>.`)
          + viz(scaleSvg({ value: A, max: 40, unit: 'A', zones: [[20, '#8fcfae', 'Up to 20 A'], [30, '#f0c274', '20 to 30 A'], [40, '#e58a8a', 'Over 30 A']] }), 'Current through the coil. If a battery feeds it directly, check the continuous rating printed on that battery.')
          + (r.warnings.length ? r.warnings.map(w => note(w.severity === 'warning' ? 'bad' : 'warn', { 'high-voltage': 'More than one battery cell', 'high-current': 'High battery current', 'very-high-current': 'Very high battery current', 'low-resistance': 'Very low resistance', 'high-power': 'High power' }[w.code] || 'Please check', esc(w.message))).join('')
            : note('ok', 'Nothing unusual here', 'These values are within the common ranges this tool checks.'))
          + math([`Power = V² ÷ R = ${fmt(V)}² ÷ ${fmt(R)} = ${fmt(W)} W`, `Current = V ÷ R = ${fmt(V)} ÷ ${fmt(R)} = ${fmt(A)} A`])
          + `<div class="next">${link('heat', { p: fmt(W) }, 'How fast will it heat up?')}</div>`
      },
    },

    voltage: {
      html: () => layout(`<h2>Your target</h2>
        ${presets([['15 W on 0.2 Ω', { p: '15', r: '0.2' }], ['30 W on 0.5 Ω', { p: '30', r: '0.5' }], ['10 W on 1.2 Ω', { p: '10', r: '1.2' }]])}
        <div class="stack">
        ${field('p', 'Power you want', { unit: 'W', range: [1, 100, 1] })}
        ${field('r', 'Coil resistance', { unit: 'Ω', help: 'Measured at room temperature', range: [0.05, 3, 0.01] })}
        ${seg('hot', 'Include the change when hot?', [['no', 'No, keep it simple'], ['yes', 'Yes']])}
        ${S.hot === 'yes' ? alloyField() + tuSeg() + `<div class="pair">${field('t0', 'Room', { unit: `°${S.tu}` })}${field('t1', 'Coil when hot', { unit: `°${S.tu}` })}</div>` : ''}</div>`),
      update() {
        const m = alloyOf(S.alloy)
        const [p, r] = [pos(S.p), pos(S.r)]
        if (!p || !r) return waiting('Enter power and resistance greater than zero.')
        const hot = S.hot === 'yes'
        const [t0, t1] = [toC(num(S.t0), S.tu), toC(num(S.t1), S.tu)]
        if (hot && (t0 === null || t1 === null)) return waiting('Enter both temperatures.')
        const x = C.calculateTargetPower({ targetPowerW: p, coldResistanceOhm: r, ...(hot ? { tcrPpm: m.tcrPpm, referenceTempC: t0, operatingTempC: t1 } : {}) })
        const V = x.requiredVoltageV
        const h = x.hotState
        return answer('You need', fmt(V), 'V', `That gives <b>${fmt(p)} W</b> on a <b>${fmt(r)} Ω</b> coil and draws <b>${fmt(x.requiredCurrentA)} A</b>.`)
          + viz(scaleSvg({ value: V, max: 8.4, unit: 'V', zones: [[3.2, '#d9d9d3', 'Step down'], [4.2, '#8fcfae', 'One cell'], [8.4, '#f0c274', 'Boost or two cells']] }), 'A single lithium cell runs from about 3.2 V to 4.2 V. A regulated device steps the voltage up or down for you.')
          + (x.requiredCurrentA > 20 ? note('warn', 'High coil current', 'Check that your device and battery are rated for this current.') : '')
          + (h ? `<h3>When the coil is hot</h3>${facts([['Resistance becomes', `${fmt(h.hotResistanceOhm)} Ω`], ['Voltage needed', `${fmt(h.requiredVoltageV)} V`], ['Current', `${fmt(h.requiredCurrentA)} A`], ['Power if voltage stays the same', `${fmt(h.powerAtFixedColdVoltageW)} W`]])}`
            : hot ? note('bad', 'Temperature is out of range', 'The simple resistance formula does not work at this temperature.')
            : note('', 'Resistance changes with heat', 'Most wires gain resistance as they get hot, so the voltage needed can rise. Choose Yes to include this.'))
          + math([`Voltage = √(P × R) = √(${fmt(p)} × ${fmt(r)}) = ${fmt(V, 6)} V`, `Current = √(P ÷ R) = √(${fmt(p)} ÷ ${fmt(r)}) = ${fmt(x.requiredCurrentA, 6)} A`])
      },
    },

    temp: {
      html: () => layout(`${seg('mode', 'What do you want to find?', [['read', 'Temperature now'], ['target', 'Resistance at a temperature']])}
        <div class="stack" style="margin-top:18px">
        ${alloyField(true)}
        ${S.alloy === 'custom' ? field('tcr', 'TCR', { unit: 'ppm/°C', help: 'From the wire data sheet' }) : ''}
        ${tuSeg()}
        <div class="pair">${field('r0', 'Cold resistance', { unit: 'Ω' })}${field('t0', 'Room temperature', { unit: `°${S.tu}` })}</div>
        ${S.mode === 'read' ? field('rh', 'Resistance while hot', { unit: 'Ω', help: 'Read it from your device while the coil is on' }) : field('t1', 'Target temperature', { unit: `°${S.tu}`, range: S.tu === 'F' ? [80, 660, 5] : [25, 350, 5] })}
        </div>`, '<section class="panel wide" aria-label="Lookup table"><h2>Quick lookup table</h2><div class="scroll" id="table"></div></section>'),
      update() {
        const m = S.alloy === 'custom' ? null : alloyOf(S.alloy)
        const read = S.mode === 'read'
        const tcr = m ? m.tcrPpm : pos(S.tcr)
        const [r0, t0, rh, t1] = [pos(S.r0), toC(num(S.t0), S.tu), pos(S.rh), toC(num(S.t1), S.tu)]
        const table = $('#table')
        table.innerHTML = '<p class="muted">Fill in the values above to see the table.</p>'
        if (!tcr || !r0 || t0 === null || (read ? !rh : t1 === null)) return waiting('Fill in every box with a valid number.')
        const x = C.calculateTcr({ tcrPpm: tcr, coldResistanceOhm: r0, referenceTempC: t0, ...(read ? { hotResistanceOhm: rh } : { targetTempC: t1 }) })
        if (!x.ok) return waiting(x.message)
        const T = read ? x.fromHotResistance.estimatedTempC : t1
        const R = read ? rh : x.fromTargetTemp.resistanceOhm
        table.innerHTML = `<table><thead><tr><th>Temperature</th><th>Resistance</th><th>Change from cold</th></tr></thead><tbody>${x.table.map(q => `<tr${!read && Math.abs(q.tempC - t1) < 0.5 ? ' class="hit"' : ''}><td>${showT(q.tempC, S.tu)}</td><td>${q.resistanceOhm.toFixed(4)} Ω</td><td>${q.deltaOhm >= 0 ? '+' : ''}${((q.ratio - 1) * 100).toFixed(1)}%</td></tr>`).join('')}</tbody></table>`
        const temps = v => S.tu === 'F' ? C.celsiusToFahrenheit(v) : v
        // How far the answer moves if the meter is off by 0.005 Ω.
        const err = 0.005 / (r0 * x.alphaPerC)
        const odd = T > 400 || T < -20
        if (read && odd) {
          return waiting('These readings do not give a believable temperature.')
            + note('bad', 'Check your readings', 'The answer falls outside −20 to 400 °C, where this simple formula is useful. A loose connection or the wrong wire type is a likely cause.')
            + (x.isLowTcrWarning ? note('bad', 'This wire is not suited to temperature readings', 'Its resistance barely changes with heat, so a tiny meter error looks like a huge temperature change.') : '')
        }
        const big = read ? fmt(temps(T)) : fmt(R, 5)
        return answer(read ? 'Your coil is about' : 'Your coil should read', big, read ? `°${S.tu}` : 'Ω', read ? `That is <b>${showDT(Math.abs(T - t0), S.tu)}</b> ${T >= t0 ? 'above' : 'below'} room temperature.` : `At <b>${showT(t1, S.tu)}</b>, up from <b>${fmt(r0)} Ω</b> when cold.`)
          + (odd ? note('warn', 'Outside the useful range', 'The simple formula is a poor guide below −20 °C or above 400 °C.') : '')
          + (x.isLowTcrWarning ? note('bad', 'This wire is not suited to temperature readings', 'Its resistance barely changes with heat, so a tiny meter error looks like a huge temperature change.') : '')
          + viz(lineSvg({ pts: x.table.map(q => [temps(q.tempC), q.resistanceOhm]), mark: odd ? null : [temps(T), R], xl: `Temperature (°${S.tu})`, yl: 'Resistance (Ω)', label: 'Resistance rises in a straight line as temperature rises' }))
          + note(err > 25 ? 'warn' : '', 'How much can you trust it?', `If your meter is off by just 0.005 Ω, the temperature moves by about ${fmt(S.tu === 'F' ? err * 1.8 : err, 2)} °${S.tu}.`)
          + math([read ? `T = room + (hot ÷ cold − 1) ÷ TCR` : `R = cold × (1 + TCR × temperature rise)`,
            read ? `T = ${fmt(t0)} + (${fmt(rh)} ÷ ${fmt(r0)} − 1) ÷ ${fmt(x.alphaPerC)} = ${T.toFixed(2)} °C` : `R = ${fmt(r0)} × (1 + ${fmt(x.alphaPerC)} × ${fmt(t1 - t0)}) = ${R.toFixed(5)} Ω`,
            'This is a straight-line estimate. Real wire curves slightly.'])
      },
    },

    coil: {
      html: () => layout(`<h2>Design your coil</h2>
        ${presets([
          ['Single coil', { alloy: 'ss316l', size: 'awg', awg: '26', id: '3', wraps: '7', legs: '10', gap: '0', n: '1' }],
          ['Dual coil', { alloy: 'ni80', size: 'awg', awg: '26', id: '3', wraps: '6', legs: '10', gap: '0', n: '2' }],
          ['Spaced coil', { alloy: 'ni200', size: 'awg', awg: '28', id: '3', wraps: '10', legs: '10', gap: '0.3', n: '1' }],
        ])}
        <div class="stack">${alloyField()}${sizeField()}
        ${field('wraps', 'Number of wraps', { range: [1, 25, 0.5] })}
        ${field('id', 'Inside diameter', { unit: 'mm', help: 'The width of the rod you wrap around', range: [1, 6, 0.1] })}
        <div class="pair">${field('gap', 'Gap between wraps', { unit: 'mm' })}${field('legs', 'Both legs, total', { unit: 'mm' })}</div>
        ${seg('n', 'Number of coils (in parallel)', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']])}
        ${field('p', 'Power you plan to use', { unit: 'W', range: [1, 150, 1] })}</div>`),
      update() {
        const m = alloyOf(S.alloy)
        const d = wireMm()
        const [id, wraps, legs, gap, p] = [pos(S.id), pos(S.wraps), num(S.legs), num(S.gap), pos(S.p)]
        if (!d || !id || !wraps || legs === null || gap === null || !p) return waiting('Fill in every box with a valid number.')
        const n = Number(S.n)
        const x = C.calculateCoilResistance({ resistivityOhmMm2PerM: m.resistivityOhmMm2PerM, densityGPerCm3: m.densityGPerCm3, wireDiameterMm: d, innerDiameterMm: id, wraps, legLengthMm: legs, coilCount: n, wrapSpacingMm: gap, referencePowerW: p })
        if (!x.ok) return waiting(x.message)
        const R = x.totalResistanceOhm
        const len = x.singleCoilWireLengthMm
        const width = wraps * (d + gap)
        return answer(n > 1 ? `Your ${n} coils together measure` : 'Your coil will measure', fmt(R, 3), 'Ω', n > 1 ? `Each coil is <b>${fmt(x.singleCoilResistanceOhm, 3)} Ω</b>. Side by side, the total drops.` : `When cold, using <b>${fmt(len, 3)} mm</b> of wire.`)
          + viz(coilSvg({ d, id, wraps, gap, legs }), `Side view of one coil: about ${fmt(width, 3)} mm wide. Leg length is shortened.${wraps > 60 ? ' Only the first 60 wraps are drawn.' : ''}`)
          + (R < 0.1 ? note('bad', 'Very low resistance', 'Many devices refuse to fire below 0.1 Ω. Add wraps or use thinner wire.') : '')
          + facts([['Wire to cut per coil', `${fmt(len, 3)} mm`], ['Total wire weight', `${fmt(x.totalMassG, 3)} g`], ['Heating surface', `${fmt(x.totalSurfaceAreaMm2, 3)} mm²`], [`Heat flux at ${fmt(p)} W`, `${fmt(x.heatFluxMwPerMm2, 3)} mW/mm²`]])
          + note('', 'Expect a small difference', 'Real wire varies by up to about 10%. Always measure the finished coil before using it.')
          + math([`Resistance = resistivity × length ÷ wire area`, `= ${fmt(m.resistivityOhmMm2PerM)} × ${fmt(len / 1000)} m ÷ ${fmt(x.crossSectionMm2)} mm² = ${fmt(x.singleCoilResistanceOhm)} Ω`, n > 1 ? `${fmt(x.singleCoilResistanceOhm)} ÷ ${n} coils = ${fmt(R)} Ω` : ''])
          + `<div class="next">${link('voltage', { p: S.p, r: fmt(R) }, `Voltage for ${fmt(p)} W`, true)}${link('heat', { by: 'wire', alloy: m.id, ...sizeParams(), len: fmt(len * n), p: S.p }, 'Heat-up time')}${link('temp', { mode: 'target', alloy: m.id, r0: fmt(R) }, 'Resistance when hot')}</div>`
      },
    },

    heat: {
      html: () => layout(`<h2>Your coil</h2>
        ${presets([['26 AWG steel, 80 mm', { by: 'wire', alloy: 'ss316l', size: 'awg', awg: '26', len: '80', p: '15' }], ['0.08 g wire at 15 W', { by: 'mass', m: '0.08', c: '0.46', p: '15', t0: '25', t1: '230', tu: 'C' }]])}
        <div class="stack">
        ${field('p', 'Power', { unit: 'W', range: [1, 150, 1] })}
        ${seg('by', 'Describe the wire by', [['wire', 'Size and length'], ['mass', 'Weight']])}
        ${S.by === 'wire' ? alloyField() + sizeField() + field('len', 'Total wire length', { unit: 'mm', range: [10, 500, 1] })
          : `<div class="pair">${field('m', 'Wire weight', { unit: 'g' })}${field('c', 'Specific heat', { unit: 'J/g°C' })}</div>`}
        ${tuSeg()}
        <div class="pair">${field('t0', 'Start', { unit: `°${S.tu}` })}${field('t1', 'Target', { unit: `°${S.tu}` })}</div></div>`),
      update() {
        const m = alloyOf(S.alloy)
        const wire = S.by === 'wire'
        const mass = wire ? C.calculateWireMassG({ diameterMm: wireMm() ?? NaN, lengthMm: pos(S.len) ?? NaN, densityGPerCm3: m.densityGPerCm3 }) : pos(S.m)
        const c = wire ? m.specificHeatJPerGC : pos(S.c)
        const [p, t0, t1] = [pos(S.p), toC(num(S.t0), S.tu), toC(num(S.t1), S.tu)]
        if (!p || !mass || !c || t0 === null || t1 === null) return waiting('Fill in every box with a valid number.')
        const x = C.calculateHeatUp({ powerW: p, massG: mass, specificHeatJPerGC: c, startTempC: t0, targetTempC: t1 })
        if (!x.ok) return waiting(x.message)
        const t = x.adiabaticTimeS
        return answer('At best, it gets there in', fmt(t, 3), 's', `From <b>${showT(t0, S.tu)}</b> to <b>${showT(t1, S.tu)}</b> at <b>${fmt(p)} W</b>. A real coil takes longer.`)
          + viz(coilSvg({ d: 0.4, id: 3, wraps: 8, gap: 0.12, legs: 10, color: tint(t0), h: 150 }) + `<div class="meter" style="margin:4px 6px 10px"><i id="bar" style="width:0"></i></div>`, 'Color is for illustration only.')
          + (t <= 15 ? `<button type="button" class="btn dark" id="play" data-t="${t}" data-a="${t0}" data-b="${t1}">Play at real speed</button>` : '')
          + facts([['Heats by', `${showDT(x.heatingRateCPerS, S.tu)}/s`], ['Heat needed', `${fmt(x.energyRequiredJ)} J`], ['Wire weight', `${fmt(mass)} g`], ['Heat to raise it 1 °C', `${fmt(x.thermalMassJPerC)} J`]])
          + note('', 'More watts does not mean a set temperature', 'This only counts the bare wire. Airflow, liquid, wick and metal contacts all carry heat away, and they decide where the temperature settles.')
          + math([`Heat = weight × specific heat × rise = ${fmt(mass)} × ${fmt(c)} × ${fmt(t1 - t0)} = ${fmt(x.energyRequiredJ)} J`, `Time = heat ÷ power = ${fmt(x.energyRequiredJ)} ÷ ${fmt(p)} = ${fmt(t)} s`])
      },
    },

    wires: {
      html: () => `<section class="panel"><div class="tool" style="margin-bottom:12px">
        <div role="group" aria-label="Show"><span class="legend">Can it be used to read temperature?</span><div class="presets" style="margin:7px 0 0">${[['all', 'All'], ['recommended', 'Yes'], ['limited', 'Roughly'], ['not-suitable', 'No']].map(([v, t]) => `<button type="button" class="chip" id="s-show-${v}" data-set="show" data-v="${v}" aria-pressed="${S.show === v}">${t}</button>`).join('')}</div></div>
        ${seg('sort', 'Compare by', [['tcr', 'Change with heat (TCR)'], ['res', 'Resistance']])}</div>
        <p class="help">${S.sort === 'tcr' ? 'A longer bar means resistance changes more as the wire heats, so temperature is easier to read.' : 'A longer bar means more resistance from the same length of wire.'} Tap a wire for details.</p><div id="out"></div></section>`,
      update() {
        const key = S.sort === 'tcr' ? 'tcrPpm' : 'resistivityOhmMm2PerM'
        const max = Math.max(...C.WIRE_MATERIALS.map(m => m[key]))
        const label = { 'recommended': 'Yes', 'limited': 'Roughly', 'not-suitable': 'No' }
        return C.WIRE_MATERIALS.filter(m => S.show === 'all' || m.tcSuitability === S.show).sort((a, b) => b[key] - a[key]).map(m => `
          <details class="wire"><summary><h3>${esc(m.name)}</h3><span class="muted">${fmt(m[key])} ${S.sort === 'tcr' ? 'ppm' : 'Ω·mm²/m'}</span><span class="meter"><i style="width:${Math.max(0.5, m[key] / max * 100)}%"></i></span><span class="pill ${m.tcSuitability}">Temp: ${label[m.tcSuitability]}</span></summary>
          <div class="body"><p>${esc(m.notes)}</p>${facts([['TCR', `${m.tcrPpm} ppm/°C`], ['Resistivity', `${m.resistivityOhmMm2PerM} Ω·mm²/m`], ['Density', `${m.densityGPerCm3} g/cm³`], ['Specific heat', `${m.specificHeatJPerGC} J/g°C`]], 'four')}
          <div class="next">${link('coil', { alloy: m.id }, 'Design a coil with it', true)}${link('temp', { alloy: m.id }, 'Use it for temperature')}</div></div></details>`).join('')
      },
    },

    learn: {
      html: () => {
        const block = rows => `<div class="cards">${rows.map(([t, b]) => `<div class="card"><h3>${t}</h3><p class="muted" style="margin-top:6px">${b}</p></div>`).join('')}</div>`
        return `<h2 style="margin-bottom:14px">Think of water in a pipe</h2>${block([
          ['Voltage (V)', 'The water pressure. More voltage pushes harder.'],
          ['Current (A)', 'How much water flows. This is what your battery has to supply.'],
          ['Resistance (Ω)', 'How narrow the pipe is. Lower resistance lets more current through.'],
          ['Power (W)', 'The work being done. In a coil, all of it becomes heat.'],
          ['TCR (ppm/°C)', 'How much a wire’s resistance changes for each degree. A high TCR lets a device sense temperature.'],
          ['AWG', 'Wire gauge. A higher number means a thinner wire with more resistance.'],
        ])}<h2 class="sub">Four common mistakes</h2>${block([
          ['“30 W means a certain temperature.”', 'No. Power is how fast heat goes in. Temperature depends on how fast it leaves through air, liquid and metal parts.'],
          ['“My reading must be right.”', 'Loose screws and dirty contacts add resistance. On a 0.15 Ω coil, an extra 0.01 Ω can look like a 10 °C rise with Ni200 and far more with steel.'],
          ['“The formula is exact.”', 'It assumes a straight line. Real wire curves slightly, so use the maker’s data table when accuracy matters.'],
          ['“Any wire can control temperature.”', 'Kanthal A1 barely changes with heat, and Ni80 changes too little to read reliably. Use them by watts only.'],
        ])}<h2 class="sub">The formulas</h2><div class="panel">${[
          'V = I × R', 'P = V × I = V² ÷ R = I² × R', 'V = √(P × R)', 'R(T) = R₀ × [1 + TCR × (T − T₀)]', 'T = T₀ + (R ÷ R₀ − 1) ÷ TCR', 'Heating rate = P ÷ (m × c)', 'Coil R = resistivity × length ÷ wire area',
        ].map(f => `<p class="eq">${f}</p>`).join('')}<p class="help" style="margin-top:10px">In these formulas, TCR is the ppm value divided by 1,000,000.</p></div>
        <h2 class="sub">Where the data comes from</h2><p class="muted">TCR values come from the Vapetime TCR chart, Thermometrics RTD references and Evolv community measurements. Resistivity, density and specific heat are typical published engineering values.</p>`
      },
    },
  }

  // ---------- Home ----------
  const ICONS = {
    device: '<path d="M14 58h12V44H14zM34 58h12V32H34zM54 58h12V18H54z"/>',
    fit: '<path d="M26 14h28v18H26zM30 32v8h20v-8M22 40h36v26H22zM32 53h16"/>',
    power: '<path d="M44 12 24 44h15l-5 24 22-34H41z"/>',
    voltage: '<path d="M14 54a27 27 0 1 1 52 0M40 50l13-19"/><circle cx="40" cy="51" r="4"/>',
    temp: '<path d="M34 46V18a6 6 0 0 1 12 0v28a12 12 0 1 1-12 0zM40 30v26M54 20h8M54 30h6M54 40h8"/>',
    coil: '<path d="M8 26h10l6 30 6-30 6 30 6-30 6 30 6-30 6 30h12"/>',
    heat: '<circle cx="40" cy="44" r="23"/><path d="M40 44V30M33 12h14M40 12v9"/>',
    wires: '<path d="M14 22h52M14 40h38M14 58h22"/>',
  }
  const cards = (keys, cls) => `<div class="cards ${cls}">${keys.map(k => `<a class="card" href="#/${k}"><span class="icon"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg></span><h3>${TOOLS[k].q}</h3><p>${TOOLS[k].d}</p><p class="need">${TOOLS[k].need}</p></a>`).join('')}</div>`
  const section = (title, text) => `<h2 class="sub lead">${title}</h2><p class="muted lead-text">${text}</p>`
  const home = () => `<div class="intro"><p class="name">LOOKAH Coil Calculator</p><h1>What do you want to know about your coil?</h1><p>Pick a question. You don’t need to know any formulas.</p></div>
    ${section('For LOOKAH devices', 'Uses the specifications of our own products.')}${cards(PRODUCT, '')}
    ${section('For any coil or brand', 'Universal calculators for voltage, current, resistance, power, wire and temperature.')}${cards(Object.keys(ICONS).filter(k => !PRODUCT.includes(k)), 'home')}
    <a class="card row" href="#/learn"><h3>New to this?</h3><p>Learn the basics in two minutes</p></a>`

  // ---------- Runtime ----------
  function refresh() {
    run++
    const view = VIEWS[tool]
    if (!view || !view.update) return
    mathOpen = $('details.math')?.open ?? mathOpen
    $('#out').innerHTML = view.update()
    const mini = $('#mini')
    if (mini) mini.innerHTML = `<span>${$('.answer .q').textContent}</span><b>${$('.answer .big').innerHTML}</b>`
    for (const el of $$('input[type=text][data-k]')) {
      const signed = ['t0', 't1', 'legs', 'gap'].includes(el.dataset.k)
      const bad = el.value.trim() !== '' && (signed ? num(el.value) : pos(el.value)) === null
      el.parentElement.classList.toggle('bad', bad)
      el.setAttribute('aria-invalid', bad)
    }
    const q = new URLSearchParams(Object.entries(S).filter(([k, v]) => v !== DEFAULTS[tool][k]))
    history.replaceState(null, '', `#/${tool}${String(q) ? `?${q}` : ''}`)
  }

  function render(focusId) {
    const t = TOOLS[tool]
    $('#main').innerHTML = t ? `<div class="intro"><h1>${t.q}</h1><p>${t.d}</p>${SCOPE[tool] ? `<p class="scope">${SCOPE[tool]}</p>` : ''}</div>${VIEWS[tool].html()}` : home()
    refresh()
    if (focusId) document.getElementById(focusId)?.focus()
  }

  function route() {
    const [path, query] = location.hash.replace(/^#\/?/, '').split('?')
    tool = Object.hasOwn(TOOLS, path) ? path : ''
    S = state[tool] || {}
    for (const [k, v] of new URLSearchParams(query || '')) {
      if (!Object.hasOwn(S, k)) continue
      if (CHOICES[k] && !CHOICES[k].includes(v)) continue
      if (k === 'alloy' && !C.getWireMaterialById(v) && !(v === 'custom' && tool === 'temp')) continue
      if (k === 'known' && !/^(?!(.).*\1)[virp]{0,2}$/.test(v)) continue
      S[k] = v.slice(0, 20)
    }
    document.title = `${tool ? TOOLS[tool].q : 'Coil Calculator'} | LOOKAH`
    $('#tabs').innerHTML = `<a href="#/"${tool ? '' : ' aria-current="page"'}>All tools</a>` + Object.entries(TOOLS).map(([k, t]) => `<a href="#/${k}"${k === tool ? ' aria-current="page"' : ''}>${t.tab}</a>`).join('')
    const tabs = $('#tabs')
    const active = $('[aria-current]', tabs)
    if (active) tabs.scrollLeft = active.offsetLeft - tabs.offsetLeft - 60
    render()
    window.scrollTo(0, 0)
  }

  function setValue(k, v) {
    if (k === 'tu' && v !== S.tu) {
      for (const key of ['t0', 't1']) {
        const n = num(S[key])
        if (n !== null) S[key] = fmt(v === 'F' ? C.celsiusToFahrenheit(n) : C.fahrenheitToCelsius(n), 5)
      }
    }
    if (tool === 'device' && k === 'dev' && v !== S.dev) Object.assign(S, { r: '', lvl: '1' })
    // The two most recently edited electrical values are treated as known.
    if (tool === 'power' && FIELD_NAME[k]) {
      const others = [...S.known].filter(x => x !== k && S[x].trim() !== '')
      if (v.trim() !== '' || S.known.includes(k)) S.known = [k, ...others].slice(0, 2).join('')
    }
    S[k] = v
  }

  document.addEventListener('input', (e) => {
    const el = e.target
    const k = el.dataset.k
    if (!k) return
    setValue(k, el.value)
    if ('render' in el.dataset) return render(el.id)
    for (const twin of $$(`[data-k="${k}"]`)) if (twin !== el) twin.value = el.value
    refresh()
  })

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, #skip')
    if (!b) return
    if (b.id === 'skip') { e.preventDefault(); $('#main').focus() }
    else if (b.dataset.set) { setValue(b.dataset.set, b.dataset.v); render(b.id) }
    else if (b.dataset.preset) { Object.assign(S, JSON.parse(b.dataset.preset)); render() }
    else if (b.id === 'mini') $('#out').scrollIntoView({ block: 'start' })
    else if (b.id === 'play') play(b)
  })

  function play(b) {
    const id = ++run
    const [t, from, to] = [b.dataset.t, b.dataset.a, b.dataset.b].map(Number)
    const start = performance.now()
    const bar = $('#bar')
    const wire = $$('#out [data-wire]')
    const tick = (now) => {
      if (id !== run) return
      const f = clamp((now - start) / 1000 / t, 0, 1)
      bar.style.width = `${f * 100}%`
      for (const w of wire) w.setAttribute('stroke', tint(from + (to - from) * f))
      if (f < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  $('#disclaimer').textContent = C.ENGINEERING_DISCLAIMER
  window.addEventListener('hashchange', route)
  route()
})()
