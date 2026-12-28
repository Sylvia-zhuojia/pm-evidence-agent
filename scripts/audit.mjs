import {execFileSync} from 'node:child_process'
import {TextDecoder} from 'node:util'

const git = (...args) => execFileSync('git',args,{maxBuffer:1024*1024})
const allow = new Set([
  '.gitignore','.github/workflows/test.yml','LICENSE','package.json','README.md','SECURITY.md','SKILL.md',
  'src/cli.mjs','src/ledger.mjs','src/model.mjs','src/render.mjs','test/agent.test.mjs',
  'examples/orbit.json','scripts/audit.mjs','scripts/demo.mjs','web/app.js','web/sample.mjs',
  'web/style.css','web/icons.svg','docs/index.html',
  'preview/desk.png','preview/mobile.png','preview/data.png','preview/conflict.png','preview/report.png'
])
const checks = [
  /(?:\/Users\/|\/home\/|[a-z]:\\Users\\)/i,
  /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,
  /(?:^|[^\d])\+?\d[\d ()-]{9,}\d(?:[^\d]|$)/m,
  /(?:github_pat_|gh[pousr]_|sk-[a-z0-9]|AKIA|Bearer\s+)[\w-]{10,}/i,
  /(?:password|token|secret|api[_-]?key|#key)\s*[:=]\s*["']?[^\s"']{6,}/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/
]
// Only browser screenshots without ancillary metadata are allowed. Review pixels separately.
function screenshot(buf) {
  if (buf.subarray(0,8).toString('hex') !== '89504e470d0a1a0a') return false
  let pos = 8
  const chunks = []
  while (pos+12 <= buf.length) {
    chunks.push(buf.toString('latin1',pos+4,pos+8))
    pos += buf.readUInt32BE(pos)+12
  }
  return pos === buf.length && /^IHDR(IDAT)+IEND$/.test(chunks.join(''))
}
const files = git('ls-files','-s','-z').toString().split('\0').filter(Boolean)
// The reviewed Lucide subset contains SVG coordinate sequences resembling phone numbers.
const sprite = git('show',':web/icons.svg').toString('utf8')
if (git('rev-parse',':web/icons.svg').toString().trim() !== 'ce70f552b593ea89921a68e7d2fd4acbd2714e71')
  throw Error('Review changed icons and license before updating the pinned Git object')
const bad = []
for (const entry of files) {
  const [meta,path] = entry.split('\t')
  if (!allow.delete(path) || !meta.startsWith('100644 ') || entry.split('\t').length !== 2)
    throw Error('Unexpected file, file mode or duplicate in Git index')
  const blob = git('show',':'+path)
  if (path.endsWith('.png')) {
    if (!screenshot(blob)) bad.push(path)
    continue
  }
  const body = new TextDecoder('utf8',{fatal:true}).decode(blob).replace(sprite,'')
  // Check public screenshot links segment by segment, not as one base64-like string.
  const tokens = body.replace(
    /https:\/\/raw\.githubusercontent\.com\/[\w-]+\/pm-evidence-agent\/main\/preview\/[a-z]+\.png/g,
    url => url.replaceAll('/', ' ')
  )
  if (body.includes('\0') || checks.some(re => re.test(body)) || /[a-z\d_+/=-]{48,}/i.test(tokens)) bad.push(path)
}
if (bad.length || allow.size) throw Error('Review staged content: '+bad.join(', ')+'; missing: '+[...allow].join(', '))
console.log('Checked '+files.length+' tracked files; review text and screenshots manually.')
