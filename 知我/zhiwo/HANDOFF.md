# Project Handoff & Live State — 《知我》 (`projects/zhiwo`)

> **Purpose**: Single source of truth for seamless resume across new chats, context resets, or switching between Antigravity and Gemini Desktop.
> **Rule**: Always read this file + `AGENTS.md` + `VISUAL_CRAFT_GUIDE.md` + `config.js` before making edits, and update this file before every commit / session handoff.

---

## 1. Current Status
- **Active Branch**: `main`
- **Last Verified Milestone**:
  - **Engine Live Preview Fluency Fixed (`engine/studio-core.js` & `engine/studio.html`)**:
    - Interactive dev mode (`!RENDER_MODE`) now defaults to **`960×540`** (4× fewer pixels than 1920×1080) with auto stage-fit CSS and a HUD resolution switcher (`640×360 Fast` / `960×540 Preview` / `1280×720 HD` / `1920×1080 Full`).
    - Interactive `tick()` loop is now throttled to target **`24fps`** (with HUD `24 / 16 / 12 fps` selector + live `ms/frame` readout) and coalesced scrubber rendering — solving the live-preview PPT stutter while keeping headless offline render (`npm run render`) strictly at full `1920×1080`!
  - **`Ch01` (`0.0s–33.0s`) Upgraded to Locked Benchmark Sample (`projects/zhiwo/ch/ch01.js`)**:
    - Preserves the approved minimalist `p5.brush` watercolor breath & low-saturation palette (`#f2ede3` paper, `#6b8796` / `#394f61` slate-blue, `#222830` ink, `#cfa052` / `#b5813d` antique gold, `#c45440` terracotta).
    - Upgraded to **9 tight cinematic shots (`3.3s–4.2s` each)** with 2–4 washes/frame (fast & airy) and restrained narrative character/prop imagery:
      1. `0.0–3.5s`: Ink drop bloom + cursive "知我" title
      2. `3.5–6.8s`: Close-up cold sword hilt tied with broken gold string & dried begonia (bookend motif)
      3. `6.8–10.2s`: Close-up wide silk sleeve & hand plucking taut bronze guqin strings over rising slate tide
      4. `10.2–13.8s`: 10.2s orchestral bloom — sweeping watercolor mountains, golden harmonic ribbon & embers
      5. `13.8–17.5s`: Mid-wide solitary white-and-ink swordsman on mist-wrapped cliff gazing over canyon
      6. `17.5–21.0s`: Sky tilt-up — parting slate clouds, full moon & distant night birds (`夜雀` foreshadowing)
      7. `21.0–25.0s`: Wide autumn river pan — lone ink skiff with bamboo-hat traveler & single warm bow lantern
      8. `25.0–29.2s`: Bow mid close-up push-in — swordsman playing guqin with cold sword resting beside him
      9. `29.2–33.0s`: Moonlit river ripples expanding into soft paper dissolve → `[00:33]` Ch02 vocal entry
  - **Locked Production Pipeline — Hybrid A+B (「A 精绘静美 × B 代码写意动作」)**:
    - **Route A (Single Polished Sprite + Camera/FX)**: Used for narrative, close-up, and character-presence shots (cliff gazing, seated guqin, lantern walk, wine toast, lonely grave, farewell). Keep **1 crisp sprite per shot** (NO 2-frame PNG cross-fade ghosting!), driven by cinematic camera push/pan, subtle breathing, live code-drawn fluttering celadon/cinnabar ribbons, swaying foreground reeds/lanterns, and layered `p5.brush` washes.
    - **Route B (100% Live 24fps Code Silhouettes, Ink Ghosts & Conceptual FX)**: Used for high-energy action, sweeping choreography, and climactic bursts (Ch02 star-river skiff & startled night-bird flock, Ch05 sword dance & starlight river, Ch08 snapping 7 strings & ink-wave climax, Ch09 translucent ink farewell mist, Ch10 sweeping sword parting mountains & stars).
  - **Locked Character Visual Anchors (USER-APPROVED — 青衣剑客 v5 + 蓑衣剑客 v3)**:
    - **Visual Feel**: Ethereal soft-focus Song-dynasty ink-wash & cool-toned watercolor (`宋画写意水墨 + 适度朦胧柔焦`), crisp cool moon-white Xuan paper (`#f2f5f6` / `#f1f5f7`), **STRICTLY NO warm yellowish-beige (`米色/米黄`) cast**, NO flat solid black terrain slabs, NO hard comic outlines, NO glossy anime/古偶 sheen.
    - **青衣 / 佩剑琴侠（v5 定妆锚点）**: Airy, luminous cool moon-white wide-sleeve outer robe (`#f5f8f9` — keep sleeves/hem light & airy, do NOT darken!) over deep ink-indigo inner layer & boots (`#283542`); refined **luminous Song celadon-jade / bamboo-green (`#5c9a8e`)** accents on cross-collar trim, hair ribbons, jade hairpin, and subtle cold-iron sword guard/scabbard inlay; clean **Chinese mineral cinnabar-red (`#c84b3a`)** accents on thin waist sash ribbons & dried begonia; soft **antique gold (`#d4ae62`)** brocade girdle & guqin strings.
    - **蓑衣剑客（v3 定妆锚点）**: Retain darker, weathered, moody Jianghu costume & silhouette (dark ink-brown dry-brush straw raincoat + deep charcoal-slate martial tunic + dark cloth bindings + dark muted-terracotta wine gourd + warm amber lantern contrast); **STRICT RULE: bamboo hat brim hides his eyes in ALL shots (never reveals full face!)**, with calm, authentic, understated expressions (composed neutral, subtle closed-lip gentle smile, quiet wine-sipping profile, translucent ink farewell turn-back — ZERO villain smirk, ZERO fake wide open-mouth laugh).
  - **Completed & Cut-Out Transparent Sprites (`projects/zhiwo/assets/chars/`, registered in `config.js`)**:
    - `ch01_sword_hilt_begonia.png` (`930×639`) — Shot 2 & Ch10 bookend cold-iron sword hilt with broken gold string & dried begonia
    - `ch01_hand_pluck_01.png` (`972×715`) & `ch01_hand_pluck_02.png` (`1046×610`) — Shot 3 wide-sleeve plucking hand (use `01` anchored off top-right edge so no severed sleeve floats!)
    - `ch01_qin_cliff_01.png` (`420×710`) & `ch01_qin_cliff_02.png` (`522×722`) — Shot 5 rear 3/4 standing cliff hero
    - `ch01_qin_play_01.png` (`858×719`) & `ch01_qin_play_02.png` (`858×719`) — Shot 8 & Ch02 Shot 4 seated guqin hero (reusable in Ch03, Ch07)
    - `ch02_raincoat_lantern.png` (`493×698`) — Ch02 Shot 6 striding bamboo-hat straw-raincoat hero with warm lantern (reusable in Ch06)
  - **Key Visual Polish & Craft Lessons Locked This Session**:
    - **Zero Flat Black Slabs**: Always build cliffs, shorelines, and boat decks with 2-layer `p5.brush` slate-ink washes + `brush.spline` contour/texture strokes (`披麻皴`) + valley/water mist, never flat `p.fill(PAL.ink)`.
    - **Off-Frame Close-Up Anchoring**: Close-up limbs/sleeves (`ch01_hand_pluck_01`) must extend off the canvas edge (`x: width * 0.85, height: height * 0.96`) so no cut-off arm edge floats in mid-air.
    - **Grounded Seated Figures**: Seat sprites deep onto raised deck/terrace surfaces with a dark contact shadow underneath AND a foreground gunwale/reeds silhouette overlapping the bottom hem for 3-layer parallax.
    - **Tight Pacing (`2.2s–3.5s`/beat) & Rich Density**: Split any 4–5.5s sequence into 2 distinct beats/cuts (e.g., Ch01 Shot 8 two-beat push-in; Ch02 Shot 3A/3B & 6A/6B) and layer foreground framing (reeds, begonia branches, swaying lanterns), god rays, drifting petals, and live 7-string physics.
    - **All 7 Guqin Strings Visible Immediately**: In guqin close-ups, show all 7 gauge-graduated strings + lacquer board + 7 hui-dots from frame 1.
- **Next Immediate Action** (Ready for **Antigravity / New Session** Handoff):
  1. **Verify & Commit Clean Milestone**: Inspect `Ch01 + Ch02` (`0s–56s`) live in `npm run dev` (or headless `render_preview` in Antigravity), then commit the completed `Ch01` + `Ch02` upgrade, 8 cut-out sprites, `STORYBOARD.md`, `ASSET_PROMPTS.md`, `shared.js`, `config.js`, and `HANDOFF.md`.
  2. **Save Reference Sheets (Optional for New Gemini Chats)**: If generating more sprites in a new Gemini chat, save the locked **青衣剑客 v5** and **蓑衣剑客 v3** character sheets into `projects/zhiwo/assets/ref/` so future image generations stay 100% on-model.
  3. **Build `Ch03` (知音 · 琴剑初鸣, `56.0s–78.0s`) & `Ch04` (叹世 · 明月温酒, `78.0s–101.0s`)**:
     - Keep every shot `2.2–3.5s`, follow **「A 精绘静美 × B 代码写意动作」** (Ch03 sword-response & mountain-river ink waves largely Route B live 24fps ink choreography + reusable `ch01QinPlay1`; Ch04 needs only 1 crisp close-up sprite for clinking rustic wine cups under moonlight + Ch04 fate-flash cut).

---

## 2. Chapter Progress
| Chapter | File | Time Range | Musical Energy | Status | Key Preview `t` | Story Beat |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| ch01 | `ch/ch01.js` | `0.0s - 33.0s` | 0-10s 极静 → 10.2s 宏大前奏 | `verified` | `3.2`, `5.2`, `8.6`, `14.5`, `15.6`, `23.0`, `27.0` | **序幕 · 星河孤舟**：已定版为全片标杆！9 个 3.3–4.2s 镜头，极简 `p5.brush` 水彩 + 剑柄断弦海棠/素手拨弦/崖畔孤侠/孤舟抚琴克制叙事；实时预览已优化至 960×540 @ 24fps 流畅播放。 |
| ch02 | `ch/ch02.js` | `33.0s - 56.0s` | 轻柔叙事主歌 A1 | `verified` | `35.0`, `42.0`, `47.5`, `53.0` | **初遇 · 夜江长歌**：已按「A 精绘静美 × B 代码写意动作」完成 6 镜实装！含江皱秋波、星河孤舟俯拍、9 只水墨夜雀惊飞、削桐抚琴看山色、远雾暖灯长歌，以及 `ch02_raincoat_lantern.png` 蓑衣剑客提灯踏月入画。 |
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
1. **Live Dev Preview Optimization (FIXED in `engine/studio-core.js` & `engine/studio.html`)**:
   - Dev mode defaults to `960×540` with auto stage-fit CSS + HUD resolution (`640×360` / `960×540` / `1280×720` / `1920×1080`) & FPS (`24` / `16` / `12`) selectors + coalesced scrubber + live `ms/frame` readout.
   - Offline export (`npm run render`) stays strictly untouched at full `1920×1080 @ 24fps` (requires `brew install ffmpeg` once for final MP4 encoding).
   - Keep `brush.fill` + `brush.bleed` to **2–4 large washes per frame** (use fast `p.background` for Xuan paper base instead of a 94% screen `brush.rect`) so live preview stays silky smooth!
2. **`p5.brush` Critical Gotchas**:
   - Always keep `brush.rect` / `brush.circle` strictly inside `[0..width, 0..height]` — shapes touching or exceeding canvas bounds may be silently skipped by `p5.brush`!
   - Do NOT wrap `p5.brush` calls inside WebGL `p.scale()` — compute camera zoom in screen-space coordinates so `p5` and `p5.brush` stay 100% aligned.
   - Pass 64 segments to large WebGL ellipses (`p.ellipse(x, y, d, d, 64)`) to avoid faceted 25-gon rings.
   - Keep `brush.fill` + `brush.bleed` to 3–6 large washes per frame; draw small particles/sparks/petals with lightweight `p5` shapes.
3. **Existing Reusable Assets & Tools**:
   - `engine/cutout.mjs`: Edge-aware transparent PNG extractor (`node engine/cutout.mjs <in> <out> 244`).
   - `projects/zhiwo/assets/fonts/`: `MaShanZheng-Regular.ttf`, `ZhiMangXing-Regular.ttf` (auto-preloaded by `engine/studio-core.js`).
   - `projects/zhiwo/assets/chars/qin_stand.png`: Sample transparent hero cutout (note: user felt its green sword & bright red ribbon were too "gu-ou"; future character assets in `ASSET_PROMPTS.md` should use restrained monochrome/ink/silver-white/antique-gold tones).
