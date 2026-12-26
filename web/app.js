const $ = selector => document.querySelector(selector)
const icon = (name,size=18) => `<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="#i-${name}"/></svg>`
const button = (act,name,i,cls='') => `<button class="${cls}" data-act="${act}">${i?icon(i,16):''}${name}</button>`
const tool = (act,name,i) => `<button class="tool" title="${name}" aria-label="${name}" data-act="${act}">${icon(i,17)}</button>`
const nav = {
  home:['首页作战台','layout-dashboard'], gantt:['甘特排期','chart-no-axes-gantt'],
  tasks:['优先级队列','list-checks'], versions:['版本管理','boxes'],
  decisions:['需求与决策','git-pull-request'],risks:['风险与冲突','shield-check'],
  data:['数据分析','chart-no-axes-combined'],reports:['工作报告','file-text'],
  growth:['成长复盘','sprout'],sources:['证据库','library']
}
const day = '2031-05-14'
const dateOf = n => '2031-05-'+String(n).padStart(2,'0')
const dates = ['一','二','三','四','五','六','日']
const labels = {task:'待办',done:'完成',risk:'风险',decision:'决策',metric:'指标'}
const periods = {day:'日报',week:'周报',month:'月报',quarter:'季报'}
const colors = {orange:'#ed682b',green:'#0d9b7d',blue:'#3977ee',violet:'#8660dc'}
const stages = {'需求':'notebook-text','设计':'pencil-ruler','研发':'code-xml','测试':'flask-conical','验收':'file-check','发布':'flag'}
const state = () => structuredClone(fixture)
let {rows,plans,metrics} = state()
let page = Object.hasOwn(nav,location.hash.slice(1)) ? location.hash.slice(1) : 'home'
let monday=12, period='week', selected=0, filter='全部', collapsed=false
const dialog=$('dialog')
const current = () => brief(rows,day,'week')
const byId = id => rows.find(r=>r.id===id)
const due = p => p.finish===14?'今天':p.finish===15?'明天':'5 月 '+p.finish+' 日'
const taskRows = () => [...plans].sort((a,b)=>Number(!!a.done)-Number(!!b.done)||a.priority.localeCompare(b.priority)||a.finish-b.finish)
const status = p => p.done?'已完成':p.start>14?'未开始':'进行中'
const taskRef = p => rows.findLast(r=>r.key===p.key && ['task','done'].includes(r.kind))
const chip = (s,c) => `<span class="chip ${c}">${escape(s)}</span>`
const empty = s => `<p class="blank">${s}</p>`
const go = (where,text='查看全部') => `<button data-act="go:${where}" class="more">${text}${icon('chevron-right',15)}</button>`
const head = (name,action='') => `<div class="head"><h2>${name}</h2>${action}</div>`
const hist = m => rows.filter(r=>r.kind==='metric'&&r.key===m.key).sort((a,b)=>a.date.localeCompare(b.date))
function plot(m,large=false) {
  const points=hist(m).map(pct)
  const min=large?Math.max(0,Math.floor((Math.min(...points)-1)/5)*5):Math.min(...points)
  const max=large?Math.min(100,Math.ceil((Math.max(...points)+1)/5)*5):Math.max(...points)
  const w=large?760:112,h=large?216:44,c=colors[m.color],span=max-min || 1
  const coords=points.map((n,i)=>[4+i*(w-8)/(points.length-1),h-5-(n-min)*(h-11)/span])
  let path='M'+coords[0]
  coords.slice(1).forEach(([x,y],i)=>{
    const [px,py]=coords[i],d=(px+x)/2
    path+=' C'+d+' '+py+' '+d+' '+y+' '+x+' '+y
  })
  const g='g'+m.key+large
  const axis=large?'<div class="axis">'+[4,3,2,1,0].map(t=>'<span>'+Number((min+span*t/4).toFixed(2))+'%</span>').join('')+'</div>':''
  return axis+`<svg class="${large?'chart':'spark'}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${m.name}近 14 日趋势">
    <defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".19"/><stop offset="1" stop-color="${c}" stop-opacity=".01"/></linearGradient></defs>
    <path d="${path} L${w-4} ${h} H4Z" fill="url(#${g})"/><path d="${path}" fill="none" stroke="${c}" stroke-width="${large?3:2}" vector-effect="non-scaling-stroke"/>
    ${coords.map(([x,y],i)=>large||i===coords.length-1?`<circle cx="${x}" cy="${y}" r="${large?4:3}" fill="${c}" stroke="white" stroke-width="1.5"><title>5/${i+1} · ${points[i].toFixed(1)}%</title></circle>`:'').join('')}</svg>`
}
function kpis() {
  return '<div class="kpis">'+metrics.map((m,i)=>{
    const history=hist(m),v=pct(history.at(-1)),diff=v-pct(history.at(-8))
    return `<button data-act="metric:${i}" class="kpi ${m.color} ${page==='data'&&selected===i?'active':''}">
      <span class="klabel"><i>${icon(m.icon,16)}</i>${m.name}</span>
      <strong>${v.toFixed(1)}<small>%</small></strong>${plot(m)}
      <span class="change">较上周同日 <b class="${diff<0?'down':''}">${icon(diff<0?'arrow-down-right':'arrow-up-right',14)}${Math.abs(diff).toFixed(1)} pp</b></span></button>`
  }).join('')+'</div>'
}
function schedule(compact=false) {
  const list=plans.filter(p=>p.finish>=monday && p.start<monday+7)
  const days=dates.map((v,i)=>`<div class="day ${monday+i===14?'today':''}">周${v}<b>${monday+i}</b></div>`).join('')
  return `<section class="schedule">${head(compact?'本周关键排期':'项目排期',compact?go('gantt','完整排期'):`<div class="switch">${monday>5?tool('prev','上一周','chevron-left'):''}5 月 ${monday} 至 ${monday+6} 日${monday<19?tool('next','下一周','chevron-right'):''}${button('today','本周')}</div>`)}
    <div class="scroller"><div class="timeline">
      <div class="days"><span>交付事项</span>${days}</div>
      ${list.map(p=>`<button data-act="plan:${p.key}" class="track ${p.color}">
        <span>${icon(stages[p.stage],16)}${escape(p.title)}</span>
        <span class="lane">${dates.map((_,i)=>`<i class="${monday+i===14?'today':''}"></i>`).join('')}
          <b style="grid-column:${Math.max(1,p.start-monday+1)} / ${Math.min(8,p.finish-monday+2)}">${p.done?icon('check',14):''}${p.stage}</b>
        </span></button>`).join('')}
    </div></div></section>`
}
function assistant() {
  const s=current().sections, count=s['待确认'].length
  return `<section class="agent">${head(icon('sparkles',20)+'Agent 简报',chip('规则分析','violet'))}
    <div class="agentintro">本周已完成 <strong>${s['本期完成'].length}</strong> 项，另有 <strong>${s['风险'].length}</strong> 项风险。</div>
    <div class="insights">
    ${[
      [count?'resolve':'go:decisions',count?'git-compare-arrows':'circle-check',count?'夜视模式有两条冲突记录':'夜视模式已确认',count?'确认默认设置后再进入周报。':'当前决策已同步到周报。','orange'],
      ['evidence:s08','triangle-alert','跨午夜日志存在日期偏移','影响观测记录的日期归属。','violet'],
      ['metric:0','chart-no-axes-combined','校准成功率升至 60%','较上周同日上升 10 个百分点。','green']
    ].map(([act,i,title,note,c])=>`<button class="${c}" data-act="${act}"><i>${icon(i,17)}</i><span><strong>${title}</strong><small>${note}</small></span>${icon('chevron-right',16)}</button>`).join('')}
    </div>${button('ask','向 Agent 提问','messages-square','ask')}</section>`
}
function tasks(compact=false) {
  const all=taskRows()
  const items=compact ? all.filter(p=>!p.done && p.start<=18).slice(0,4) : all.filter(p=>filter==='全部'||status(p)===filter)
  return `<section class="tasks">${head(compact?'优先任务':'任务清单',compact?go('tasks'):tabs(['全部','进行中','未开始','已完成'],filter,'filter'))}
    ${items.map(p=>`<div class="task">
    <button class="check ${p.done?'checked':''}" aria-label="${p.done?'重新打开':'完成'}：${escape(p.title).replaceAll('"','&quot;')}" data-act="toggle:${p.key}">${p.done?icon('check',14):''}</button>
    <button class="taskname" data-act="plan:${p.key}">${chip(p.priority,p.priority==='P0'?'red':p.priority==='P1'?'orange':'blue')}<span>${escape(p.text)}</span></button>
    <small>${p.version}</small><small>${p.done?'已完成':due(p)}</small></div>`).join('')||empty('没有符合条件的任务')}</section>`
}
function versions(compact=false) {
  const list=[['v1.8','夜间观测体验','进行中','orange'],['v1.9','观测路线与分享','待排期','violet'],['v1.7','离线星图','已交付','green']]
  return `<section>${head('版本进度',compact?go('versions'):'')}${list.map(([v,title,s,c])=>{
    const ps=plans.filter(p=>p.version===v),n=ps.filter(p=>p.done).length
    return `<button data-act="release:${v}" class="release ${c}"><span><b>${v}</b>${title}<small>${n}/${ps.length} 项</small></span><span class="progress"><i style="width:${100*n/ps.length}%"></i></span></button>`
  }).join('')}</section>`
}
function tabs(keys,active,action) {
  return '<div class="tabs">'+keys.map(k=>button(action+':'+k,periods[k]||k,'',k===active?'on':'')).join('')+'</div>'
}
function evidence(records) {
  return records.map(r=>`<button class="source" data-act="evidence:${r.id}"><span>${chip(labels[r.kind],({metric:'blue',decision:'violet',task:'orange',risk:'red',done:'green'})[r.kind])} ${r.id} · ${r.date}</span><strong>${escape(r.text)}${r.kind==='metric'?' · '+rate(r):''}</strong>${icon('chevron-right',16)}</button>`).join('')||empty('暂无匹配证据')
}
function issue() {
  return current().sections['待确认'].length?`<section class="issue">${head('夜视模式默认设置',chip('等待确认','orange'))}${evidence(['s04','s07'].map(byId))}${button('resolve','核对两条记录','git-compare-arrows','primary')}</section>`:''
}
function insights() {
  const m=metrics[selected], h=hist(m)
  const summary=current().sections['指标'].find(t=>t.refs.includes(h.at(-1).id))
  return `<section>${head(m.name,button('evidence:'+summary.refs.join(','),'查看对比依据','library','soft'))}
    <p>5 月 1 日至 14 日 · ${m.cohort} · 上周同日为 5 月 7 日</p>
    <div class="plot"><div>${plot(m,true)}</div><div class="ticks">${h.map((r,i)=>`<button data-act="evidence:${r.id}" title="${rate(r)}">${i+1} 日</button>`).join('')}</div></div>
    <p class="explain">周报基线 · 上周最后一次记录与本周最新记录对比<br>${escape(summary.text)}</p>
    ${evidence(h.slice(-3).reverse())}</section>`
}
function reports() {
  const b=brief(rows,day,period)
  return `<div class="columns"><section class="report">${head('星图观测 · '+periods[period],tabs(Object.keys(periods),period,'period'))}
  <p>${b.start} 至 ${b.end}</p>
  ${Object.entries(b.sections).map(([title,items])=>`<h3>${title}</h3>${items.map(item=>`<button data-act="evidence:${item.refs.join(',')}">${escape(item.text)} <small>〔${item.refs.join(' · ')}〕</small></button>`).join('')||'<p>无记录</p>'}`).join('')}</section>
  <section>${head('报告检查')}<p>待确认事项：${b.sections['待确认'].length}</p><p>私人复盘已排除</p><p>所有条目均有关联证据</p>
    ${button('download','下载 Markdown','download','primary')}${go('growth','个人复盘')}</section></div>`
}
function content() {
  const b=current()
  switch(page) {
    case 'home':return kpis()+'<div class="columns">'+schedule(true)+assistant()+tasks(true)+versions(true)+'</div>'
    case 'gantt':return schedule()+tasks()
    case 'tasks':return tasks()
    case 'versions':return versions()+schedule()
    case 'decisions':return issue()+'<section>'+head('当前决策')+evidence(b.sections['当前决策'].flatMap(i=>i.refs.map(byId)))+'</section>'
    case 'risks':return issue()+'<section>'+head('项目风险')+evidence(b.sections['风险'].flatMap(i=>i.refs.map(byId)))+'</section>'
    case 'data':return kpis()+insights()
    case 'reports':return reports()
    case 'growth':return '<section>'+head('五月复盘',chip('演示笔记 · 不进入报告','green'))+
      reflections(rows,'2031-05-01',day).reverse().map(r=>`<article><small>${r.date}</small><h3>${escape(r.text)}</h3></article>`).join('')+'</section>'
    case 'sources':return '<section>'+head('原始记录 · '+b.evidence.length+' 条',button('search','搜索','search','soft'))+evidence(b.evidence.toReversed().sort((a,b)=>b.date.localeCompare(a.date)))+'</section>'
  }
}
function render() {
  const b=current(),groups={home:'工作空间',decisions:'产品管理',data:'分析与沉淀'}
  const badges={tasks:b.sections['待办'].length,risks:b.sections['风险'].length+b.sections['待确认'].length}
  $('#app').className=collapsed?'small':''
  $('#app').innerHTML=`<aside>
    <div class="brand"><i>${icon('layers',23)}</i><strong>PM Agent</strong></div>
    <div class="project"><i>${icon('orbit',23)}</i><div>星图观测<small>Orbit Atlas</small></div></div>
    <nav>${Object.entries(nav).map(([id,[title,i]])=>`${groups[id]?'<small>'+groups[id]+'</small>':''}
      <button data-act="go:${id}" title="${title}" ${page===id?'aria-current="page"':''}>${icon(i,18)}<span>${title}</span>${badges[id]?'<em>'+badges[id]+'</em>':''}</button>`).join('')}</nav>
    <div class="foot">${button('reset','重置演示','rotate-ccw')}<small>PM Evidence Agent</small></div>
  </aside><button class="veil" data-act="menu" aria-label="关闭导航"></button>
  <main><header>${tool('menu','切换导航','panel-left')}<strong>${nav[page][0]}</strong>
    ${button('search','<span>搜索任务、决策、证据</span>','search','search')}
    <span class="demo">演示数据</span>${tool('reset','重置演示','rotate-ccw')}</header>
  <div class="body"><div class="heading"><div><h1>${page==='home'?'本周概览':nav[page][0]}</h1>
    <span>${icon('calendar-days',15)}2031 年 5 月 14 日 · 周三</span></div>
    <div>${button('new','新建任务','plus','soft')}${page==='reports'?button('download','下载报告','download','primary'):button('weekly','生成周报','sparkles','primary')}</div>
  </div>${content()}</div></main>`
}
function modal(title,body) {
  dialog.innerHTML=head(title,tool('close','关闭','x'))+body
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop=0
}
function toast(text) {
  $('#toast').textContent=text
  clearTimeout(toast.timer)
  toast.timer=setTimeout(()=>$('#toast').textContent='',2600)
}
function find(q,ask=false) {
  const s=current(), input=q.trim().toLowerCase()
  if (!ask) return evidence(s.evidence.filter(r=>[r.text,r.id,r.key].some(v=>v.toLowerCase().includes(input))).reverse())
  const category=/风险|阻塞/.test(q)?'风险':/待办|任务/.test(q)?'待办':/冲突|分歧/.test(q)?'待确认':null
  const results=Object.entries(s.sections).flatMap(([name,items])=>items.filter(i=>category?category===name:
    i.text.toLowerCase().includes(input)||['夜视','校准','星图','离线','日志','保存率','月面','回访'].some(w=>q.includes(w)&&i.text.includes(w)))
    .map(i=>`<button class="source" data-act="evidence:${i.refs.join(',')}"><span>${name} · ${i.refs.join(' / ')}</span><strong>${escape(i.text)}</strong>${icon('chevron-right',16)}</button>`))
  return results.join('') || empty('未找到相关证据。')
}
function search(ask) {
  modal(ask?'向 Agent 提问':'搜索证据',`<form id="query"><input required maxlength="120" placeholder="${ask?'夜视模式定了吗？':'输入关键词或证据编号'}"><button class="primary" aria-label="检索">${icon(ask?'send':'search')}</button></form>
    ${ask?'<p>演示模式 · 本地关键词检索，仅引用已有记录</p>'+['夜视模式定了吗？','本周有哪些风险？','校准成功率如何？'].map(q=>button('q:'+q,q,'','soft')).join(''):''}
    <div id="matches"></div>`)
  const run = () => $('#matches').innerHTML=find($('#query input').value,ask)
  $('#query').onsubmit=e=>{e.preventDefault();run()}
  if (!ask) { $('#query input').oninput=run; run() }
  $('#query input').focus()
}
function newTask() {
  modal('新建演示任务',`<form id="create"><label>任务名称<input maxlength="32" required name="title" placeholder="例如：验证月面图离线加载"></label>
    <label>优先级<select name="priority"><option>P0</option><option selected>P1</option><option>P2</option></select></label>
    <label>截止日期<select name="finish">${[14,15,16,17,18].map(i=>`<option value="${i}">5 月 ${i} 日</option>`).join('')}</select></label>
    <p>仅本次演示有效，刷新后还原。请使用虚构信息。</p><button class="primary">添加到 v1.8</button></form>`)
  $('#create').onsubmit=e=>{
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.target)), text=data.title.trim(), key='demo'+rows.length
    if (!label(text)) return toast('请输入有效任务名称')
    plans.unshift({key,title:text,stage:'需求',text,version:'v1.8',color:'blue',start:14,finish:+data.finish,priority:data.priority})
    rows.push({id:key,kind:'task',date:day,key,text})
    dialog.close();monday=12;filter='全部';navigate('tasks');toast('已加入任务清单')
  }
}
function navigate(id) {
  if (id==='gantt') monday=12
  if (id==='tasks') filter='全部'
  page=id
  if (location.hash!=='#'+id) location.hash=id
  render();window.scrollTo(0,0)
}
window.onhashchange=()=>{
  const dest=location.hash.slice(1)
  if(page!==dest) {dialog.close();navigate(Object.hasOwn(nav,dest)?dest:'home')}
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-act]')
  if(!target)return
  const [act,arg]=target.dataset.act.split(':')
  if(act==='q') {$('#query input').value=arg;$('#query').requestSubmit();return}
  dialog.close()
  switch(act) {
    case 'go':return navigate(arg)
    case 'close':return
    case 'menu':if(innerWidth<=850) return $('#app').classList.toggle('open');collapsed=!collapsed;break
    case 'prev':monday-=7;break
    case 'next':monday+=7;break
    case 'today':monday=12;break
    case 'filter':filter=arg;break
    case 'metric':selected=Number(arg);return navigate('data')
    case 'weekly':period='week';return navigate('reports')
    case 'period':period=arg;break
    case 'search':return search(false)
    case 'ask':return search(true)
    case 'new':return newTask()
    case 'download':{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([markdown(brief(rows,day,period))],{type:'text/markdown'}))
      a.download='orbit-'+day+'-'+period+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return
    }
    case 'evidence':return modal('证据详情',arg.split(',').map(id=>{
      const r=byId(id)
      return `<article><small>${r.id} · ${r.date} · ${labels[r.kind]}</small><h3>${escape(r.text)}</h3>
        ${r.kind==='metric'?'<p>'+escape(r.cohort)+' · '+rate(r)+'</p>':''}
        ${r.supersedes?button('evidence:'+r.supersedes.join(','),'被替代的记录 · '+r.supersedes.join(' / '),'history','soft'):''}</article>`
    }).join('')+(arg.includes('s04')&&current().sections['待确认'].length?button('resolve','处理冲突','git-compare-arrows','primary'):''))
    case 'release':return modal(arg+' · 版本任务',evidence(plans.filter(p=>p.version===arg).map(taskRef)))
    case 'plan':{
      const p=plans.find(x=>x.key===arg)
      return modal('任务详情',`<p>${p.version} · ${p.stage} · ${status(p)}</p><h3>${escape(p.text)}</h3>
        <p>${p.priority}　5 月 ${p.start} 日至 ${p.finish} 日</p>${evidence([taskRef(p)])}
        ${button('toggle:'+p.key,p.done?'重新打开':'标记完成','check','primary')}`)
    }
    case 'toggle':{
      const p=plans.find(x=>x.key===arg), old=taskRef(p)
      p.done=p.done?null:14
      rows.push({id:'edit'+rows.length,kind:p.done?'done':'task',date:day,key:p.key,text:p.text,supersedes:[old.id]})
      toast(p.done?'已完成，周报已更新':'已重新打开');break
    }
    case 'resolve':return modal('夜视模式 · 决策冲突',`<p>两条记录对默认设置的描述不同，尚未计入当前决策。选择保留的方案：</p>`+['s04','s07'].map(id=>`<button class="choice" data-act="choose:${id}"><small>${id} · ${byId(id).date}</small><strong>${byId(id).text}</strong>${icon('check')}</button>`).join('')+button('close','暂不处理','','soft'))
    case 'choose':rows.push({id:'edit'+rows.length,date:day,kind:'decision',key:'mode',text:byId(arg).text,supersedes:['s04','s07']});toast('已确认，原始记录仍可追溯');break
    case 'reset':return modal('重置演示？','<p>本次新增的任务和决策将被清除。</p>'+button('clear','重置','rotate-ccw','primary')+button('close','取消','','soft'))
    case 'clear':({rows,plans,metrics}=state());filter='全部';monday=12;period='week';selected=0;return navigate('home')
  }
  render()
})
render()
