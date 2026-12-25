import {execFileSync} from 'node:child_process'
import {TextDecoder} from 'node:util'

const git = (...args) => execFileSync('git',args,{maxBuffer:1024*1024})
const allow = new Set([
  '.gitignore','.github/workflows/test.yml','LICENSE','package.json','README.md','SECURITY.md','SKILL.md',
  'src/cli.mjs','src/ledger.mjs','src/model.mjs','src/render.mjs','test/agent.test.mjs',
  'examples/orbit.json','scripts/audit.mjs'
])
const checks = [
  /(?:\/Users\/|\/home\/|[a-z]:\\Users\\)/i,
  /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,
  /(?:^|[^\d])\+?\d[\d ()-]{9,}\d(?:[^\d]|$)/m,
  /(?:github_pat_|gh[pousr]_|sk-[a-z0-9]|AKIA|Bearer\s+)[\w-]{10,}/i,
  /(?:password|token|secret|api[_-]?key|#key)\s*[:=]\s*["']?[^\s"']{6,}/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /[a-z\d_+/=-]{48,}/i
]
const files = git('ls-files','-s','-z').toString().split('\0').filter(Boolean)
const bad = []
for (const entry of files) {
  const [meta,path] = entry.split('\t')
  if (!allow.delete(path) || !meta.startsWith('100644 ') || entry.split('\t').length !== 2)
    throw Error('Unexpected file, file mode or duplicate in Git index')
  const body = new TextDecoder('utf8',{fatal:true}).decode(git('show',':'+path))
  if (body.includes('\0') || checks.some(re => re.test(body))) bad.push(path)
}
if (bad.length || allow.size) throw Error('Review staged content: '+bad.join(', ')+'; missing: '+[...allow].join(', '))
console.log('Checked '+files.length+' staged text files; manual review still required.')
