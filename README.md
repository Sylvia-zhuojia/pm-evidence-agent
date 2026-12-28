<div align="center">

# PM Evidence Agent

**为产品经理做的本地 AI 工作台**

把会议记录变成能追溯的决策、可执行的任务和有依据的周报。

[![Demo](https://img.shields.io/badge/Live_Demo-Open_Workbench-ef641f?style=flat-square)](https://sylvia-zhuojia.github.io/pm-evidence-agent/)
[![Node](https://img.shields.io/badge/Node.js-22%2B-228364?style=flat-square)](#快速开始)
[![MIT](https://img.shields.io/badge/License-MIT-5264b5?style=flat-square)](LICENSE)
[![Local](https://img.shields.io/badge/Local_First-No_API_Key-59657a?style=flat-square)](SECURITY.md)

[**打开在线工作台**](https://sylvia-zhuojia.github.io/pm-evidence-agent/)　·　[快速开始](#快速开始)　·　[接入 Agent](SKILL.md)　·　[安全说明](SECURITY.md)

[![工作台实拍：四项指标、本周甘特排期、Agent 简报、优先任务和版本进度](https://raw.githubusercontent.com/Sylvia-zhuojia/pm-evidence-agent/main/preview/desk.png)](https://sylvia-zhuojia.github.io/pm-evidence-agent/)

</div>

> **免登录体验**　演示使用虚构的天文观测应用 Orbit Atlas。可直接试改任务和决策，刷新即还原。请勿输入真实工作资料。

## 先试一次需求变更

周一说「默认开启夜视」，周二又说「用户手动开启」。周三写周报，哪条算数？

1. 在[需求与决策](https://sylvia-zhuojia.github.io/pm-evidence-agent/#decisions)打开 **核对两条记录**。冲突解决前，两条都列在待确认区。
2. 选择一个方案。Agent 追加一条决定，保留两份原始依据。去[优先级队列](https://sylvia-zhuojia.github.io/pm-evidence-agent/#tasks)勾选对应的核对任务。
3. 打开[工作报告](https://sylvia-zhuojia.github.io/pm-evidence-agent/#reports)，查看更新后的本期完成和当前决策。点击证据编号可追溯来源，也能下载 Markdown。

[![核对冲突：同时查看两份来源并选择保留的方案](https://raw.githubusercontent.com/Sylvia-zhuojia/pm-evidence-agent/main/preview/conflict.png)](https://sylvia-zhuojia.github.io/pm-evidence-agent/#decisions)

## 工作台里有什么

| 工作场景 | 可直接体验 |
| :--- | :--- |
| 每周排期 | [甘特排期](https://sylvia-zhuojia.github.io/pm-evidence-agent/#gantt) 切换前后周，点开任务看优先级、时间和依据；[版本进度](https://sylvia-zhuojia.github.io/pm-evidence-agent/#versions) 随完成情况更新。 |
| 跟进需求 | [风险与冲突](https://sylvia-zhuojia.github.io/pm-evidence-agent/#risks) 区分尚未确认的说法与明确风险，保留历史决定。 |
| 解释指标 | [数据分析](https://sylvia-zhuojia.github.io/pm-evidence-agent/#data) 展示 14 天趋势，查看样本量、分母和对照日期。 |
| 汇报与复盘 | [日报、周报、月报、季报](https://sylvia-zhuojia.github.io/pm-evidence-agent/#reports) 共用事实账；[个人复盘](https://sylvia-zhuojia.github.io/pm-evidence-agent/#growth) 不进入导出的团队报告。 |
| 查找依据 | [证据库](https://sylvia-zhuojia.github.io/pm-evidence-agent/#sources) 按编号或关键词检索。首页的 Agent 问答演示使用关键词匹配，本地 CLI 可接入模型。 |

### 数据分析 · 从趋势回到分母

首页与上周同日比，周报与期初前最后一条同组记录比。比如成功率从 50% 到 60%，变化是 **10 个百分点**，不等于某次改版带来的因果增量。

[![指标趋势、统计口径和原始记录](https://raw.githubusercontent.com/Sylvia-zhuojia/pm-evidence-agent/main/preview/data.png)](https://sylvia-zhuojia.github.io/pm-evidence-agent/#data)

### 周报与手机视图

<table>
<tr>
<td width="74%" valign="top"><a href="https://sylvia-zhuojia.github.io/pm-evidence-agent/#reports"><img src="https://raw.githubusercontent.com/Sylvia-zhuojia/pm-evidence-agent/main/preview/report.png" alt="可按日、周、月、季切换的工作报告" width="100%"></a></td>
<td width="26%" valign="top"><a href="https://sylvia-zhuojia.github.io/pm-evidence-agent/"><img src="https://raw.githubusercontent.com/Sylvia-zhuojia/pm-evidence-agent/main/preview/mobile.png" alt="移动端指标与 Agent 简报" width="100%"></a></td>
</tr>
</table>

## 快速开始

**只看界面**　打开[在线演示](https://sylvia-zhuojia.github.io/pm-evidence-agent/)，或下载仓库后双击 `docs/index.html`。网页没有后端，不调用模型，不保存输入。网页源码在 [web](web)，演示数据只取自 [示例账本](examples/orbit.json) 和 [虚构排期](web/sample.mjs)。

**在本地使用 Agent**　需要 Node.js 22+，无需安装依赖。从项目根目录运行：

```sh
npm run demo
```

这条命令重建在线演示的单文件页面，并用最小样本在 `.local/` 另生成带证据的 HTML 简报和 Markdown。**完整工作台是示范环境，自己的数据请用下面的本地 CLI 处理**，不要放进 `docs/`、`examples/` 或 `web/`。

| 最小样本的输出 | 依据 |
| --- | --- |
| 夜视模式待确认 | s04、s07 两条记录冲突 |
| 飞行模式测试完成 | s06 明确替代 s02 |
| 校准成功率由 50% 变为 60% | s03 和 s10，32/64 与 42/70 |
| 团队简报不含 s11 | 这是一条个人复盘 |

## 本地工作流

**已有整理好的记录**：在仓库外或忽略目录中新建 JSON 数组。日期是报告截止日，不是系统当前日期。用不同的输出目录隔离不同项目。

```sh
node src/cli.mjs check examples/orbit.json
node src/cli.mjs build examples/orbit.json --date 2031-05-14 --period month
node src/cli.mjs reflect examples/orbit.json --date 2031-05-14 --period quarter
```

**从原始笔记开始**：可选。先自行启动只使用本地模型的 Ollama，将下方模型名替换为已安装的本地模型。每行写一件事。不要把未授权数据交给任何模型。

```sh
node src/cli.mjs propose .local/notes.txt --date 2031-05-14 --model qwen3:4b
node src/cli.mjs ask examples/orbit.json --date 2031-05-14 --model qwen3:4b --question "夜视设置定了吗？"
```

- `propose` 只让模型给行号分类。原句和行号写入 `.local/private-draft.json`，漏判行标为 unreviewed。草稿包含原文，不能当报告。人工核实、改写、脱敏后才手动录入事实账。不会自动发布或修改输入。
- `ask` 把问题和已筛选的简报条目送到本地服务，模型仅返回最多五个条目索引。回复引用原条目，争议双方一起呈现；模型可能选错，需检查引用。
- 使用支持 Agent Skills 的客户端时，可读 [SKILL.md](SKILL.md) 接入同一套工作流。命令行可独立使用，默认不会调用任何模型。

## 事实账怎么写

一份文件对应一个项目。每条有唯一 `id`、日期 `date`、类型 `kind`、简短单行 `text`。除私人笔记外，`key` 代表同一个业务问题。两个标识都用小写字母起头，可含数字、下划线与连字符，最长 48 位。使用匿名代号，不要写原始路径或人名。

```json
[
  {"id":"a1","date":"2031-05-11","kind":"decision","key":"color","text":"夜视用橙色。"},
  {"id":"a2","date":"2031-05-13","kind":"decision","key":"color","text":"夜视用红色。"},
  {"id":"a3","date":"2031-05-14","kind":"decision","key":"color","text":"确认使用暗红色。","supersedes":["a1","a2"]}
]
```

13 日的快照保留分歧，14 日的快照使用 a3。只按同类同键检测不同文本，不能自动识别同义词或跨键矛盾。新记录在被替代的记录之后追加，不改历史。

| kind | 额外条件 | 报告范围 |
| --- | --- | --- |
| decision / risk | 同键有更新时用 supersedes 引用旧 ID | 截止日仍有效的决定和风险 |
| task / done | done 必须引用对应待办；重新打开时反向引用已完成记录 | 未完成项跨期保留，完成项只报本期 |
| metric | text 为指标名称，cohort 为同口径分组，hits、total 为分子、分母 | 本期最新值对比期初前最后值，不做跨组比较或周期加总 |
| reflection | 无 key | 只由 reflect 输出到私有 JSON |

周期支持 day、week、month、quarter，从自然周期起始日至截止日，含当天，周一为周首。默认周报，reflect 默认月度。`--out` 指定本地输出目录。同日期同周期重跑覆盖对应文件；内容有变化才在 runs.json 追加摘要指纹，不存原文。使用单进程串行写入。

## 开发与边界

```sh
npm test
npm run audit
```

测试使用虚构输入和模拟模型，不需要联网。audit 检查 Git 暂存区的允许清单与常见敏感模式；只适用于 Git 工作副本。它无法判断业务机密，分享前必须人工复核。详见 [隐私和安全](SECURITY.md)。

公开演示只提供静态示例，CLI 不做云端同步。修改演示后执行 `npm run demo` 和 `node scripts/demo.mjs --check`。图标来自 [Lucide](https://lucide.dev)，许可随 [图标文件](web/icons.svg) 一同分发。
