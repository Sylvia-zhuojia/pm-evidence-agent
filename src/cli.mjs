import {readFileSync, mkdirSync, writeFileSync, renameSync, existsSync, lstatSync} from 'node:fs'
import {resolve, join} from 'node:path'
import {parseArgs} from 'node:util'
import {createHash, randomUUID} from 'node:crypto'
import {brief, reflections, validate} from './ledger.mjs'
import {markdown, dashboard} from './render.mjs'
import {propose, ask} from './model.mjs'

const help = `node src/cli.mjs
  check ledger.json
  build ledger.json --date YYYY-MM-DD [--period day|week|month|quarter]
  reflect ledger.json --date YYYY-MM-DD [--period month]
  propose notes.txt --date YYYY-MM-DD --model LOCAL_NAME
  ask ledger.json --date YYYY-MM-DD --model LOCAL_NAME --question TEXT
  Each writer accepts --out DIR (default: .local). Files are local and sensitive.`

async function main() {
  const {positionals:[command,file,...extra],values:opt} = parseArgs({
    allowPositionals:true,options:{date:{type:'string'},period:{type:'string'},
    out:{type:'string',default:'.local'},model:{type:'string'},question:{type:'string'},help:{type:'boolean'}}
  })
  if (opt.help || !command) return console.log(help)
  if (!['check','build','reflect','propose','ask'].includes(command) || !file || extra.length) throw Error(help)
  if (!lstatSync(file).isFile()) throw Error('Choose a regular file')
  const input = readFileSync(file,'utf8')
  const dir = resolve(opt.out)
  const save = (name, body) => {
    mkdirSync(dir,{recursive:true,mode:0o700})
    if (lstatSync(dir).isSymbolicLink()) throw Error('Output cannot be a symlink')
    const target = join(dir,name)
    if (target === resolve(file)) throw Error('Refusing to replace source')
    const tmp = join(dir,'.' + randomUUID())
    writeFileSync(tmp, body, {flag:'wx',mode:0o600})
    renameSync(tmp,target)
  }
  const json = data => JSON.stringify(data,null,2) + '\n'
  if (command === 'propose') {
    if (!opt.model) throw Error('Choose an installed local model')
    const draft = await propose(input, opt.date, opt.model)
    save('private-draft.json', json(draft))
    return console.log('private-draft.json: inspect locally before promoting any line.')
  }
  const rows = validate(JSON.parse(input))
  if (command === 'check') return console.log('OK:',rows.length,'records')
  const b = brief(rows,opt.date,opt.period ?? (command === 'reflect' ? 'month' : 'week'))
  const key = b.end + '-' + b.period
  if (command === 'ask') {
    const answers = await ask(b,opt.question,opt.model)
    if (!answers.length) console.log('未找到相关证据。')
    for (const item of answers) console.log('[%s] %s 〔%s〕',item.category,item.text,item.refs.join(', '))
    return
  }
  if (command === 'reflect') {
    const notes = reflections(rows,b.start,b.end)
    save('private-' + key + '.json',json(notes))
    return console.log('Local reflections:',notes.length)
  }
  const report = markdown(b)
  const page = dashboard(b)
  const digest = createHash('sha256').update(report).update(page).digest('hex')
  const logPath = join(dir,'runs.json')
  if (existsSync(logPath) && !lstatSync(logPath).isFile()) throw Error('Invalid log path')
  const runs = existsSync(logPath) ? JSON.parse(readFileSync(logPath,'utf8')) : []
  if (!Array.isArray(runs)) throw Error('Invalid run history')
  save(key + '.md',report)
  save(key + '.html',page)
  if (runs.findLast(r => r.period === key)?.digest !== digest) {
    runs.push({at:new Date().toISOString(),period:key,digest,conflicts:b.sections['待确认'].length})
    save('runs.json',json(runs))
  }
  console.log(key + '.md · ' + key + '.html · unresolved:', b.sections['待确认'].length)
}

main().catch(err => {
  // JSON syntax errors can contain excerpts from private input.
  console.error(err instanceof SyntaxError ? 'Invalid JSON; inspect locally.' : err.message)
  process.exitCode = 1
})
