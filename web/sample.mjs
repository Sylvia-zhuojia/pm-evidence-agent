// All dates, names and measurements belong to a fictional sky map.
export function sample(base) {
  const day = n => '2031-05-' + String(n).padStart(2,'0')
  const rows = base.slice()
  const plans = [
    ['guide','校准引导改版','需求',12,13,'P1','整理首次校准的三步引导','blue',13],
    ['moon','月面图图层','设计',12,14,'P1','核对月面图图例与暗色对比度','violet',14],
    ['night','夜视模式联调','研发',13,16,'P0','确认夜视模式的默认状态','orange'],
    ['midnight','跨日记录测试','测试',14,16,'P0','复核跨午夜观测的日期归属','green'],
    ['field','离线观测验收','验收',15,17,'P1','检查弱网下的星表缓存','blue'],
    ['launch','版本发布','发布',17,18,'P1','准备星图更新说明','violet'],
    ['legend','星座连线优化','设计',6,9,'P2','检查小屏下的星座名称重叠','violet',9],
    ['offline','离线星图回归','测试',8,10,'P1','验证离线星图交互','green',13],
    ['route','观测路线规划','需求',19,21,'P2','梳理观测路线的起点选择','blue'],
    ['share','观测卡片分享','研发',20,23,'P2','验证观测卡片的分享预览','orange']
  ].map(([key,title,stage,start,finish,priority,text,color,done]) => {
    const version = start < 12 ? 'v1.7' : start < 19 ? 'v1.8' : 'v1.9'
    if (!['offline','midnight'].includes(key)) {
      rows.push({id:key,kind:'task',key,date:day(Math.min(14,start)),text})
      if (done) rows.push({id:key+'-ok',kind:'done',date:day(done),key,text:title+'已完成。',supersedes:[key]})
    }
    return {key,title,stage,start,finish,priority,text,color,done,version}
  })
  rows.push(
    {id:'s12',date:day(13),kind:'decision',key:'offline-map',text:'离线时保留星图平移和缩放，隐藏实时云量。'},
    {id:'s13',date:day(14),kind:'decision',key:'align',text:'首次校准为三步，支持随时退出后重试。'},
    {id:'s14',date:day(13),kind:'risk',key:'cache',text:'旧星表缓存可能覆盖新版图层。'},
    {id:'s15',date:day(8),kind:'reflection',text:'讨论离线使用时，先列出能在无网络环境里验证的操作。'}
  )
  const metrics = [
    ['alignment','首次校准成功率','scan-line','orange',[41,45,42,48,46,51,50,55,50,54,50,56,58,60]],
    ['maps','星图加载成功率','map','blue',[90,91,92,91,93,92,95,94,94,96,95,97,96,98]],
    ['logs','观测记录保存率','bookmark','green',[24,27,25,31,27,28,31,30,34,31,33,36,34,38]],
    ['return','7 日回访率','refresh-cw','violet',[22,25,24,26,24,27,29,28,26,29,27,26,28,27]]
  ].map(([key,name,icon,color,series])=>{
    const cohort = key==='alignment' ? base.find(r=>r.key===key).cohort : '模拟样本 · '+name
    series.forEach((hits,i)=>{
      if (rows.some(r=>r.key===key && r.date===day(i+1))) return
      rows.push({id:key+'-'+(i+1),date:day(i+1),kind:'metric',key,cohort,hits,total:100,text:name})
    })
    return {key,name,icon,color,cohort}
  })
  return {rows,plans,metrics}
}
