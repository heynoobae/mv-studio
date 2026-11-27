# MV Studio 复用工作流指南

这套工程用来制作类似 `PDoomVideo` 的**代码驱动手绘水彩风 MV**，并配合 **Antigravity + Gemini 桌面端** 合理分流额度。

---

## 一、在 Gemini 桌面端接入本地 MCP

打开 **Gemini.app → 设置 → 扩展程序（MCP）**，添加一个本地 Stdio MCP Server：

- **名称**：`mv-studio`
- **命令（Command）**：`/opt/homebrew/bin/node`
- **参数（Args）**：`["/Users/heynoobae/Desktop/Video/mcp/server.mjs"]`
- **环境变量（可选）**：`MV_WORKSPACE_ROOT=/Users/heynoobae/Desktop/Video`

如果是 JSON 配置文件格式，直接填入：

```json
{
  "mcpServers": {
    "mv-studio": {
      "command": "/opt/homebrew/bin/node",
      "args": ["/Users/heynoobae/Desktop/Video/mcp/server.mjs"],
      "env": {
        "MV_WORKSPACE_ROOT": "/Users/heynoobae/Desktop/Video"
      }
    }
  }
}
```

接入后，Gemini 桌面端会自动获得 12 个本地工具：
- 文件操作：`list_files`、`read_file`、`write_file`、`edit_file`、`search_text`
- Git 安全操作：`git_status`、`git_diff`、`git_log`、`git_branch`、`git_commit`
- 质量校验与视觉自检：**`check_project`**（语法/配置检查）、**`render_preview`**（渲染指定时间点 `t` 的截图并直接发回给 Gemini 肉眼检查！）

---

## 二、每做一首新歌的标准流程（可无限复用）

### 第 1 步：创建新项目
```bash
npm run new -- zhiwo
```
这会自动把 `projects/_template/` 复制成 `projects/zhiwo/`。

### 第 2 步：配置音频与歌词
1. 编辑 `projects/<slug>/config.js`：填好 `title`、`artist`、`audio`（如 `'/知我/国风堂,哦漏 - 知我.mp3'`）、`duration`、`palette` 和 `chapters`。
2. 编辑 `projects/<slug>/lyrics.js`：填入带时间戳的歌词数组。

### 第 3 步：双端分工制作（省额度 + 保质量）
- **Antigravity**：搭新歌初始配置、核心共享角色/视觉组件（`shared.js`）、修复引擎问题。
- **Gemini 桌面端（开 Task 模式）**：
  - 写分镜表 `STORYBOARD.md` 和动画规范 `ANIMATION_GUIDE.md`；
  - 逐章节编写和打磨 `ch/ch01.js` ~ `ch/ch0N.js`；
  - 每改完一章，让它调用 `check_project` + `render_preview(project, t)` 自己看图调构图、配色和节奏，满意后 `git_commit`。

> **给 Gemini 桌面端的推荐开场 Prompt**：
> 「请先用 `read_file` 阅读 `AGENTS.md`、`projects/<slug>/STORYBOARD.md` 和 `projects/<slug>/ANIMATION_GUIDE.md`。先切一个工作分支，然后完成 `ch01.js` 的画面实现。写完后调用 `check_project` 检查语法，并调用 `render_preview` 在关键时间点截图自检，直到构图和质感满意后再 commit。」

### 第 4 步：浏览器实时预览（带音频同步）
```bash
npm run dev -- zhiwo
```
打开终端打印的 `http://127.0.0.1:4173/engine/studio.html?project=zhiwo`，支持空格播放/暂停、进度条拖动、左右方向键逐帧微调。

### 第 5 步：导出成片 MP4
先确保已安装 FFmpeg（一次性安装）：
```bash
brew install ffmpeg
```
然后渲染导出：
```bash
# 仅渲染单帧快速检查
npm run render -- --project zhiwo --preview-t 3.5

# 渲染某一段测试视频（例如 0s 到 15s）
npm run render -- --project zhiwo --start 0 --end 15

# 渲染整首 1080p 成片
npm run render -- --project zhiwo
```
成片会输出到 `projects/<slug>/output/<slug>.mp4`。
