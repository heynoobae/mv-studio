# AGENTS.md — MV Studio Shared Rules (Antigravity & Gemini Desktop)

This repository is a reusable, deterministic `p5.js` + `p5.brush` music video studio.
Both **Antigravity** and **Gemini Desktop** (via Linked Folder) work directly on the **same local workspace**.

## Directory Layout
- `engine/`: Shared studio runtime (`studio.html`, `studio-core.js`, `serve.mjs`, `render.mjs`, `check.mjs`, `new-project.mjs`). Avoid modifying `engine/` during per-song chapter work unless fixing a shared bug.
- `VISUAL_CRAFT_GUIDE.md`: Shared cinematography, framing, motion, character-rig, and transition craft rules (distilled from `Demo.mp4`). Always apply these principles when storyboarding and animating.
- `projects/_template/`: Reusable starter template for new songs.
- `projects/<slug>/`: Individual MV projects (`config.js`, `lyrics.js`, `shared.js`, `STORYBOARD.md`, `ANIMATION_GUIDE.md`, `HANDOFF.md`, `ch/ch01.js` ...).

## Mandatory Coding & Quality Rules
1. **Deterministic Time-Pure Chapters**:
   - Every `projects/<slug>/ch/chXX.js` MUST export `export function draw(ctx)`.
   - Every frame MUST be a pure function of `ctx.t`, `ctx.localT`, and `ctx.progress`.
   - NEVER use `Math.random()`, `Date.now()`, or mutable cross-frame variables. Use `ctx.utils.createRng(seed)`.
2. **Resolution Independence**:
   - Always compute positions and sizes relative to `ctx.width` and `ctx.height` so `1280x720` previews match `1920x1080` final renders.
3. **Performance & Watercolor Balance**:
   - Reserve `brush.fill(...)` + `brush.bleed(...)` for 3–8 large painterly washes per frame. Use lightweight `p5` shapes or ink strokes (`brush.set('HB', ...)`) for small particles, rain, petals, or stars.
4. **Verify Every Chapter**:
   - In **Gemini Desktop** (with `mv-studio` MCP): call `check_project(project)` and `render_preview(project, t)` at key timestamps (start, mid, climax, end) and **visually inspect the returned PNG** before moving on.
   - In **Antigravity / terminal**: run `npm run check -- <slug>` and `npm run render -- --project <slug> --preview-t <sec>` and inspect the PNG in `projects/<slug>/.previews/`.
5. **Git Hygiene**:
   - Commit clean milestones after visual verification passes.
   - Never commit audio/video binaries (`*.mp3`, `*.flac`, `*.mp4`) or `.previews/` / `frames/` / `output/`.
6. **Session Continuity & Handoff (Zero Context Loss)**:
   - **On every new session / after context reset**: NEVER rely on chat memory. Immediately read `projects/<slug>/HANDOFF.md`, `config.js`, `STORYBOARD.md`, and `ANIMATION_GUIDE.md` before making edits.
   - **Before ending a session or switching tools**: Update `projects/<slug>/HANDOFF.md` with:
     - Updated chapter status table (`pending` / `in_progress` / `verified`) & verified preview timestamps;
     - Any newly locked visual/technical decisions (so future sessions stay visually consistent);
     - Any bugs/lessons learned;
     - Exact "Next Immediate Action" for the next session.
