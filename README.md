# PM Evidence Agent

**一份决定，两份相反的记录，周报里该写哪一份？** 先把分歧摆出来，等确认后再更新。

A local-first agent for product managers. Turn reviewed notes into traceable decisions, open tasks, risks and rate comparisons. Keep private reflections separate. Optional local inference classifies notes and retrieves cited answers without writing to your ledger.

Node.js 22+ · MIT · 无运行依赖 · 无需 API Key

## 先跑一份简报

在项目根目录执行：

```sh
npm run demo
```

打开 `.local/2031-05-14-week.html`，点击一条内容查看依据。旁边的同名 Markdown 适合复核后分享。示例是完全虚构的天文观测工具，数据不是实际产品表现。

| 你会看到 | 为什么 |
| --- | --- |
| 夜视默认开还是手动开？〔s04, s07〕 | 两条决定冲突，暂不进入当前结论 |
| 飞行模式测试通过〔s06〕 | 完成记录明确指向之前的待办 |
| 校准成功率 50% → 60%〔s03, s10〕 | 同组快照相差 10 个百分点，不能推出因果 |
| 没有 s11 | 私人复盘不会出现在简报、网页或问答中 |

## 两种用法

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

本项目是本地工具，不提供云端同步、线上账号、自动发报或后台常驻任务。
