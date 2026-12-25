# Journal Partner

[![Obsidian Plugin](https://img.shields.io/badge/Obsidian-Plugin-7c3aed?style=flat-square&logo=obsidian&logoColor=white)](https://obsidian.md)
[![Version](https://img.shields.io/github/manifest-json/v/zhutiancillm/journal-partner?style=flat-square&color=7c3aed&label=version)](https://github.com/zhutiancillm/journal-partner/blob/main/manifest.json)
[![License](https://img.shields.io/github/license/zhutiancillm/journal-partner?style=flat-square&color=7c3aed)](LICENSE)

面向 Obsidian 的日常时间线记录插件。在日记的指定区段自动高亮并保护时间戳，提供侧边栏与主区双入口的快速记录工作台，集成了图片、录音与语音转文字、习惯打卡、收藏卡片墙、随机回顾、分享卡片以及多维度年度统计热力图。

> **项目来源**：本项目基于 [zhaohongxuan/journal-partner](https://github.com/zhaohongxuan/journal-partner) 开发并独立维护，遵循 [MIT License](LICENSE)。

---

## 目录

- [核心功能](#核心功能)
- [安装](#安装)
- [快速开始](#快速开始)
- [语音转文字配置](#语音转文字配置)
- [URL 协议与快捷指令](#url-协议与快捷指令)
- [设置参考](#设置参考)
- [开发与构建](#开发与构建)
- [致谢与许可](#致谢与许可)

---

## 核心功能

### 1. 时间戳高亮与编辑器增强

在指定日记标题（默认 `## Journal`）内自动识别行首时间戳并渲染为徽标，同时在源码模式、实时预览与阅读视图生效。

```markdown
## Journal

- 07:35 晨跑 5 公里，状态不错 #log/fitness
- 10:12 梳理完本周的技术文档结构
- 14:40 下午喝了手冲咖啡，顺手读完两章书
- 21:15 复盘今天的时间分配，明天把上午留给深度工作
```

- **自定义作用域**：自由设定目标标题文本与层级（H1–H6），不影响文档其他区域。
- **灵活的时间格式**：内置预设并支持自定义格式（`HH/H`、`hh/h`、`mm/m`、`ss/s`、`A/a` 与 `[固定文本]`），切换格式后自动兼容历史旧格式记录；高级选项支持自定义正则。
- **双主题配色**：文字色与背景色分别提供白天与深色两套配色，随 Obsidian 主题即时切换。
- **编辑器辅助**：
  - **只读保护**：防止在编辑正文时误删或改坏已有时间戳。
  - **回车自动插入**：在 Journal 列表项内回车，自动为新行补全当前时间戳。
  - **Tab 缩进处理**：在顶级时间戳行首按 Tab 转为子项缩进，光标自动定位到正文处。
  - **划词写入**：在任意笔记选中文本后右键，一键「将选中文字添加到 Journal」。

### 2. 快速记录工作台与桌面双栏布局

依赖 Obsidian 内置 **Daily Notes** 核心插件，提供**右侧边栏**与**主区标签页**两种独立视图（可同时打开），并支持在桌面端拖出为独立小窗。

- **响应式双栏工作区**（桌面端可开关）：
  - 宽度 `< 800px`：简洁单栏，顶部横向导航。
  - 宽度 `≥ 800px`：左栏为输入框与时间线，右栏展示习惯打卡、近期记录热力图与随机笔记。
  - 宽度 `≥ 1120px`：右栏进一步展开当月月历与全部标签列表，点击日期或标签即可就地筛选。
  - 导航栏默认顶部横向，宽屏下可选切换为右栏顶部的纵向导航。
- **主区状态记忆**：主区标签页会记住上次停留的页面（时间线、统计、标签筛选、单日视图、收藏），重启后自动恢复。
- **Live Preview 输入体验**：
  - 内嵌 Markdown 实时预览编辑器，支持 `@` / `[[` 触发文件双链补全。
  - 输入框顶部显示当前标签胶囊，通过 `+` 按钮可多选预设标签或临时新建标签。
  - 支持自定义提交快捷键（`Shift+Enter` / `Ctrl+Enter` / `Alt+Enter` / `Ctrl+Shift+Enter`），并支持打开时自动聚焦（移动端自动拉起输入法键盘）。
- **多媒体记录**：
  - **图片**：在输入框直接 `Ctrl/Cmd+V` 粘贴剪贴板图片，或点击图片按钮从本地选择；时间线中的图片支持点击全屏灯箱预览、缩放、复制图片及复制远程链接。
  - **录音**：内置一键录音（实时波形与计时，优先 `m4a`、降级 `webm`），自动保存为附件并渲染为可播放音频条。
  - **语音转文字**：配置 OpenAI 兼容转写接口后支持实时边说边转写或录完一次性转写。
- **清晰的时间线**：
  - 提供**气泡**与**简约卡片**两种主题，时间与正文同行排布，多行正文沿正文左缘整齐续行。
  - 按本地日期稳定分配 7 组冷暖交替的日历主题色，跨月跨年依然相邻区分、刷新不变。
  - 跨天无限滚动，自动跳过空白日期直到最早一篇有记录的日记；支持单日正序 / 倒序切换。
  - 桌面端悬停或聚焦条目显示收藏与更多操作（已收藏的心形常显）；移动端精简为单一更多菜单按钮与收藏状态标记，减少窄屏遮挡。
  - 条目菜单支持复制、弹窗编辑（带标签管理与实时预览）、生成分享卡片以及删除（含录音时可选择仅删录音或连同记录移入回收站）。

### 3. 习惯打卡

- 将每日习惯固定在时间线上方（宽屏位于右栏），点击即打卡。
- **零额外数据文件**：每次打卡直接以带时间戳的勾选记录（如 `- [x] 07:12 #log/habit 早起`）写入今日日记，与编辑器保持单一事实来源。
- 支持自定义图标与打卡标签、全部完成后自动收起（可通过工具栏火焰按钮随时展开），以及可选将状态镜像写入日记 `frontmatter`。

### 4. 收藏卡片墙、随机回顾与分享卡片

- **收藏卡片墙**：独立瀑布流页面，每条收藏拥有稳定的柔和底色；支持按正文、`#标签`（含子标签）或日期检索，按收藏时间切换排序，取消收藏后提供短时撤销，并自动清理原日记已删改的失效收藏。
- **随机回顾**：从历史日记中随机抽取一天重温，兼容无时间戳的纯段落旧日记，回顾条目同样支持收藏与分享。
- **分享日记卡片**：内置「纸间」「日签」「夜笺」三套模板，左侧实时预览、右侧切换日期/标签/署名开关，支持复制图片、保存 PNG、保存到笔记库与系统分享。
- **随机读书划线（可选）**：开启并填写微信读书官方 API Key 后，输入框出现书本按钮，可结合本地缓存与热门划线权重随机抽取自己的读书划线插入日记（`Ctrl/Cmd+点击` 可在同一本书内重抽）。

### 5. 多维度统计与热力图

- 提供 **周 / 月 / 年 / 总览** 四种维度，自动防抖同步最新改动。
- 顶部摘要展示累计字数、与上一时段的条数对比、记录天数、总条数、最长连续天数、日均条数及录音数。
- 年视图包含按卡片宽度自适应铺满的 7×53 年度热力图与每月记录柱状图；点击任意有记录的日期，可在时间线中直接定位查看当天内容。
- 完整兼容无时间戳的旧日记，纯段落文本同样计入字数、条数与写作天数。

### 6. 多语言与移动端适配

- 支持**跟随系统**（默认：中文环境自动使用简体中文，其他环境使用英文）、**English** 与 **简体中文**，切换即刻生效。
- 移动端支持选择从主编辑区或右侧滑出抽屉打开，支持隐藏 Obsidian 底部导航栏，并保留原生顶栏与刘海/底部安全区边距。

---

## 安装

> 使用快速记录、时间线、习惯打卡与统计功能前，请先确保已启用 Obsidian 内置核心插件 **Daily Notes（日记）**。

### 方式一：通过 BRAT 安装（推荐）

1. 在 Obsidian 社区插件市场安装并启用 [BRAT](https://github.com/TfTHacker/obsidian42-brat)。
2. 打开命令面板（`Cmd/Ctrl + P`），运行 **BRAT: Add a beta plugin for testing**。
3. 输入仓库地址：`https://github.com/zhutiancillm/journal-partner`。
4. 下载完成后，在 **设置 → 第三方插件** 中启用 **Journal Partner**。

### 方式二：手动安装

1. 前往 [Releases](https://github.com/zhutiancillm/journal-partner/releases) 下载最新版本的 `main.js`、`manifest.json` 和 `styles.css`。
2. 在你的 Vault 中创建 `.obsidian/plugins/journal-partner/` 目录并放入上述三个文件。
3. 在 Obsidian **设置 → 第三方插件** 中启用 **Journal Partner**。

### 方式三：从源码构建

```bash
git clone https://github.com/zhutiancillm/journal-partner.git
cd journal-partner
npm ci
npm run build
```

构建完成后，将 `dist/main.js`、根目录的 `manifest.json` 和 `styles.css` 复制到目标 Vault 的 `.obsidian/plugins/journal-partner/` 目录即可。

---

## 快速开始

1. 点击左侧功能区的羽毛笔图标，或在命令面板执行：
   - **打开 Journal Partner 侧边栏**
   - **在主区打开 Journal Partner**
2. 在顶部输入框写下想法，按 `Shift + Enter`（可在设置中修改）提交，内容会自动写入今日日记的 `## Journal` 区段。
3. 顶部导航栏可在 **速记 / 随机 / 收藏 / 统计** 之间切换；工具栏提供搜索、标签筛选与习惯卡片显隐开关。
4. 在桌面端可将记录视图拖出为独立小窗，或开启「桌面宽屏工作区」在主区获得完整双栏体验。

---

## 语音转文字配置

开启 **设置 → Journal Partner → 语音转文字** 后，填写任意 OpenAI 兼容的 `/audio/transcriptions` 接口即可使用（关闭开关时仍可使用纯录音功能）。

| 服务商 | 转写地址 | 参考模型 | 说明 |
| --- | --- | --- | --- |
| SiliconFlow | `https://api.siliconflow.cn/v1/audio/transcriptions` | `FunAudioLLM/SenseVoiceSmall` | 国内可直连，中文识别效果好 |
| Groq | `https://api.groq.com/openai/v1/audio/transcriptions` | `whisper-large-v3` | 响应极快 |
| OpenAI | `https://api.openai.com/v1/audio/transcriptions` | `whisper-1` | 官方标准接口 |
| 自建服务 | `http://<your-host>:9000/v1/audio/transcriptions` | `whisper-1` 等 | 如 faster-whisper 等 OpenAI 兼容部署 |

- **实时转写（默认开启）**：录音期间按静音停顿分段转写并带上下文拼接。
- **整段转写（关闭实时转写）**：停止录音后一次性提交完整音频转写。

---

## URL 协议与快捷指令

插件注册了 `obsidian://journal-partner` 协议，可通过 Apple Shortcuts、Raycast 或命令行直接调用：

```text
# 打开面板并立即开始录音
obsidian://journal-partner?cmd=record

# 直接向今日日记写入文字（可附带音频相对路径与自定义时间）
obsidian://journal-partner?text=<URL编码内容>
obsidian://journal-partner?text=<URL编码内容>&audio=Assets/audio/clip.m4a&time=15:30
```

| 参数 | 说明 |
| --- | --- |
| `cmd` | 设为 `record` 时自动打开记录视图并开始录音 |
| `text` | 条目正文（URL 编码）；非 `cmd=record` 模式下与 `audio` 至少提供其一 |
| `audio` | Vault 内音频附件相对路径，写入时自动转为 `![[...]]` |
| `time` | 可选自定义时间戳（需匹配当前或历史时间格式），缺省使用当前时间 |

仓库内置快捷指令模板：[`shortcuts/journal-partner-voice-capture.shortcut`](shortcuts/journal-partner-voice-capture.shortcut)，下载后可直接导入 macOS / iOS「快捷指令」App，并绑定到 iPhone Action Button 实现锁屏听写落盘。

---

## 设置参考

打开 **Obsidian 设置 → 第三方插件 → Journal Partner**：

### 外观与通用

| 设置项 | 说明 | 默认值 |
| --- | --- | --- |
| 语言 | `跟随系统` / `English` / `中文` | `跟随系统` |
| 时间线主题 | `气泡` / `简约卡片` | `气泡` |
| 隐藏 Obsidian 移动端底部工具栏 | 在移动端查看 Journal Partner 时隐藏底部栏 | 关闭 |

### 时间戳设置

| 设置项 | 说明 | 默认值 |
| --- | --- | --- |
| 日记标题 | 插件生效的目标标题（不含 `#`） | `Journal` |
| 标题层级 | 目标标题级别（H1–H6） | `H2` |
| 只读保护 | 禁止在编辑器中直接修改已有时间戳 | 开启 |
| 回车自动插入 | 在 Journal 列表内按回车自动插入当前时间 | 开启 |
| 排序方式 | 当日条目排序：`最新在上` / `最早在上` | `最新在上` |
| 插入时间格式 | 选择预设或自定义时间格式，兼容历史格式 | `HH:mm` |
| 匹配正则（高级） | 识别时间戳的正则表达式 | `\d{2}:\d{2}` |

### 标签与颜色（折叠组）

| 设置项 | 说明 | 默认值 |
| --- | --- | --- |
| 预设标签 | 输入框标签选择器中展示的常用标签 | `#log/fitness`、`#log/code` |
| 默认标签 | 每次打开输入框自动选中的标签（预设标签子集） | 空 |
| 日记标签展示数量 | 标签筛选菜单中最多展示的日记汇总标签数（`0` 为不限） | `15` |
| 文字颜色 / 背景颜色 | 时间戳徽标的白天与深色两套配色，支持一键恢复默认 | `#7c3aed` / `#ede9fe`（亮）<br>`#a78bfa` / `#2e1065`（暗） |

### 语音、划线与习惯

| 模块 | 主要配置项 |
| --- | --- |
| 语音转文字 | 图片/录音保存目录（留空跟随 Obsidian 附件设置）、转写开关、转写地址、API Key、模型、语言提示、实时转写开关 |
| 随机划线（微信读书） | 显示读书按钮（默认关闭）、微信读书 API Key、自动附加标签、热门划线加权与权重、最少划线数阈值、同书重抽开关、自定义插入模板与缓存清理 |
| 习惯打卡 | 显示习惯卡片、全部完成后自动隐藏、可选镜像写入 `frontmatter` 属性、自定义习惯列表（名称、图标、标签） |

### 工作区与外部调用

| 设置项 | 说明 | 默认值 |
| --- | --- | --- |
| 分享卡片署名 | 导出分享卡片时的默认署名 | 空 |
| 移动端从侧边栏打开 | 移动端改由右侧滑出抽屉打开 | 关闭 |
| 启动时打开 Journal Partner | Obsidian 恢复工作区后自动打开 | 关闭 |
| 打开时自动聚焦输入框 | 打开视图时自动聚焦输入区（移动端拉起键盘） | 开启 |
| 桌面端点击图标时打开 | `右侧边栏` / `主区标签页` | `右侧边栏` |
| 桌面端导航方向 | `横向` / `纵向`（纵向仅在桌面双栏右栏生效） | `横向` |
| 桌面宽屏工作区 | 宽度 ≥ 800px / ≥ 1120px 自动启用双栏布局 | 开启 |
| 提交快捷键 | 输入框提交快捷键组合 | `Shift + Enter` |
| 快捷指令与 URL Scheme | 获取快捷指令模板与一键复制 `obsidian://journal-partner?cmd=record` | — |

---

## 开发与构建

### 常用命令

```bash
npm ci           # 按 package-lock.json 安装依赖
npm run dev      # 监听 src/ 变更并持续构建 dist/main.js（含内联 sourcemap）
npm test         # 运行 test/*.test.mjs 自动化测试
npm run lint     # 运行 ESLint（基于 eslint-plugin-obsidianmd）
npm run build    # TypeScript 类型检查 + esbuild 生产打包
npm run deploy   # 构建并同步到项目内隔离测试库 dev-vault/
```

> 浏览器集成测试（如图片预览与分享卡片渲染测试）会自动探测本机 Chrome/Chromium，也可通过环境变量 `CHROME_BIN` 手动指定浏览器可执行路径。

### 目录结构

```text
.
├── src/
│   ├── main.ts                  # 插件入口、编辑器扩展、协议处理与设置面板
│   ├── capture-view.ts          # 快速记录工作台视图（时间线、搜索、回顾、统计与交互）
│   ├── capture-input.ts         # 内嵌 Live Preview 编辑器封装与降级输入实现
│   ├── section.ts               # 设置类型与默认值、日记区段解析与时间戳装饰
│   ├── time-format.ts           # 自定义时间格式解析与多历史格式兼容
│   ├── timeline-color.ts        # 按本地日序号生成的稳定日期主题色
│   ├── rail.ts / side-panel.ts  # 桌面双栏右侧面板（月历、标签、近期热力图、随机笔记）
│   ├── favorites-board.ts       # 收藏卡片墙与检索/排序/撤销交互
│   ├── habits.ts                # 习惯打卡解析与记录生成
│   ├── quotes.ts                # 微信读书划线抓取、本地缓存与加权抽取
│   ├── stats*.ts                # 统计数据聚合、年度热力图与时段图表
│   ├── edit-entry-modal.ts      # 条目弹窗编辑器（共享标签芯片与实时预览）
│   ├── share-card-*.ts          # 分享卡片弹窗与 Canvas 渲染导出
│   ├── image-preview.ts         # 时间线图片灯箱预览与剪贴板复制
│   ├── entry-draft.ts           # 前置标签与正文无损拆合
│   ├── default-tags.ts          # 预设标签与默认标签一致性同步
│   ├── tag-filter-links.ts      # 时间线内标签点击拦截筛选
│   ├── mention-suggest.ts       # @ 触发的库内文件双链补全
│   ├── startup.ts / view-state.ts # 启动打开时机与主区视图状态持久化
│   └── i18n.ts                  # 中英文文案与本地化日期/数字格式
├── test/                        # Node 单元测试与浏览器端布局/渲染回归测试
├── shortcuts/                   # Apple Shortcuts 快捷指令模板
├── styles.css                   # 插件样式表
├── manifest.json                # Obsidian 插件清单
└── deploy.sh                    # 本地隔离测试库部署脚本
```

---

## 致谢与许可

- 本项目基于 [zhaohongxuan/journal-partner](https://github.com/zhaohongxuan/journal-partner) 开发，感谢原作者打下的功能基础。
- 基于 [MIT License](LICENSE) 开源。
