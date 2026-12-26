import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {sample} from '../web/sample.mjs'
import {validate} from '../src/ledger.mjs'

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8')
const data = sample(JSON.parse(read('examples/orbit.json')))
validate(data.rows)
// This builder intentionally takes no path, env or workspace arguments.
const source = read('src/ledger.mjs') + '\n' + read('src/render.mjs').split('export function dashboard')[0]
const page = `<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Orbit · PM Evidence Agent</title>
<style>${read('web/style.css')}</style></head>
<body>${read('web/icons.svg')}<div id="app"></div><dialog></dialog><div role="status" id="toast"></div>
<script type="module">
${source}
const fixture = ${JSON.stringify(data,null,2).replaceAll('<','\\u003c')}
${read('web/app.js')}
</script></body></html>\n`
const target = new URL('../docs/index.html',import.meta.url)
if (process.argv.includes('--check')) {
  if (page !== read('docs/index.html')) throw Error('Run npm run demo and stage docs/index.html')
} else {
  mkdirSync(new URL('.',target),{recursive:true})
  writeFileSync(target,page)
  console.log('Demo: docs/index.html')
}
