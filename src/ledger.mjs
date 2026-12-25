const types = new Set(['decision', 'task', 'done', 'risk', 'metric', 'reflection'])
const validId = value => typeof value === 'string' && /^[a-z][a-z0-9_-]{0,47}$/.test(value)
const family = row => row.kind === 'done' ? 'task' : row.kind
const label = value => typeof value === 'string' && value.trim() && value.length <= 500 &&
  !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(value)

export function checkDate(d) {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
      !Number.isFinite(Date.parse(d)) || new Date(d).toISOString().slice(0,10) !== d)
    throw Error('Expected a calendar date: YYYY-MM-DD')
  return d
}

function periodStart(end, period) {
  const d = new Date(checkDate(end))
  if (period === 'week') d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7)
  else if (period === 'month') d.setUTCDate(1)
  else if (period === 'quarter') d.setUTCMonth(3 * Math.floor(d.getUTCMonth()/3), 1)
  else if (period !== 'day') throw Error('Unknown period')
  return d.toISOString().slice(0,10)
}

export function validate(rows) {
  if (!Array.isArray(rows) || !rows.length) throw Error('Expected a nonempty ledger array')
  const known = new Map()
  for (const [i, row] of rows.entries()) {
    const fail = reason => { throw Error('Row ' + (i+1) + ': ' + reason) }
    if (!row || !types.has(row.kind) || !validId(row.id) || known.has(row.id))
      fail('invalid type or duplicate/invalid id')
    checkDate(row.date)
    if (!label(row.text)) fail('invalid text')
    const fields = ['id','date','kind','text']
    if (row.kind !== 'reflection') {
      fields.push('key')
      if (!validId(row.key)) fail('invalid key')
      fields.push('supersedes')
      if ('supersedes' in row && !Array.isArray(row.supersedes)) fail('invalid supersedes')
      for (const id of row.supersedes ?? []) {
        const old = known.get(id)
        if (!old || old.date > row.date || old.key !== row.key || family(old) !== family(row))
          fail('invalid prior reference')
      }
    }
    if (row.kind === 'metric') {
      fields.push('hits','total','cohort')
      if (!label(row.cohort) || !Number.isSafeInteger(row.hits) || !Number.isSafeInteger(row.total) ||
          row.hits < 0 || row.hits > row.total || row.total < 1) fail('invalid metric')
      if (row.supersedes?.some(id => known.get(id).cohort !== row.cohort))
        fail('different populations')
    }
    if (row.kind === 'done' && !row.supersedes?.length) fail('completion needs a prior task')
    if (Object.keys(row).some(field => !fields.includes(field))) fail('unexpected field')
    known.set(row.id, row)
  }
  return rows
}

const pct = row => row.hits * 100 / row.total
const rate = row => pct(row).toFixed(1) + '% (' + row.hits + '/' + row.total + ')'

export function brief(rows, end, period = 'week') {
  const start = periodStart(end, period)
  const visible = validate(rows).filter(r => r.kind !== 'reflection' && r.date <= end)
  const replaced = new Set(visible.flatMap(r => r.supersedes ?? []))
  const live = visible.filter(r => !replaced.has(r.id)).sort((a,b) => a.date.localeCompare(b.date))
  const sections = { '待确认': [], '待办': [], '风险': [], '本期完成': [], '当前决策': [], '指标': [] }
  function emit(section, text, evidence) {
    sections[section].push({text, refs:evidence.map(r => r.id)})
  }
  for (const group of Map.groupBy(live, r => JSON.stringify([family(r), r.key, r.cohort])).values()) {
    const last = group.at(-1)
    if (last.kind === 'metric') {
      if (last.date < start) continue
      const baseline = group.findLast(r => r.date < start)
      const pairs = [baseline,last].filter(Boolean)
      const conflict = pairs.find(p => group.filter(r => r.date === p.date).length > 1)
      if (conflict) {
        emit('待确认', last.key + ' 同日有多条记录，请先核对。', group.filter(r => r.date === conflict.date))
        continue
      }
      const delta = baseline ? (pct(last) - pct(baseline)).toFixed(1) : null
      const change = baseline ? baseline.date + ' ' + rate(baseline) + ' → ' + last.date + ' ' +
        rate(last) + '，变化 ' + (delta > 0 ? '+' : '') + delta + ' 个百分点。仅作对比，不能推断因果。'
        : last.date + ' ' + rate(last) + '。缺少同组基线。'
      emit('指标', last.text + ' · ' + last.cohort + '：' + change, pairs)
    } else if (new Set(group.map(r => r.kind + ':' + r.text)).size > 1) {
      emit('待确认', last.key + '：' + group.map(r => r.text).join(' / '), group)
    } else if (last.kind !== 'done' || last.date >= start) {
      const name = {decision:'当前决策', task:'待办', done:'本期完成', risk:'风险'}[last.kind]
      emit(name, last.text, group)
    }
  }
  return {start, end, period, sections, evidence:visible}
}

export function reflections(rows, start, end) {
  return validate(rows).filter(r => r.kind === 'reflection' && r.date >= start && r.date <= end)
}
