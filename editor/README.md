# 纪念录 · Memorial Editor

## 使用方法

1. 先同步团队最新版本。使用 Python 3.10 或以上。Windows 打开 `editor/start.cmd`，或在根目录运行 `python -B editor/editor.py`。macOS / Linux 可用 `python3 -B editor/editor.py`。
2. 保持终端开启。浏览器将打开仅本机可用的地址。如未自动打开，复制终端中完整地址。每次启动地址不同。右上角切换中英文。结束时在终端按 Ctrl+C。
3. 左侧搜索姓名、地点、编号或别名。新建时先确认名单年份和自动编号，再上传照片。已有人物编号不可改。事发日期需完整，离世日期允许暂缺或填 YYYY-MM。请确认人工核查和全站资料日期。
4. 在「生平与案件」分别选中中文和英文原文，点击折叠。新报道请核对媒体类别，按需勾选折叠新闻标题。标题规则按 URL 全站共享。新条目排在最前，可用箭头调整。照片请使用有权使用的 JPG、PNG、WebP，并填写署名和来源。每张不超过 12 MB，整份请求含编码后图片共不超过 32 MB。移除照片不会删除原文件。
5. 同城自动匹配。首次收录的城市在地图上点击定位。检查结果中的提醒允许继续，错误需修复。预览使用当前语言，在内存中渲染人物页，关闭统计追踪和反馈提交。预览不写入仓库。
6. 未完成时导出草稿，稍后导入同一份 JSON。草稿包含人物内容和新图片，应保存在仓库外的私人位置，仅导入可信的本工具草稿。不会自动保存。已有人物被他人修改后需手动核对合并。
7. 保存前核对文件清单，点击「备份并保存」。本地网站立即使用新数据。即使 ready 为 false，记录也可能显示。保存不会提交、推送或调用 Research Agent。刷新本地网站核对，再按团队流程提交。
8. 进展、报道默认保留自定义顺序，新增项置顶。点击「最新在前」或「最早在前」可一次性排序，日期不明的排在末尾，同日保持相对顺序。可继续用箭头微调，保存后人物页按此顺序显示。
9. 在已保存人物的「基本资料」底部点击「删除此人物」，核对姓名和文件清单，输入编号，点击「备份并删除」。操作立即写入本地。其他人物共用的照片和标题规则会保留。仅清理该记录当前引用的独占照片。不会清除草稿、历史备份、Git 历史或研究记录。

## 文件与协作

- 人物写入 `data.js`，保留既有字段。浏览器通过 `coverage/stats.js` 计算 tally 和 overall，文件中的旧统计值不作为维护依据。
- 仅按需写入 `map.js`、`reading-choice/reading-choice.js`、`research-agent/config.json` 的 aliases 和 `photos/editor/`。不修改 Agent 的实现。别名仅填可公开的名字。不要同时手动改动这些文件。
- 保存时若检测到文件已变更，先导出草稿，刷新后重新导入。离线协作仍需同步 Git。两人新增同一年人物可能选中相同编号，提交前请协调。
- 备份位于 `editor/local/日期时间/`，Git 忽略。恢复前先保留现有修改，再将备份中对应文件复制回原路径。files.json 列出本次写入的文件，新照片没有旧副本。请避免覆盖同事之后的改动。不要分享含备份的整个文件夹。
- 在根目录执行 `python -B editor/test_editor.py` 可在临时副本中运行测试。

## English

Run `python3 -B editor/editor.py` from the repository root with Python 3.10+ or double-click `editor/start.cmd` on Windows. No dependencies are required. Keep the terminal open. Use the full local URL printed there if the browser does not open. Switch languages at the top right. Stop with Ctrl+C.

1. Sync with your collaborator. Search for a profile or select **New profile**. Confirm year and ID before uploading photos. Enter one public search alias per line. Check the review and dataset dates. Death dates may be incomplete.
2. Add both languages. Select unique text in each incident description to fold it. Headline folding applies to all profiles sharing the URL. Check outlet categories. Reorder entries with the arrows.
3. Credit each photo and provide its source URL. Use authorized JPG, PNG or WebP images up to 12 MB each. The full encoded request must be under 32 MB. Removing a reference leaves the file on disk. Existing cities reuse map anchors. Click the map for new cities.
4. Check and preview in either language. Preview runs in memory without analytics or feedback. Export unfinished work as a private draft outside the repository. Import trusted editor drafts only. There is no autosave.
5. Review the file list and choose **Back up and save**. Warnings allow saving. Errors block it. Saved profiles can appear on the local site even with ready set to false. Check Git changes before publishing. The editor does not push, commit, run the agent or import research reports.
6. If local files change, export the draft, reload, and reimport. Manually reconcile edits to the same profile. Coordinate IDs before working offline. Git-ignored backups are in `editor/local/`. Restore individual files to their original paths only after checking for newer changes. New photos have no previous copy. Avoid sharing backups.
7. Updates and reports keep manual order with additions at the top. Use Newest first or Oldest first for a one-time sort, then fine-tune with arrows. Undated entries come last.
8. To delete a saved profile, scroll to the bottom of Profile, select Delete profile, review files, enter the ID and choose Back up and delete. This writes immediately. Only currently referenced exclusive photos are removed. Shared resources, drafts, backups, Git history and research history remain.

## 支持与纪念 / Support & Remembrance

在人物的「支持与纪念」标签页添加公开 HTTPS 链接。选择类别，填写中英文说明，注明平台、发起人及用途。确认人物身份、家属关系、受益人和页面是否仍有效，再填核实日期并勾选「已核实，公开显示」。活动结束或筹款暂停后取消勾选。多人共用的链接要逐人维护。网站不会自动检测链接状态。

未勾选的条目只在页面上隐藏，保存并推送后仍可在公开的 data.js 中读到。不要存入私人信息。预览不发送反馈，公开站点的回忆投稿须先确认公开许可和署名方式。
