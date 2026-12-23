// Inlines the calculation core, styles and app into one offline index.html.
import { readFileSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const core = `window.CoilCalc=(function(){var exports={};var module={exports:exports};\n${read('dist/coil-calc.cjs')}\nreturn module.exports})();`
const app = read('app/app.js')

// Parsing here makes a syntax error fail the build instead of reaching the page.
for (const [name, code] of [['core', core], ['app', app]]) {
  new Script(code, { filename: name })
  if (/<\/script/i.test(code))
    throw new Error(`${name} contains a closing script tag`)
}

const base64 = file => readFileSync(new URL(file, import.meta.url)).toString('base64')
const parts = {
  '/*__CSS__*/': read('app/style.css'),
  '__INTER__': base64('app/assets/inter-latin.woff2'),
  '__LOGO__': base64('app/assets/logo.png'),
  '__ICON__': base64('app/assets/icon.png'),
  '/*__CORE__*/': core,
  '/*__APP__*/': app,
}
let html = read('app/template.html')
for (const [slot, content] of Object.entries(parts))
  html = html.replace(slot, () => content)

writeFileSync(new URL('index.html', import.meta.url), html)
