import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {brief, validate, reflections} from '../src/ledger.mjs'
import {markdown, dashboard} from '../src/render.mjs'
import {ask, propose} from '../src/model.mjs'
import {sample} from '../web/sample.mjs'

const source = 'examples/orbit.json'
const rows = JSON.parse(readFileSync(source))
const end = '2031-05-14'
test('the interactive example uses real ledger rules and excludes reflection from reports', () => {
  const demo = sample(rows)
  const b = brief(demo.rows,end)
  assert.equal(b.sections['指标'].length,4)
  assert.equal(b.sections['待办'].length,demo.plans.filter(p=>!p.done).length)
  assert.equal(b.sections['待确认'].length,1)
  for (const note of demo.rows.filter(r=>r.kind==='reflection')) assert.ok(!markdown(b).includes(note.text))
  assert.ok(demo.plans.every(p=>demo.rows.some(r=>r.key===p.key&&r.kind==='task')))
  const html = readFileSync('docs/index.html','utf8')
  assert.match(html,/default-src 'none'/)
  assert.doesNotMatch(html,/\b(?:fetch|XMLHttpRequest|localStorage|sessionStorage)\b/)
})
const week = brief(rows,end)
const result = value => async () => ({ok:true,json:async()=>({message:{content:JSON.stringify(value)}})})

test('conflicting evidence is quarantined until explicitly resolved', () => {
  assert.deepEqual(week.sections['待确认'][0].refs,['s04','s07'])
  assert.deepEqual(week.sections['当前决策'].map(i=>i.refs),[['s05']])
  const resolution = {...rows[3],id:'s12',date:end,supersedes:['s04','s07']}
  assert.equal(brief([...rows,resolution],end).sections['待确认'].length,0)
})
test('a later decision does not rewrite history', () => {
  const earlier = brief(rows,'2031-05-09')
  assert.deepEqual(earlier.sections['当前决策'][0].refs,['s01'])
  assert.deepEqual(earlier.sections['待办'][0].refs,['s02'])
  assert.deepEqual(week.sections['本期完成'][0].refs,['s06'])
})
test('period cutoffs use calendar dates', () => {
  assert.equal(week.start,'2031-05-12')
  assert.equal(brief(rows,end,'quarter').start,'2031-04-01')
  assert.equal(brief(rows,end,'month').start,'2031-05-01')
  assert.equal(brief(rows,end,'day').start,end)
  assert.throws(()=>brief(rows,'2031-02-29'))
})
test('reject bad ratios, unknown fields, duplicate IDs and cross-key replacements', () => {
  for (const patch of [{total:0},{hits:90},{raw:'no'},{id:'s01'},{supersedes:['s04']}])
    assert.throws(()=>validate([...rows,{...rows[2],id:'extra',...patch}]))
})
test('compare like populations only and quarantine ambiguous observations', () => {
  assert.match(markdown(week),/\+10\.0 个百分点/)
  const other = {...rows[9],id:'other',cohort:'different'}
  assert.match(markdown(brief([...rows,other],end)),/缺少同组基线/)
  assert.equal(brief([...rows,{...rows[9],id:'again'}],end).sections['指标'].length,0)
})
test('private notes are excluded before rendering or retrieval', async () => {
  const note = rows.at(-1).text
  assert.equal(reflections(rows,week.start,end)[0].text,note)
  for (const doc of [JSON.stringify(week),markdown(week),dashboard(week)]) assert.ok(!doc.includes(note))
  const answers = await ask(week,'夜视','stub',(url,opts)=>{
    assert.equal(url,'http://127.0.0.1:11434/api/chat')
    assert.equal(opts.redirect,'error')
    assert.ok(!opts.body.includes(note))
    return result({matches:[0,0]})()
  })
  assert.deepEqual(answers.map(a=>a.refs),[['s04','s07']])
})
test('model output cannot introduce text or promote a draft',async () => {
  const d = await propose('line A\nline B',end,'stub',result({labels:[{line:2,kind:'risk',text:'invented'}]}))
  assert.equal(d.candidates[1].text,'line B')
  assert.equal(d.candidates[0].kind,'unreviewed')
  assert.throws(()=>validate(d))
  await assert.rejects(propose('x',end,'stub',result({labels:[{line:2,kind:'risk'}]})))
  await assert.rejects(ask(week,'x','stub',result({matches:[999]})))
})
test('raw HTML is escaped in reports', () => {
  const b = brief([{...rows[0],text:'</summary><script>bad()</script>'}],end)
  for (const render of [dashboard,markdown]) assert.ok(!render(b).includes('<script>bad()'))
})
test('identical runs write one audit event', t => {
  const dir = mkdtempSync(join(tmpdir(),'pm-test-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  for (let i=0;i<2;i++) execFileSync(process.execPath,['src/cli.mjs','build',source,'--date',end,'--out',dir])
  assert.equal(JSON.parse(readFileSync(join(dir,'runs.json'))).length,1)
  assert.equal(readFileSync(join(dir,end+'-week.md'),'utf8'),markdown(week))
})
