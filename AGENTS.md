# AGENTS.md — MV Studio Shared Rules (Antigravity & Gemini Desktop)

This repository is a reusable, deterministic `p5.js` + `p5.brush` music video studio.
Both **Antigravity** and **Gemini Desktop** work on the **same local workspace**.

## Directory Layout
- `engine/`: Shared studio runtime (`studio.html`, `studio-core.js`, `serve.mjs`, `render.mjs`, `new-project.mjs`). Avoid modifying `engine/` during per-song chapter work unless fixing a shared bug.
- `mcp/server.mjs`: Local stdio MCP server for Gemini Desktop.
- `projects/_template/`: Reusable starter template for new songs.
- `projects/<slug>/`: Individual MV projects (`config.js`, `lyrics.js`, `shared.js`, `STORYBOARD.md`, `ANIMATION_GUIDE.md`, `ch/ch01.js` ...).

## Mandatory Coding & Quality Rules
1. **Deterministic Time-Pure Chapters**:
   - Every `projects/<slug>/ch/chXX.js` MUST export `export function draw(ctx)`.
   - Every frame MUST be a pure function of `ctx.t`, `ctx.localT`, and `ctx.progress`.
   - NEVER use `Math.random()`, `Date.now()`, or mutable cross-frame variables. Use `ctx.utils.createRng(seed)`.
2. **Resolution Independence**:
   - Always compute positions and sizes relative to `ctx.width` and `ctx.height` so `1280x720` previews match `1920x1080` final renders.
3. **Verify Every Chapter Visually**:
   - After editing any chapter or `shared.js`, ALWAYS run:
     1. `check_project(project)` to catch syntax/config errors.
     2. `render_preview(project, t)` at key timestamps (start, mid, climax, end) and **visually inspect the returned PNG** for layout, readability, watercolor balance, and lyric overlap.
4. **Git Hygiene**:
   - Before major edits in Gemini Desktop, create/switch to a working branch via `git_branch` (e.g. `feat/<slug>-ch03`).
   - Commit clean milestones with `git_commit` after visual verification passes.
   - Never commit audio/video binaries (`*.mp3`, `*.flac`, `*.mp4`) or `.previews/` / `frames/`.
