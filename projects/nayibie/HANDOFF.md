# Project Handoff & Live State — 《那一别你眉轻抚》 (`projects/nayibie/`)

> **Purpose**: Single source of truth for seamless resume across new chats, context resets, or switching between Antigravity, Gemini Desktop, and GPT.
> **Rule**: Always read this file first when resuming, and update it before every commit / session handoff.
> **Workspace Isolation Rule**: NEVER read, search, or reference any other song folders (`知我/`, `三国恋/`, `我的美丽/`, `HeyKong/`, etc.). Only access shared docs, `engine/`, `projects/_template/`, `那一别你眉轻抚/`, and `projects/nayibie/`.

## 1. Current Status (Clean Session Handoff Checkpoint)
- **Active Branch**: `main`
- 《雨暮写诗》独立原画已核图（1664 × 936）。以 `47_` 的藏颜背影和桌面为构图，以 `a20` 的冷压水彩纸为媒介参照。左窗与桌沿承接蜜桃杏金的暮光，上方用烟蓝与丁香紫留白。奶茶粉信封露出半张带小花枝的象牙白内卡。[无字原画](assets/a03_modern_hero_writing_magic_hour.png)
- **6 道色温闸门状态**：✅ **全部 6 道闸门已通过实拍锁版**（含最新锁版的 **Gate C v5.1 · 烟雨青灰纸本水彩 + 现实藏颜**，`a03_modern_hero_writing.png` 已入库并完成 `ch02` `12.6s` 实拍，左窗雨幕裁剪限定 `0%–34%`）。
- **Approved Master Plan**: **v3.1 — 2 分钟零重复高密微动版（`0.00s → 119.98s` · 11 章 `S01`–`S11` · 暂定 44 镜 / 50 张工笔原画含 9 组同机位微动序列，可随质量弹性微调）**
- **Audio Truth Source**: `那一别你眉轻抚/music_analysis.json`（GPT 实测：`BPM = 80.00`，1 拍 `0.75s`，1 小节 `3.00s`，强拍 `0.37 + 3.00 × n`，已勘误 `魂牵梦绕` / `算是奖励` / 末遍 `千百度`）
- **Multi-Model Verdict (Phase 0 Locked)**:
  - **GPT**：✅ A 级主力（负责 32 张：宋画全景/中景/重山/静物微动序列 + 现代暮雨与晨光场景；已交付多张定妆原画，额度充裕 50+/天）
  - **Gemini 桌面端 / Antigravity**：✅ A 级主力（负责 18 张：核心人脸大特写与同机位微表情连动 + `mv-studio` MCP 逐章写代码/看图验收；已交付基准原画 `closeup_brow_caress.png` 与 `a22`）
  - **Kimi**：❌ 淘汰（C 级，不参与生图）
- **Assets on Disk (12 张已入库实拍)**:
  - `assets/a03_modern_hero_writing.png` (`modernHeroWriting` · GPT Gate C v5.1 · ✅ **已锁版 · `12.6s` 实拍通过**；烟雨青灰 45%–55% 纸本水彩 + 现实藏颜，左窗雨幕已裁剪 `0%–34%`，旧版 3D 风格与 v5 亮白版已归档 `media/46`, `media/47`)
  - [a07 雨夜请柬特写 v2](assets/a07_modern_invite_01_closed.png)（`modernInviteClosed`，1664 × 936）。象牙白请柬斜置在左下视觉点，左上雨窗冷光掠过素白花环压纹，枯玫瑰绯灰红丝带垂向左侧。右上虚写诗纸和黑金笔尖，右下压入青黛，底部约 18% 留给字幕。
  - `assets/a19_dream_red_veil.png` (`dreamRedVeil` · Gemini Batch 1 · ✅ 已入库并完成 `ch05` `56.8s` 实拍，同步修掉 `sweeping-gold` 穿脸金线)
  - `assets/a20c_brow_caress_01_approach.png` (`browCaressApproach` · Gemini Batch 1 · ✅ 已入库并接入 `ch06` 3 帧微动，`61.3s` 实拍通过)
  - `assets/closeup_brow_caress.png` (`browCaress` · Antigravity · ✅ 已实拍 `62.0s`；人物造型参照，质感标杆以 `a20`/`a24`/`a29` 为准)
  - `assets/a20d_brow_caress_03_drift.png` (`browCaressDrift` · Gemini Batch 1 · ✅ 已入库并接入 `ch06` 3 帧微动，`64.8s` 实拍通过，同步微调「我不入蛊/谁入蛊」避开玉簪)
  - `assets/a20_ancient_ferry_wide.png` (`ancientFerryWide` · GPT · ✅ **已实拍 `67.5s` · 全片质感北极星 1**)
  - `assets/a20b_ancient_ferry_mid.png` (`ancientFerryMid` · GPT · ✅ 已入库)
  - `assets/a22_heroine_smile_01_glance.png` (`heroineSmile` · Antigravity · ✅ 已通过 Gate D1 实拍 `73.0s`)
  - `assets/a22b_heroine_smile_02_radiant.png` (`heroineSmileRadiant` · Gemini Batch 1 · ✅ 已入库并接入 `ch07` 2 帧微表情连动，`76.2s` 实拍通过)
  - `assets/a24_starnight_couple_moon.png` (`starnightCouple` · GPT · ✅ **已通过 Gate B v2 实拍 `85.0s` 锁定 · 全片质感北极星 2**)
  - `assets/a29_mountains_vast.png` (`mountainsVast` · GPT · ✅ **已通过 Gate D2 实拍 `105.1s` 锁定 · 全片质感北极星 3**)
  - `assets/a30_dawn_01_desk.png` (`modernDawnDesk` · GPT Gate D3 v2.1 · ✅ **已用无损 `1664×936` 淡杏斜光纸本水彩版替换入库并完成 `ch11` `113.0s` 实拍验收**；旧版写实图与冷雾初稿已归档 `media/60`, `media/61`)
- **Next Immediate Action（新会话直接从这里无缝接续！）**:
  1. **待用户确认本轮实拍后提交里程碑 commit**（Gemini Batch 1 四连发 `a22b`/`a20c`/`a20d`/`a19` + `ch05`/`ch06`/`ch07` 微动叠化与排版修复 + Gate D3 v2.1 `a30` 淡杏晨光纸本水彩升级 `113.0s` 实拍）；
  2. **双线全并发推进下一波原画**：
     - **GPT 线（3 张 `【可并发】`）**：现代线 Batch 1 首轮（`a01` 烟雨落地窗 / `a02` 极简空桌角 / `a07` 请柬帧 1/3）；
     - **Gemini 桌面端线（4 张 `【可并发】`）**：绀青星夜高潮凝眸批（`a26` 男主凝望 / `a26b` 女主回眸 / `a26c` 同框近景 / `a24b` 伸手触红纱，均基于已锁 `a24`）。
     - **请柬序列**：下一帧 `a07b` 以 `a07` v2 为底，让指尖轻触枯玫瑰丝带。锁定请柬四角、窗光雨痕和右上笔尖，`a08` 沿用同一机位微启。
  3. 每收到原画立刻转存 `projects/nayibie/assets/`、在 `config.js` 注册 key、接入对应 `chXX.js`（含 9 组 `★` 同机位微动 `drawAssetCrossfade`）并运行 `npm run render -- --project nayibie --preview-t <sec>` 实拍把关；严格遵守**一镜 1~2 焦点 + 85 分「1 生 + 1 微调」止损线**，每验收一批更新本文件与 `RAW_LOG.md` 并 `git commit`。

## 2. Per-Zone Look-Dev Gate Tracker
| 色温区 | 覆盖章节 | 闸门首图 | 归属 | 状态 |
| :--- | :--- | :--- | :--- | :--- |
| 区 A · 白昼宋画天青 | `ch06` | `closeup_brow_caress.png` + `a20_ancient_ferry_wide.png` | Antigravity + GPT | ✅ **已通过实拍** (`62.0s`, `67.5s`) |
| 区 B · 满月绀青星夜 | `ch08` | `a24_starnight_couple_moon.png` | GPT | ✅ **已通过实拍锁定** (`85.0s`)（全片质感北极星 2） |
| 区 C · 现代烟雨青灰纸本水彩 | `ch01`~`ch05` | `a03_modern_hero_writing.png` | GPT (Gate C v5.1) | ✅ **已通过实拍锁版** (`12.6s`)（烟雨青灰 45%–55% + 现实藏颜；左窗雨幕已裁剪 `0%–34%`，旧版归档 `media/46`, `media/47`） |
| 区 D1 · 女主暖玉大特写 | `ch07` | `a22_heroine_smile_01_glance.png` | Antigravity / Gemini | ✅ **已通过实拍** (`73.0s`, `76.2s`)（已锁为区 D1 母本） |
| 区 D2 · 星夜渐薄重山晨雾 | `ch09` | `a29_mountains_vast.png` | GPT | ✅ **已通过实拍锁定** (`105.1s`)（全片质感北极星 3） |
| 区 D3 · 尾奏雨停晨光释怀 | `ch11` | `a30_dawn_01_desk.png` | GPT (Gate D3 v2.1) | ✅ **已升级淡杏斜光纸本水彩并实拍通过** (`113.0s`)（保留飘瓣粒子；旧版与冷雾初稿归档 `media/60`, `media/61`） |

## 3. Chapter Progress (`0.00s → 119.98s`, 11 Formal Chapters)
| Chapter | File | Time Range | Assets Ready / Total | Status | Verified Preview `t` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ch01 | `ch/ch01.js` | `0.00s - 11.94s` | `1/3` (片头已验，待 a01/a02) | `in_progress` | `2.2` |
| ch02 | `ch/ch02.js` | `11.94s - 23.74s` | `2/7`（`a03` 写诗、`a07` v2 雨夜请柬，待 `a07b`、`a08`） | `in_progress` | `12.6`, `20.84`, `21.10`, `22.28`, `23.35` |
| ch03 | `ch/ch03.js` | `23.74s - 35.58s` | `0/6` (含伞2帧 + 哭湿3帧 + 轻笑回忆) | `pending` | - |
| ch04 | `ch/ch04.js` | `35.58s - 47.93s` | `0/6` (含 1.5s 反拍蒙太奇) | `pending` | - |
| ch05 | `ch/ch05.js` | `47.93s - 59.12s` | `1/5` (✅ a19 墨雾红纱倩影已实拍，待心跳与墨滴3帧) | `in_progress` | `56.8` |
| ch06 | `ch/ch06.js` | `59.12s - 71.13s` | `5/6` (✅ 眉轻抚3帧微动全齐 + a20 + a20b，仅差 a21 远帆) | `in_progress` | `61.3`, `62.0`, `64.8`, `67.5` |
| ch07 | `ch/ch07.js` | `71.13s - 83.14s` | `2/4` (✅ a22→a22b 嫣然2帧微动已实拍，待古境长卷2帧) | `in_progress` | `73.0`, `76.2` |
| ch08 | `ch/ch08.js` | `83.14s - 95.15s` | `1/5` (✅ Gate B v2 已实拍锁版 + 金蝶 + 凝眸3帧) | `in_progress` | `85.0` |
| ch09 | `ch/ch09.js` | `95.15s - 106.73s` | `1/6`（✅ a29 无字首图已入库并实拍） | `in_progress` | `105.1` |
| ch10 | `ch/ch10.js` | `106.73s - 111.48s` | `1/1` (纯水彩天青「千百度」留白空镜) | `verified` | `109.0` |
| ch11 | `ch/ch11.js` | `111.48s - 119.98s` | `2/4`（a30 v2 独立原画已核图，待接入；a30b、a30c 待补） | `in_progress` | `113.0`（旧版 a30）, `118.2`（终幕） |

## 4. Locked Visual & Technical Rules (Zero Context Loss)
- **全片最高质感北极星（2026-11-29 审美觉醒锁定）**：以 **`a20_ancient_ferry_wide.png` + `a24_starnight_couple_moon.png` + `a29_mountains_vast.png`** 为全片唯一媒介标杆——**粗纹宣纸/冷压水彩纸哑光矿物颗粒 + 湿画法朦胧柔边 + 35%~60% 大面积留白呼吸感 + 零数码塑胶高光/零 3D 样板间渲染**。现代线正式升级为 **「A+C 路线」**：① **现实藏颜**（`ch01`–`ch05` 只见背影/手/轮廓/静物，彻底断绝现代男主言情脸/太娘隐患，把惊艳容颜留到 `ch06` 入梦揭晓）；② **冷雾青灰近单色纸本水彩**（低饱和雾灰蓝/月白留白 + 仅请柬丝带一缕淡暖点睛，告别蓝橙恐怖/言情封面感）。
- **严禁代码画人物/五官/写实建筑**：所有人物与具体场景 100% 由风格锚定工笔水彩 PNG 承载；纯代码只画抽象水彩留白空镜（片头/千百度/尾奏落印）、24fps 斜雨/水痕/绯红花瓣/金蝶、墨滴/红绸转场、运镜与微动叠化。
- **非固定 `Xingkai SC` 行楷排版（当前为排版/留白占位字体）**：直接设置 Canvas2D `dc.font = \`${size}px "Xingkai SC", "STXingkai", "Kaiti SC", serif\``（切勿用 `p5.textFont` 传多字体栈），且用 `dc.measureText` 动态定位朱砂印章防压字；副歌 `poetic` 生效时自动隐退底部 `Songti SC` 字幕。用户实拍反馈当前 `Xingkai SC` 偏细偏软、与参考毛笔书法体气质尚有差距——由于所有原画均严格保持纯无字画面+留白，**后期既可在 `shared.js` 全局热替换更厚实潇洒的 `.ttf`/`.otf` 毛笔行书字体，也可一键关闭文字层导出 1080p 纯净无字母带交由剪映/PR/AE 后期加字**。
- **统一 2D 叠层防 WebGL 报错**：绝不在 `ch.draw` 中直接调用 `p.image`（会与 `p5.brush` 着色器冲突）；一律绘于 `shared.beginArtLayer(ctx)`（`p.__lyricOverlay`），由 `shared.drawLyrics(ctx)` 在 `studio-core.js` 执行完 `p.pop()` 后统一单次贴图。
- **按需注册 `config.assets`**：只在 `config.js` 里登记磁盘上已存在的 PNG，避免 `p.loadImage` 404 阻塞；未就位原画由 `drawPendingAssetCard` 优雅兜底。
- **影视连贯性与 6 维导演镜头锁（见 `ASSETS_PLAN.md` 专节）**：展开后续原画提示词时必须同步锁定——① **固定空间户型（A+C 极简纸本水彩版）**（现代书房锁定：左侧落地雨窗/晨窗配半透明素白纱帘 + 靠窗极简冷灰木桌一角，桌缘与背景随干笔水痕溶入纸白，**严禁再画 iMac、长臂灯、烟灰缸、烟盒、耳机、手机或满屏杂乱家具**；古风江畔锁定：左江水远帆 + 右石岸垂柳）；② **面向与 180° 对视轴线 + 视线留白**（现代藏颜背影居右朝左 ←；古风正反打 `a26`→ / ←`a26b`、分屏相向、穿插背影/手部特写/俯拍防全片同向）；③ **固定现代极简道具与古风妆造**（现代线锁定：**利落短碎发背影 + 低饱和浅雾灰棉麻衬衫 + 摊开米白手工纸笔记本 + 细长黑金钢笔 + 素雅象牙白压纹方形西式婚礼请柬配一缕低饱和淡绯灰/浅香槟丝带**，**`ch01`–`ch05` 全程现实藏颜、严禁画男主清晰五官**）；④ **4 大跨时空匹配桥**；⑤ **景别波浪交替 + `★` 微动序列同机位锁死**；⑥ **导演级具体镜头指令铁律**。
- **效率防踩坑铁律（4 条血泪止损线，见 `ASSETS_PLAN.md`）**：① **一镜 1~2 视觉焦点**（大留白减法构图，禁止堆砌工业品与家具）；② **中景/全景不死磕清晰小字**（写意淡墨笔痕即可，仅满屏特写按需控字形）；③ **85 分「1 生 + 1 微调」止损线**（正常观看尺寸无硬伤即过关）；④ **A+C 现实藏颜与哑光纸纹锁词**（全片锚定 `a20`/`a24`/`a29` 粗纹水彩纸哑光颗粒 + 湿画朦胧柔边 + 大留白，严禁 3D 渲染光泽/数码塑胶高光/现代男主清晰五官）。
- **后续统一精修备忘（不阻塞原画，等 6 道闸门收口后统一处理）**：① 现代底部 `Songti SC` 字幕与古风 `Xingkai SC` 风格割裂，后续统一换装同源手写/行书字体或导出无字 1080p 母带；② 深蓝星夜底色上的 `lyrics.js` 第 220 行「谁入蛊」(`vermilionBright`) 改为高亮绢白 (`silkWhite`) + 仅留朱砂印点睛；③ Antigravity 本机 `image-generator` 429 配额于 `2026-11-29 ~18:55` 后重置（`ch02.js` 雨窗裁剪已完成 `0%–34%`）。

## 5. 幕后分享全量素材仓维护协议（Making-of Living Archive）
- **档案位置**：`projects/nayibie/making_of/RAW_LOG.md` + `projects/nayibie/making_of/media/`。请柬原母本和雨窗斜光习作分别存于 `82_a07_v1_flat_light.png`、`83_a07_v2_rainlight_study.png`。
- **强制滚动追加规则（面向所有后续 Antigravity / Gemini 桌面端会话）**：
  1. **严禁丢失黑历史**：每当生成了坑爹图、鬼图、画风翻车图、提示词跑偏图或报错截图，**在覆盖或重绘之前必须先编号拷贝一份到 `projects/nayibie/making_of/media/`**；
  2. **无损记录不提前剪裁**：每完成一个阶段里程碑、遇到一次有趣翻车/反转、调整方案或产出高光对比帧，在更新本 `HANDOFF.md` 时，同步按 `RAW_LOG.md` 底部的标准模板追加一条完整实录（只做归类与增量记录，暂不套死分享文章结构，等成片后再做减法）。
