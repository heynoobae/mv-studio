# MV Studio 复用工作流指南

这套工程用来制作类似 `PDoomVideo` 的**代码驱动手绘水彩风 MV**，并配合 **Antigravity + Gemini 桌面端（任务模式 + 关联文件夹）** 合理分流额度。

---

## 一、Gemini 桌面端配置（一次性）

打开 **Gemini.app → 设置 → 任务**：
1. 打开 **「使用任务模式委托工作」**（推荐同时打开「让此 Mac 保持唤醒状态以运行任务」）；
2. 在 **「关联的文件夹」** 中添加 `/Users/heynoobae/Desktop/Video`；
3. 在 **「用量限额」** 中关闭「自动选择模型」，并在任务输入框右下角手动锁定 **`4 Neon`**；
4. 在 **「自定义 → 连接器 → 关联应用 → + 自定义 → 本地 MCP」** 中添加精简版 `mv-studio` MCP：
   - **Name**：`mv-studio`
   - **说明**：`MV Studio 视觉渲染自检、语法校验与 Git 工具`
   - **命令**：`/opt/homebrew/bin/node /Users/heynoobae/Desktop/Video/mcp/server.mjs`
   - **Allow full file access**：**勾选**（因为 Puppeteer 需要读取 `~/.cache/puppeteer` 里的无头 Chrome）

---

## 二、防上下文爆掉 & 无缝切会话机制

做长 MV 最怕聊太长上下文爆掉、会话崩掉，或在 Antigravity 与 Gemini 之间来回切时丢设定。这套工作流用**文件落盘**彻底解决：

1. **每个项目内置动态接续档 `projects/<slug>/HANDOFF.md`**：
   - 记录当前分支、各章节完成状态表、已敲定的视觉/配色/构图铁律、踩过的坑、以及下一棒的精确待办。
2. **每完成 1~2 个章节就强制落盘（Checkpoint）**：
   - 让 AI 更新 `HANDOFF.md`（并在本地做一次 `git commit`）；
   - **主动开新会话**（不要硬撑超长对话，每 1~2 章开新对话既省额度又保持模型智商在线）。
3. **新会话“一句话无缝接续”提示词**：
   > 「请先阅读 `AGENTS.md`、`projects/<slug>/HANDOFF.md`、`projects/<slug>/config.js` 和 `projects/<slug>/STORYBOARD.md`。按照 `HANDOFF.md` 里的 Next Immediate Action 继续推进下一章，完成后更新 `HANDOFF.md`。」

---

## 三、每做一首新歌的标准流程（可无限复用）

### 第 1 步：创建新项目
```bash
npm run new -- zhiwo
```
会自动把 `projects/_template/` 复制成 `projects/zhiwo/`。

### 第 2 步：配置音频与歌词
1. 编辑 `projects/<slug>/config.js`：填好 `title`、`artist`、`audio`（如 `'/知我/国风堂,哦漏 - 知我.mp3'`）、`duration`、`palette` 和 `chapters`。
2. 编辑 `projects/<slug>/lyrics.js`：填入带时间戳的歌词数组。

### 第 3 步：双端分工制作（省额度 + 保质量）
- **Antigravity**：搭新歌初始配置、歌词时间轴、共享核心视觉组件（`shared.js`）、批量检查与 Git 提交。
- **Gemini 桌面端（任务模式 + `📁 Video` + `Neon`）**：
  - 写分镜表 `STORYBOARD.md` 和动画规范 `ANIMATION_GUIDE.md`；
  - 逐章节编写和打磨 `ch/ch01.js` ~ `ch/ch0N.js`；
  - 每次完成后更新 `HANDOFF.md`。

### 第 4 步：本地校验 & 浏览器带音频实时预览
```bash
# 语法与章节配置检查
npm run check -- zhiwo

# 启动本地预览服务器（带音频同步、进度条、逐帧微调）
npm run dev -- zhiwo
```
打开终端打印的 `http://127.0.0.1:4173/engine/studio.html?project=zhiwo` 即可边听歌边看画面。

### 第 5 步：渲染预览帧 & 导出成片 MP4
首次导出 MP4 前先安装 FFmpeg（一次性）：
```bash
brew install ffmpeg
```
渲染命令：
```bash
# 渲染单帧 PNG 预览（输出到 projects/<slug>/.previews/）
npm run render -- --project zhiwo --preview-t 3.5

# 渲染某一段测试视频（例如 0s 到 15s）
npm run render -- --project zhiwo --start 0 --end 15

# 渲染整首 1080p 成片（输出到 projects/<slug>/output/<slug>.mp4）
npm run render -- --project zhiwo
```
