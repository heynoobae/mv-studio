# Project Handoff & Live State

> **Purpose**: Single source of truth for seamless resume across new chats, context resets, or switching between Antigravity and Gemini Desktop.
> **Rule**: Always read this file first when resuming, and update it before every commit / session handoff.

## 1. Current Status
- **Active Branch**: `main`
- **Last Verified Milestone**: Initial template created
- **Next Immediate Action**:
  1. Fill in `config.js` (audio path, duration, chapters, palette) and `lyrics.js`.
  2. Write `STORYBOARD.md` and design shared assets in `shared.js`.
  3. Implement and visually verify chapters one by one.

## 2. Chapter Progress
| Chapter | File | Time Range | Status (`pending` / `in_progress` / `verified`) | Key Preview `t` | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ch01 | `ch/ch01.js` | `0.0s - 6.0s` | `verified` | `1.5`, `3.0`, `5.0` | Template intro |
| ch02 | `ch/ch02.js` | `6.0s - 12.0s` | `verified` | `7.5`, `9.0`, `11.0` | Template verse |

## 3. Locked Visual & Technical Decisions
*(Record style choices so new sessions never contradict previous chapters)*
- **Art Style**: Hand-painted watercolor & ink (`p5.js` + `p5.brush`)
- **Resolution / FPS**: `1920x1080` @ `24fps` (`boilFps: 8`)
- **Subtitle Style**: Crisp 2D overlay at bottom 92%, warm off-white with soft dark shadow

## 4. Known Issues & Lessons Learned
- Keep `brush.fill` + `brush.bleed` to 3–8 large washes per frame; use lightweight `p5` shapes for small particles so headless rendering stays fast (~10s/preview).
