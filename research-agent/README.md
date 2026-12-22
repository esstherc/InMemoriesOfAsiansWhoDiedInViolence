# 案件检索 agent

使用 NewAPI 接口 `https://newapi.gisphere.info/v1`，用户指定模型 `claude-sonnet-5-5`（其密钥允许的模型之一），通过原生 Messages API 的 `web_search` 和 `web_fetch` 工具联网搜索。代码和离线测试已实现；真实接口能力须通过 Actions 的 `smoke` 模式验证。

## 检索频率

1. 发现新案件：美国新闻、亚裔社区媒体、公开可检索的社交媒体。包含英文和中文搜索，相关案件补充其他语言。
2. 最近 90 天发生的案件每天查新进展；更早的案件每月 1 日查一次。所有人物从仓库根目录 `data.js` 动态读取，包含 `ready=false`，检查调查、起诉、开庭、判决、上诉、家属声明和纪念活动。无案发日期的待核线索按近期处理。
3. 生成中文 `report.md`、结构化 `report.json` 和检索证据。区分新案件、已有案件进展、仅新增报道、范围外／暂存线索。
4. 记住已报告的发展；同一 URL 后续更新仍可产生新进展。失败任务不推进检查日期，日常运行会自动重试一次未完成任务，下次仍会补查。已在当天完成的任务不会重复收费。默认重叠 3 天，新案发现每天滚动回看至少 14 天，每周一回看 30 天；近期案件首次查过去 7 天，往期案件首次查过去 35 天。
5. 尚未入站的候选人持续列在报告的「持续待核线索」中；候选人的新进展也归在「新案件线索」，避免埋在已有案件进展里。

## 收录规则

沿用美国境内、东亚裔及维吾尔裔、暴力致死案件；排除伴侣／家庭暴力、事故、执法人员执行公务时造成的死亡、羁押死亡。范围外线索保留。

2026-12-15 用户明确补充：**休班执法人员在私人冲突中开枪致死，不因其职业排除。Olivia Kim Quinn 纳入研究与核验。** 她已作为 `2026-018` 加入 `data.js`，别名在 `config.json` 中。更具体的族裔背景仍待核验，不凭姓名推断。

现有网站人物不因新案件范围规则而停止追踪。网页正文必须真正获取后才标记为页面证据；只有摘要或社媒的条目保留为线索。所有产出仍是待核验研究材料，模型自评不等于独立核验。

## GitHub Actions

工作流文件：`.github/workflows/daily-research.yml`。

- 计划时间：每天北京时间 **09:17**（UTC 01:17）运行新案件发现和近期案件追踪；每月 **1 日 09:17** 同一次运行也追踪所有往期案件。GitHub 调度可能延迟。
- 普通 `push` / PR 只执行测试及无联网计划，不访问 API secrets。
- 经明确要求立即运行时，维护者可提交带 `[run-research]` 标记的工作流变更；该次 `push` 会额外执行一次近期案件检索。
- 手动运行：Actions → Case research → Run workflow。`mode=plan` 只验证计划；`mode=smoke` 对 Olivia 进行一次真实联网验证，不修改日常检查状态；`mode=daily` 运行新案发现及近期案件；`mode=retry` 仅重跑今天尚未成功的任务；`mode=monthly` 额外纳入往期案件。
- 在 Settings → Secrets and variables → Actions → **Repository secrets** 添加 `MODEL_API_KEY`，值为 NewAPI 密钥。无需 Environment secret 或独立搜索密钥。不要把密钥写入代码、报告或聊天。
- 每次最多 16 个研究任务。日常为 3 个发现任务加近期人物及候选线索的单人追踪；月初加查往期案件。每任务最多 6 次搜索及 2 次页面抓取，每页最多取 2,000 tokens，输出上限 12,000 tokens。单案验证最多 4 次搜索及 2 次页面抓取。发现任务每天轮换媒体和公开平台，报告明确列出未查范围；这些是请求数量限制，不是金额硬上限，费用以你的 NewAPI 渠道为准。
- 日报在该次运行的 Summary 与 `research-report-*` artifact，保留 90 天。网页的「页面最后核实」是人工核实日期；agent 的每日检索日期在报告中。网页不自动更新，不发送消息、不自动开 Issue。
- 去重状态和待追踪线索保存在独立的 `research-state` 分支，不修改 `main` 的网站数据。此仓库公开，因此该分支也公开；只存公开来源的简短研究事实，不存密钥、原文、私密信息或模型思考过程。
- 失败或部分完成会自动只重试未完成任务一次；若仍失败，工作流标红并保留两次报告和已完成进度，不能把失败当成“没有新闻”。仓库长期无活动可能导致 GitHub 暂停计划任务，需检查 Actions 状态。

## 本地验证

Python 3.10+，通用部分无第三方依赖。在仓库根目录执行：

```sh
python3 -m unittest discover -s research-agent -p 'test_*.py' -v
python3 research-agent/run.py --dry-run
```

计划输出到 `research-agent/local/reports/YYYY-MM-DD/plan.json`。`local/` 被 Git 忽略。无联网模式只证明任务计划有效，不证明检索可用或案件事实正确。

## 接口契约

`provider.research(task, policy, previously_reported, config)` 返回：

```text
result: 符合 core.RESULT_SCHEMA 的对象
observed_urls: 检索工具实际返回的 URL，不能从模型答案反向生成
read_urls: 真正获取页面正文的 URL 子集
queries: 实际执行的查询记录
usage: API 用量元数据（不要包含密钥或原始请求头）
```

模型输出的来源必须命中检索工具返回的 URL；模型声称读过而工具未获取的页面降级为摘要线索。`policy.md` 规定来源归属、族裔证据、未成年人与所有嫌疑人的姓名处理，以及社媒限制。`config.json` 管理案件别名和用户指定追踪对象。

公开搜索不能完整监控 Instagram/X/Facebook 等平台的登录限定、私密和未索引内容。需要更高覆盖率时，再接入用户授权的官方平台接口或指定账号清单；不能把无结果描述成全网没有案件。

## NewAPI 兼容性与排错

- 模型列表可用不代表上游渠道提供联网工具。实际响应必须包含成功的 `web_search_call`、真实查询记录和来源元数据；只有模型文字回答会直接失败，不当作检索成功。
- HTTP 401：检查 Repository secret；403：检查模型／工具权限；400/404：检查 Responses 路由与工具支持；429：检查额度与限流。错误正文不写入日志，防止泄露凭证。
- 2026-12-15 首次 `smoke` 运行：GitHub 已读取 `MODEL_API_KEY`，但此前误选了密钥不允许的 `gpt-5.4`，NewAPI `/v1/responses` 返回 HTTP 403。已根据用户截图改用允许的 `claude-sonnet-5-5` 和 `/v1/messages`；须部署后重跑 `smoke` 确认真实联网检索。
- 2026-12-15 Claude 单案验证已完成：3 条查询、29 个检索到的链接、4 次页面抓取，Olivia 产出 1 条带来源的待核验报告。该次输入量约 17.9 万 tokens。2026-12-18 的真实运行因多个任务触及 max_tokens 而部分失败；随后将抓取、检索调用及输出长度收紧，并过滤已知人物的重复线索。实际费用仍以 NewAPI 用量记录为准。
- `config.json` 中可改 `model` 和 `web_search_tool`。旧渠道若仅支持 `web_search_preview` 可明确配置，但仍必须返回可审计查询和来源。程序不会自动退回无联网聊天，也不会自动重试可能已计费的 POST 请求。
- 页面打开成功的工具记录与模型返回的证据片段共同决定页面证据标记；它仍是模型研究草稿，需要人工核验。来源冲突、民族身份和事实边界不能仅靠程序去重来解决。

参考：[GitHub 定时工作流文档](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)、[NewAPI Messages](https://doc.newapi.pro/en/api/anthropic-chat/)、[Claude 网页搜索](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)、[Claude 网页抓取](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool)。
