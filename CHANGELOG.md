# Changelog

All notable changes to this repository are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **日期主题色**：新增 `src/timeline-color.ts`，按本地日序号在 7 组冷暖交替色调中稳定轮换，跨月跨年保持相邻日期区分且刷新一致。
- **测试覆盖**：新增条目操作菜单、移动端原生顶栏兼容、日期配色、时间线跨天滚动与年度热力图等自动化回归测试。

### Changed

- **桌面双栏工作区重构**：取消左栏拆分布局，在宽屏（≥ 800px）下统一为「左侧时间线 + 右侧面板」；当宽度 ≥ 1120px 时月历与标签列表也收敛至右栏，纵向导航置于右栏顶部，横向导航跨栏排布。
- **时间线排版优化**：时间胶囊与正文同行展示，借助 CSS `subgrid` 对齐多行续行与跨天条目左缘，优化卡片主题与窄屏表现。
- **精简条目操作入口**：桌面端悬停或键盘聚焦时显示收藏与更多菜单（已收藏的心形常显）；移动端收敛为单一更多操作按钮，收藏移入菜单内并以小红心呈现状态。
- **聚焦纯日记记录体验**：移除独立的 TODO 任务模块与任务类型筛选，同时保留对历史勾选记录与习惯打卡的解析、展示与安全编辑支持。
- **无限滚动与统计修正**：时间线跨天加载延伸至最早一篇有记录的日记；修正年度热力图星期标签与月份列对齐。
- **移动端适配**：补齐 Obsidian 1.16 原生移动顶栏与安全区样式兼容，完善移动端主区标签页菜单项。
- **文档与工程整理**：重写 `README.md` 与 `CHANGELOG.md`，更新插件元数据与仓库内快捷指令模板链接，清理历史过时文档与硬编码路径配置。

## [2.33.0] — Upstream Baseline

- 本仓库基于 [zhaohongxuan/journal-partner](https://github.com/zhaohongxuan/journal-partner) `v2.33.0`（`159c134`）起步并转为独立维护。
- 如需查阅早期的历史变更记录，请参考原上游仓库的发布日志。
