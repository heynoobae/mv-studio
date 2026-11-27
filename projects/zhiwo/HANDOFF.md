# Project Handoff & Live State — 《知我》 (`projects/zhiwo`)

> **Purpose**: Single source of truth for seamless resume across new chats, context resets, or switching between Antigravity and Gemini Desktop.
> **Rule**: Always call `get_project_context("zhiwo")` (or read this file + `config.js` + `STORYBOARD.md` + `VISUAL_CRAFT_GUIDE.md`) before editing, and update this file before every commit / session handoff.

---

## 1. Current Status
- **Active Branch**: `main` (recommended: create working branch `feat/zhiwo-mv` or commit clean milestones directly as preferred)
- **Last Verified Milestone**: Project skeleton created; `config.js` (10 chapters aligned to 277.37s audio waveform), `lyrics.js` (46 lines), and deterministic placeholder stubs (`ch01.js`–`ch10.js`) verified passing `check_project("zhiwo")`.
- **Next Immediate Action** (for Gemini Desktop — Session 1):
  1. Write complete shot-by-shot `projects/zhiwo/STORYBOARD.md` (with 2–4s shot beats per chapter) and project-specific `projects/zhiwo/ANIMATION_GUIDE.md` following `VISUAL_CRAFT_GUIDE.md` and Section 3 below.
  2. Upgrade `projects/zhiwo/shared.js` with the reusable **高浓度国漫水墨绘本风** visual toolkit:
     - Parameterized character rigs: `drawQinSwordsman(ctx, opts)` (佩剑琴侠) and `drawRaincoatSwordsman(ctx, opts)` (蓑衣剑客), with full expression state machine (`calm`, `surprise`, `laugh`, `tipsy`, `sparkle`, `shock`, `grief`, `serene`) + deterministic natural blink + secondary motion (sleeves, hair ribbon, straw cloak fringe).
     - Reusable props & FX: `drawBoat`, `drawGuqin`, `drawSword` (supporting `brokenStringAndBegonia` hilt wrap!), `drawMoonAndStars`, `drawSoundStrings` (7 glowing vibrating/snapping strings), `drawBegoniaBranch` / lightweight petals, `drawCinnabarSeal` (朱砂落款印章), `drawInkSwipeTransition` (剑气墨迹转场), `drawPaperWash`, `drawMountainLayer`.
  3. Implement & visually verify **Ch01 (`ch/ch01.js`)** and **Ch02 (`ch/ch02.js`)**:
     - Run `check_project("zhiwo")`.
     - Run `render_preview("zhiwo", t)` on at least 3–4 timestamps per chapter and **visually inspect every PNG** for crisp silhouette contrast, clean watercolor balance (3–8 large washes), zero clutter, and expressive framing.
     - Update this `HANDOFF.md` table (`verified` + tested timestamps + lessons learned) and commit via `git_commit`.

---

## 2. Chapter Progress
| Chapter | File | Time Range | Musical Energy | Status | Key Preview `t` | Story Beat |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| ch01 | `ch/ch01.js` | `0.0s - 33.0s` | 0-10s 极静 → 10-33s 宏大前奏 | `pending` | `4.0`, `11.5`, `22.0`, `31.0` | **序幕 · 星河孤舟**：现实线孤侠独坐残月星河孤舟（无琴，特写剑柄系着断弦与枯海棠）；10s 乐起俯冲入水中满月，剑气水墨劈开水面倒流往昔。 |
| ch02 | `ch/ch02.js` | `33.0s - 56.0s` | 轻柔叙事主歌 A1 | `pending` | `35.0`, `42.0`, `47.5`, `53.0` | **初遇 · 夜江长歌**：快切世人畏剑退避之孤寂 → 秋夜独泊卸剑削桐抚琴、夜雀惊飞 → 芦苇摇曳，斗笠蓑衣拎酒葫芦的夜归剑客提灯踏月高歌而来。 |
| ch03 | `ch/ch03.js` | `56.0s - 78.0s` | 鼓点扬起主歌 A2 | `pending` | `58.0`, `65.0`, `70.0`, `75.5` | **知音 · 琴剑初鸣**：七弦化作青绿水墨青山与奔涌江河拔地而起；蓑衣剑客以剑鞘点水应和、仰首朗笑“洋洋兮又复巍峨”，孤侠防备瓦解眉眼绽放。 |
| ch04 | `ch/ch04.js` | `78.0s - 101.0s` | 副歌 1 饱满高亢 | `pending` | `81.0`, `88.0`, `93.0`, `99.0` | **叹世 · 明月温酒**：宿命交叉剪辑——暖金月下置剑温酒、碰杯星芒（✦），与未来血色海棠风中琴弦紧绷欲断的冷光闪回交错。 |
| ch05 | `ch/ch05.js` | `101.0s - 124.0s` | **23s 高能纯器乐间奏** | `pending` | `104.0`, `110.0`, `116.0`, `122.0` | **间奏 · 剑舞星河**：全片最燃最暖黄金默片！一抚琴一舞剑 → 双剑凌波踏水、剑气引动水墨山水与星河倒灌，最后双双大笑仰卧舟中。 |
| ch06 | `ch/ch06.js` | `124.0s - 147.0s` | 温润不舍主歌 B | `pending` | `126.5`, `133.0`, `139.5`, `145.0` | **别约 · 换信海棠**：天亮霜凉薄雾，海棠树下作别；蓑衣剑客折一枝初绽海棠系于孤侠琴尾/剑穗，指月相约来年满月海棠烂漫时再抚七弦长谈。 |
| ch07 | `ch/ch07.js` | `147.0s - 182.0s` | 副歌 2 奔涌 → 170s 桥段骤冷 | `pending` | `152.0`, `164.0`, `172.0`, `179.5` | **赴约 · 孤冢残剑**：前半四季行侠护琴快剪（秋枫冬雪中护琴赴约）；170s 桥段急转直下——烂漫海棠下唯见孤冢，冢前斜插缠着旧斗笠与酒葫芦的长剑！孤侠跪冢前奏完最后一曲《高山流水》。 |
| ch08 | `ch/ch08.js` | `182.0s - 206.0s` | 副歌 3 巅峰撕裂爆发 | `pending` | `185.0`, `194.5`, `199.0`, `204.0` | **绝弦 · 碎琴断悲心**：戏剧最高潮！七弦如剑鸣一根根绷断溅起朱砂火花，孤侠高举三尺瑶琴砸碎青石，狂墨如失控剑气与漫天海棠横扫全屏！ |
| ch09 | `ch/ch09.js` | `206.0s - 229.0s` | **副歌 4 骤静弱奏清唱** | `pending` | `209.0`, `216.0`, `222.0`, `227.0` | **残梦 · 霜月告别**：伴奏抽空万籁俱寂！落花如雪无声覆盖残琴孤剑，月光下蓑衣剑客温暖虚影浮现，轻拍孤侠肩头与剑柄，微笑拱手化光消散。 |
| ch10 | `ch/ch10.js` | `229.0s - 277.4s` | **`la~` 48s 全曲最高峰史诗尾声** | `pending` | `233.0`, `245.0`, `258.0`, `273.0` | **尾声 · 执剑入星河**：孤侠拭泪起身，将断弦与海棠系上剑柄（完美闭环 Ch01！），挥剑荡开贯通天地的金色剑气；断弦与海棠汇入星河，苍茫青山江河替故人齐鸣！远景孤侠执剑独舟驶向无垠星海，定格落朱砂印「知我」。 |

---

## 3. Locked Visual & Technical Decisions (Creative Bible — Version 2)

> **NEVER contradict these locked rules across chapters.**

### Core Soul & Narrative
- **Core Theme**: **「世人皆畏我手中三尺剑，唯君读懂我怀中七弦心」**（伯牙绝弦经典叙事 + 《剑来》式水墨侠气风骨）。
- **Dual-Timeline Memory Framing**:
  - Present timeline (`Ch01` opening & `Ch10` finale): Lone swordsman on starlit river boat; no guqin anymore—only a **broken golden string + dried begonia branch tied to his sword hilt** (foreshadowed in Ch01, paid off in Ch10).
  - Memory timeline (`Ch02`–`Ch09`): Journey from lonely wandering → moonlit meeting → mountain-river guqin & sword duet → dawn begonia promise → four seasons protecting the guqin → begonia sword-grave → shattering the guqin → quiet farewell.
- **Audio Architecture Facts** (verified on `知我/国风堂,哦漏 - 知我.mp3`, `277.37s`):
  - `0–10s` ultra-quiet intro, `10–33s` sweeping orchestral bloom;
  - `101–124s` full 23s high-energy instrumental interlude (`Ch05`);
  - `206–229s` sudden stripped-back quiet vocal reprise (`Ch09`, RMS drops from `0.32` to `0.11`);
  - `229–276s` (`Ch10`) is **NOT** a quiet fadeout—`la~` + outro surges to the **highest energy peak of the entire track (`0.359` at `250s`)** and ends crisply at `276s`!

### Visual Style: 「高浓度国漫水墨绘本风」
- **Follow `VISUAL_CRAFT_GUIDE.md` strictly**:
  - **Golden Ratio**: Crisp foreground subjects with dark pine-soot ink outlines (`#1e1b18`, `2.5~4px`, `boilFps: 8`) + clean flat color fills; atmospheric backgrounds/mist/halos via `p5.brush` watercolor washes (3–8 large washes per frame, NEVER muddy).
  - **Shot Rhythm**: Visible camera/composition shift or dramatic motion beat every **2–4 seconds**. Alternate Wide Landscape ↔ Medium Duet ↔ Dramatic Close-up (eyes, fingers on strings, sword hilt, wine cup).
  - **Visual Music & Punctuation**: Glowing 7 strings turning into ink mountains/rivers/sword-waves; cinnabar seals (朱砂印章: 「知音」「巍峨」「绝弦」「知我」); impact rings, starlight sparkles (✦), speed lines, sword-slash ink wipes, circular Match Cuts (`moon ↔ lantern ↔ wine cup ↔ full moon`).
  - **Parallax & Framing**: Frequent foreground silhouettes (reeds, boat canopy beam, begonia branches, wine gourd) + 3-layer parallax on moving shots.

### Cast Design (Unified Silhouettes)
1. **佩剑琴侠 (Qin Swordsman / Boya archetype)**:
   - High ponytail with flowing ink-teal ribbon, slim martial attire + crisp pale-white/teal-trimmed flowing coat (`#f5f2ea` / `#3f7674`).
   - Slim cyan-steel sword at left waist; 3-foot charred-paulownia guqin (三尺瑶琴) carried on back or laid across knees/boat prow (present in Ch02–Ch08; shattered in Ch08; replaced by broken string + begonia tied to sword hilt in Ch01 & Ch10).
2. **蓑衣剑客 (Raincoat Swordsman / Ziqi archetype)**:
   - Broad bamboo conical hat (竹斗笠), dew-speckled woven straw cloak (`#9e8259`) with swaying fringe, warm vermilion wine gourd (`#d94b54` / `#f2b14d`) at hip, cloth-wrapped heavy ancient sword / bamboo-sheathed sword, warm glowing lantern in intro.
   - Bright, warm, open posture and grin under tilted hat brim.

### 5-Stage Emotional Palette Arc (Keys in `config.js`)
1. **Ch01–Ch02 夜江星河**: `nightSky` + `paper` + `starlight` + `amber` lantern warmth
2. **Ch03–Ch05 知音盛放**: `jadeDark` / `jadeLight` ink mountains blooming from paper + `amber` / `goldString`
3. **Ch06 黎明海棠**: `mist` dawn frost + `begonia` fresh blossom
4. **Ch07–Ch08 孤冢绝弦**: desaturated `ash` + razor-sharp `cinnabar` / `begonia` + snapping `goldString` sparks
5. **Ch09–Ch10 极静→苍茫星海**: `snow` quiet petal-snow → full-spectrum `nightSky` + `jadeLight` + `goldString` + `begonia` cosmic finale

### Technical Rules
- **Resolution / FPS**: `1920x1080` @ `24fps` (`boilFps: 8`), all coordinates relative to `ctx.width` / `ctx.height` so `1280x720` previews match `1920x1080` finals.
- **100% Pure Deterministic Functions**: Zero `Math.random()`, `Date.now()`, or cross-frame mutable variables. Use `ctx.utils.createRng(seed)`.
- **Performance**: Reserve `brush.fill` + `brush.bleed` for 3–8 large washes per frame; draw stars, rain, petals, sparks, speed lines with lightweight `p5` primitives or `brush.set('HB', ...)`.

---

## 4. MCP Verification & Checkpoint Protocol
- After every 1–2 chapters:
  1. `check_project({ project: "zhiwo" })`
  2. `render_preview({ project: "zhiwo", t })` on 3–4 key timestamps per chapter and **visually inspect the PNGs** (fix any layout, clipping, contrast, or muddiness issues immediately!)
  3. Update Section 1 & Section 2 of this `HANDOFF.md`
  4. `git_commit` clean milestone (never stage binaries / `.previews/` / `frames/` / `output/`).

## 5. Known Issues & Lessons Learned
- `p5` WEBGL canvas is pre-translated by `studio-core.js` so `(0, 0)` is top-left (`0..width`, `0..height`).
- Always reset `brush.noFill()` / `brush.noStroke()` when switching between washes and ink strokes, and wrap `p.push()` / `p.pop()` cleanly around raw `p5` drawing calls so transforms and styles never leak.
