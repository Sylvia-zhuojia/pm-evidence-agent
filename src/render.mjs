const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const md = text => escape(text).replace(/([\\\[\]*_`~|])/g, '\\$1')
const range = b => b.start + ' 至 ' + b.end
export function markdown(b) {
  const parts = ['# 产品简报 · ' + range(b)]
  for (const [title,items] of Object.entries(b.sections)) {
    parts.push('## ' + title, items.map(item => '- ' + md(item.text) +
      '  〔' + item.refs.join(', ') + '〕').join('\n') || '无记录')
  }
  return parts.join('\n\n') + '\n'
}

export function dashboard(b) {
  const entries = Object.entries(b.sections)
  const byId = new Map(b.evidence.map(row => [row.id,row]))
  const section = ([title,items], i) => `<section data-index="${i}">
    <h2>${title} <small>${items.length}</small></h2>
    ${items.map(item => `<details><summary>${escape(item.text)}</summary>
      ${item.refs.map(id => {
        const r = byId.get(id)
        return `<p><code>${id} · ${r.date}</code> ${escape(r.text)}${r.kind === 'metric' ? ' ' + r.hits + '/' + r.total : ''}</p>`
      }).join('')}</details>`).join('') || '<p>无记录</p>'}
    </section>`
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>产品简报 · ${range(b)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#fcfcfb;color:#192c27;font:16px/1.7 system-ui,sans-serif}
main{max-width:920px;margin:auto;padding:32px 24px 72px}
header,nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{font-weight:650;color:#056550}time{margin-left:auto;color:#556360;font:14px monospace}
h1{font-size:28px;margin:28px 0 12px}h2{font-size:19px;margin:0 0 6px}
small{font:14px monospace;color:#647773}button{font:inherit;border:none;background:transparent;color:#445753;padding:6px 12px;cursor:pointer}
button[aria-pressed=true]{color:white;background:#08664f;border-radius:5px}button:hover{outline:1px solid #08664f}
section{margin-top:28px;border-top:1px solid #d5ded9;padding-top:14px}section:first-child h2{color:#9f4309}
details{padding:8px 0;overflow-wrap:anywhere}summary{cursor:pointer}details[open] summary{font-weight:600}
p{margin:6px 0;color:#50625e;font-size:14px}code{color:#07604e}details p{margin-left:20px}
@media(max-width:560px){main{padding:18px 16px}time{margin-left:0;width:100%}nav{gap:3px}}
</style><main><header>
<svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h20v20H4zM8 10h12M8 15l4 4 8-8"/></svg>
PM Evidence Agent <time>${range(b)}</time></header>
<h1>产品简报</h1><nav aria-label="筛选简报"><button aria-pressed="true" data-tab="all">全部</button>
${entries.map(([name],i)=>`<button aria-pressed="false" data-tab="${i}">${name}</button>`).join('')}</nav>
<div>${entries.map(section).join('')}</div></main>
<script>
for (const btn of document.querySelectorAll('button')) btn.onclick = () => {
  for (const tab of document.querySelectorAll('button')) tab.setAttribute('aria-pressed', String(tab === btn))
  for (const s of document.querySelectorAll('section')) s.hidden = btn.dataset.tab !== 'all' && s.dataset.index !== btn.dataset.tab
}
</script></html>`
}
