# Project Handoff & Live State — 《知我》 (`projects/zhiwo`)

> **Purpose**: Single source of truth for seamless resume across new chats, context resets, or switching between Antigravity and Gemini Desktop.
> **Rule**: Always read this file + `AGENTS.md` + `VISUAL_CRAFT_GUIDE.md` + `config.js` before making edits, and update this file before every commit / session handoff.

---

## 1. Current Status
- **Active Branch**: `main`
- **Last Verified Milestone**:
  - `projects/zhiwo/` scaffolded with 10-chapter timeline (`277.4s`), 46 timestamped lyrics (`lyrics.js`), custom engine font/asset preloading (`engine/studio-core.js`), edge-aware alpha cutout tool (`engine/cutout.mjs`), local brush calligraphy fonts (`ZhiwoBrush` = `MaShanZheng-Regular.ttf`, `ZhiwoPoem` = `ZhiMangXing-Regular.ttf`), and first minimalist pure-watercolor animated draft of **`Ch01` (`0.0s–33.0s`)**.
  - **User Live Preview Verdict on `Ch01` (`npm run dev -- zhiwo`)**: **"有点对味了！"** Minimalist, breathable, restrained `p5.brush` watercolor feel & low-saturation palette finally hit the right aesthetic vibe.
- **3 Concrete Improvements Requested for Next Session**:
  1. **Fix Live Preview Lag (`有点卡，像 PPT`)**:
     - *Root Cause*: `engine/studio-core.js` runs full `1920x1080` `p5.brush` watercolor bleed on every 60fps `requestAnimationFrame` tick (~300–500ms/frame in live browser → drops to ~2–3fps!). Offline MP4 export (`npm run render`) renders true silky 24fps, but live dev preview needs optimization.
     - *Action*: Optimize `engine/studio-core.js` interactive dev mode (e.g., default interactive preview scale `960x540` or `1280x720` with a HUD resolution toggle + throttle `tick` to target `fps: 24` / optional offscreen wash caching at `boilFps: 8`) so live browser playback with audio is genuinely smooth!
  2. **Tighter Shot Pacing (`只有几种变化，每种时间有点长`)**:
     - Upgrade `Ch01` (and all subsequent chapters) from 6–9s shots to **2.5–4.5s cinematic shot beats** per `VISUAL_CRAFT_GUIDE.md` (clear camera moves, match cuts, motion rhythm, visual punctuation synced to musical beats).
  3. **Weave In Characters & Narrative Props (`没有人物、其他元素啥的`)**:
     - Preserve the exact clean minimalist `p5.brush` watercolor restraint & breathing room, while introducing **restrained narrative characters & props** (cold-ink/white/antique-gold swordsman & guqin player, bamboo-hat raincoat swordsman, close-up plucking fingers / sword hilt with broken string & begonia, lone boat, wine cup) — keeping scenes poetic and uncluttered!
- **Next Immediate Action** (Fresh Session):
  1. Optimize interactive live-preview FPS in `engine/studio-core.js` (dev preview resolution toggle + 24fps tick throttle) and verify smooth playback in `npm run dev -- zhiwo`.
  2. Upgrade `projects/zhiwo/ch/ch01.js` (`0.0s–33.0s`) into a full-production 8–10 shot opening (2.5–4.5s per beat) that keeps the approved minimalist `p5.brush` watercolor aesthetic while adding crisp narrative character/prop storytelling beats (sword hilt foreshadowing, lone boatman silhouette, moonlit river push-in).
  3. Run `npm run check -- zhiwo` and visually inspect key rendered PNGs across Ch01 before moving to `STORYBOARD.md` + `Ch02`/`Ch03`.

---

## 2. Chapter Progress
| Chapter | File | Time Range | Musical Energy | Status | Key Preview `t` | Story Beat |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| ch01 | `ch/ch01.js` | `0.0s - 33.0s` | 0-10s 极静 → 10.2s 宏大前奏 | `in_progress` | `3.2`, `8.0`, `14.5`, `23.0` | **序幕 · 星河孤舟**：初版极简纯水彩风已获认可（"有点对味了"）；下一步：优化实时预览流畅度 + 加密至每 2.5~4.5s 镜头变化 + 融入克制的人物与剑/琴叙事意象。 |
| ch02 | `ch/ch02.js` | `33.0s - 56.0s` | 轻柔叙事主歌 A1 | `pending` | `35.0`, `42.0`, `47.5`, `53.0` | **初遇 · 夜江长歌**：独泊卸剑削桐抚琴、夜雀惊飞 → 斗笠蓑衣夜归剑客提灯踏月高歌而来。 |
| ch03 | `ch/ch03.js` | `56.0s - 78.0s` | 鼓点扬起主歌 A2 | `pending` | `58.0`, `65.0`, `70.0`, `75.5` | **知音 · 琴剑初鸣**：七弦化作水墨青山与奔涌江河；蓑衣剑客点水挥剑应和、仰首朗笑“洋洋兮又复巍峨”。 |
| ch04 | `ch/ch04.js` | `78.0s - 101.0s` | 副歌 1 饱满高亢 | `pending` | `81.0`, `88.0`, `93.0`, `99.0` | **叹世 · 明月温酒**：月下置剑温酒、碰杯星芒，穿插未来琴弦欲断的宿命闪切。 |
| ch05 | `ch/ch05.js` | `101.0s - 124.0s` | **23s 高能纯器乐间奏** | `pending` | `104.0`, `110.0`, `116.0`, `122.0` | **间奏 · 剑舞星河**：全片最燃黄金默片！一抚琴一舞剑 → 双剑凌波、引动星河倒灌。 |
| ch06 | `ch/ch06.js` | `124.0s - 147.0s` | 温润不舍主歌 B | `pending` | `126.5`, `133.0`, `139.5`, `145.0` | **别约 · 换信海棠**：天亮霜凉薄雾，折海棠系于琴尾/剑穗，指月相约来年满月再抚七弦。 |
| ch07 | `ch/ch07.js` | `147.0s - 182.0s` | 副歌 2 奔涌 → 170s 桥段骤冷 | `pending` | `152.0`, `164.0`, `172.0`, `179.5` | **赴约 · 孤冢残剑**：前半四季护琴赴约；170s 骤冷——满树海棠下唯见孤冢残剑与旧斗笠，冢前奏完最后一曲《高山流水》。 |
| ch08 | `ch/ch08.js` | `182.0s - 206.0s` | 副歌 3 巅峰撕裂爆发 | `pending` | `185.0`, `194.5`, `199.0`, `204.0` | **绝弦 · 碎琴断悲心**：戏剧最高潮！七弦一根根绷断溅火花，三尺瑶琴砸石碎骨，墨浪海棠横扫全屏。 |
| ch09 | `ch/ch09.js` | `206.0s - 229.0s` | **副歌 4 骤静弱奏清唱** | `pending` | `209.0`, `216.0`, `222.0`, `227.0` | **残梦 · 霜月告别**：伴奏抽空万籁俱寂！落花如雪覆盖残琴孤剑，蓑衣剑客虚影温柔回眸拱手化光消散。 |
| ch10 | `ch/ch10.js` | `229.0s - 277.4s` | **`la~` 48s 全曲最高峰史诗尾声** | `pending` | `233.0`, `245.0`, `258.0`, `273.0` | **尾声 · 执剑入星河**：孤侠将断弦与海棠系上剑柄（闭环 Ch01），挥剑荡开苍茫山河，独舟驶向无垠星海落印「知我」。 |

---

## 3. Locked Narrative, Taste & Aesthetic Guardrails

### Core Storyline (Version 2 — Locked)
- **Theme**: **「世人皆畏我手中三尺剑，唯君读懂我怀中七弦心」**（伯牙绝弦典故 + 《剑来》式江湖侠气）。
- **Two Leads**:
  - **佩剑琴侠**（主角）：素白/玄黑/烟灰克制劲装长衫（**禁止花哨红绿古偶配饰！**）、冷铁青锋剑、三尺焦尾瑶琴（Ch01 & Ch10 无琴，仅剑柄系金色断弦与枯海棠形成首尾闭环）。
  - **蓑衣剑客**（知音）：竹编斗笠、蓑衣、暗朱红酒葫芦、缠布古剑、一盏暖灯。
- **Audio Architecture Facts** (verified on `知我/国风堂,哦漏 - 知我.mp3`, `277.37s`):
  - `0–10.0s` ultra-quiet solo intro (`RMS 0.04`), **`10.2s` big orchestral bloom (`RMS 0.29`)**;
  - `101–124s` full 23s high-energy instrumental interlude (`Ch05`);
  - `206–229s` sudden stripped-back quiet vocal reprise (`Ch09`, RMS drops `0.32 → 0.11`);
  - `229–276s` (`Ch10`) is **NOT** a quiet fadeout—`la~` + outro surges to the **highest energy peak (`0.359` at `250s`)** and ends crisply at `276s`.

### Visual Taste & Strict Anti-Patterns (Hard-Won Lessons — NEVER Violate!)
1. **Less Is More (极简克制 + 真实 `p5.brush` 水彩呼吸感)**:
   - User loved the effortless breathing watercolor feel of `_template/ch/ch02.js` and `Ch01` (clean Xuan paper, 1–2 genuine `p5.brush` misty slate-blue / ink / warm gold washes, drifting terracotta & gold sparks, hazy film/paper micro-grain `applySilkFilmGrade`).
   - **STRICT ANTI-PATTERN**: NEVER pile "round moon + corner pink branch + reeds + round hills + toy boat + seal + 3 text blocks" into one crowded frame ("初中语文课本配图").
   - **STRICT ANTI-PATTERN**: NEVER literally copy-paste shapes from a user's reference image (absorb *taste & restraint*, not literal cutouts).
2. **Color Discipline**:
   - Avoid muddy yellowish-beige (`米黄`) + lukewarm mint/sage (`苍青`) mixes that feel "冷不冷、暖不暖".
   - Favor clean, restrained low-saturation harmonies that shift naturally with each chapter's emotion (e.g. misty slate-blue `#6b8796` / `#394f61` + ink `#222830` + warm Xuan paper `#f2ede3` + muted antique gold `#cfa052` / `#b5813d` + restrained terracotta `#c45440`, shifting to stark ink/white/red or cold silver-ink/bronze or warm glow as story demands).
3. **Typography & Seals**:
   - Use local brush calligraphy fonts (`ZhiwoPoem` = `ZhiMangXing`, `ZhiwoBrush` = `MaShanZheng`) drawn via **native Canvas2D `c2d.font`** (NOT `p5.textFont()` with commas!).
   - Keep calligraphy poetic, breathing, and integrated (no rigid bottom documentary box; no harsh red text clashing on cyan).
   - If using `drawCinnabarSeal`, ALWAYS keep transparent-background **Zhuwen** style (NEVER solid filled red square block!).

---

## 4. Technical & Engine Notes (Lessons Learned)
1. **Why Live Dev Preview Lagged (`npm run dev -- zhiwo`)**:
   - `studio-core.js` currently renders full `1920x1080` `p5.brush` washes on every 60fps `rAF` tick. Fix by adding an interactive preview scale (e.g. `960x540` / `1280x720`) and capping `tick` to `config.fps` (`24fps`) in non-render mode.
   - Note: Headless export (`npm run render`) renders offline at true 24fps (requires `brew install ffmpeg` once for final MP4 encoding).
2. **`p5.brush` Critical Gotchas**:
   - Always keep `brush.rect` / `brush.circle` strictly inside `[0..width, 0..height]` — shapes touching or exceeding canvas bounds may be silently skipped by `p5.brush`!
   - Do NOT wrap `p5.brush` calls inside WebGL `p.scale()` — compute camera zoom in screen-space coordinates so `p5` and `p5.brush` stay 100% aligned.
   - Pass 64 segments to large WebGL ellipses (`p.ellipse(x, y, d, d, 64)`) to avoid faceted 25-gon rings.
   - Keep `brush.fill` + `brush.bleed` to 3–6 large washes per frame; draw small particles/sparks/petals with lightweight `p5` shapes.
3. **Existing Reusable Assets & Tools**:
   - `engine/cutout.mjs`: Edge-aware transparent PNG extractor (`node engine/cutout.mjs <in> <out> 244`).
   - `projects/zhiwo/assets/fonts/`: `MaShanZheng-Regular.ttf`, `ZhiMangXing-Regular.ttf` (auto-preloaded by `engine/studio-core.js`).
   - `projects/zhiwo/assets/chars/qin_stand.png`: Sample transparent hero cutout (note: user felt its green sword & bright red ribbon were too "gu-ou"; future character assets in `ASSET_PROMPTS.md` should use restrained monochrome/ink/silver-white/antique-gold tones).
