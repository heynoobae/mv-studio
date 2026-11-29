# Project Handoff & Live State — 《那一别你眉轻抚》 (`projects/nayibie/`)

> **Purpose**: Single source of truth for seamless resume across new chats, context resets, or switching between Antigravity, Gemini Desktop, and GPT.
> **Rule**: Always read this file first when resuming, and update it before every commit / session handoff.
> **Workspace Isolation Rule**: NEVER read, search, or reference any other song folders (`知我/`, `三国恋/`, `我的美丽/`, `HeyKong/`, etc.). Only access shared docs, `engine/`, `projects/_template/`, `那一别你眉轻抚/`, and `projects/nayibie/`.

## 1. Current Status (Clean Session Handoff Checkpoint · 2026-11-29 20:15)
- **Active Branch**: `main`
- **全片核心进度总览**：
  - ✅ **古风与收尾线大丰收（质感与实拍全面锁定，零返工）**：已实拍入库 **17 张**古风/尾奏原画——`ch06` 眉轻抚 3 帧微动全齐（`6/6`，`a21` 远帆已核验）、`ch07` 女主浅笑两帧与古境奋笔首帧（`3/6`）、`ch08` 满月星夜 + `a26`/`a26b`/`a26c` 180° 正反打三连镜与拆词排版封神（`5/5`，含 `a25` 金蝶）、`ch09` `a24b` 伸手触红纱 + `a29` 重山（`2/6`）、`ch10` 千百度（`1/1 verified`）、`ch11` `a30` v2.1 淡杏斜光无损版 + 终幕落印（`2/4`）。
  - 🔄 **现代线（`ch01`–`ch05`）正处于「大师色盘三选一」最终定调关口**：
    - 排雷实录：旧版 50% 单调灰蓝（`v5.1`）+ 白花圈方卡被抓出“像葬礼”（`83_`）、方形双戒卡“不像请柬”（`85_`）、三色白昼版带出阳光森林“太像度假”（`86_`）、纯冷深蓝配斑驳暗红信封“像纸嫁衣冥婚鬼片”（`87_`、`88_`）；
    - **已落盘 2 张大师色盘试稿（`1664×936` 无损 PNG，均改用「双层半抽香槟花枝婚礼请柬」+ A+C 藏颜背影 + 粗纹冷压纸哑光水彩）**：
      - **试稿 A（梵高《罗纳河上的星夜》× 阿部智幸 · 钴蓝雨夜 + 融化暖金光斑）**：[a03_modern_hero_writing_amber_rain.png](assets/a03_modern_hero_writing_amber_rain.png)
      - **试稿 B（莫奈 × 新海诚《秒速 5 厘米》· 魔幻暮紫蓝靛 + 蜜桃霞粉）**：[a03_modern_hero_writing_magic_hour.png](assets/a03_modern_hero_writing_magic_hour.png)
      - **试稿 C（惠斯勒《蓝与金夜曲》）**：如用户在新会话发来则三张并排盲选。
- **Approved Master Plan**: **v3.2 — 2 分钟真动画级高密微动版（`0.00s → 119.98s` · 11 章 `S01`–`S11`）**：实测 GPT 额度充裕，**从原 50 张升级至约 65–70 张**（不盲目碎切，把核心 `★` 同机位微动序列扩充至 **4–5 帧**，含墨滴入梦 5 帧、写诗 4 帧、请柬 4 帧、古境挥毫 4 帧、红衣化瓣 4 帧、晨光梦醒 4 帧）。
- **Audio Truth Source**: `那一别你眉轻抚/music_analysis.json`（GPT 实测：`BPM = 80.00`，1 拍 `0.75s`，1 小节 `3.00s`，强拍 `0.37 + 3.00 × n`，已勘误 `魂牵梦绕` / `算是奖励` / 末遍 `千百度`）
- **Multi-Model Verdict (Locked)**:
  - **GPT**：✅ A 级主力（古风全景/中景/重山/静物道具 4–5 帧微动序列 + 现代场景；实测额度极充裕）
  - **Gemini 桌面端**：✅ A 级主力（古风核心人脸大特写、像素级同机位微表情连动、藏颜局部特写）
  - **Antigravity**：✅ 统筹导演 + 提示词打磨 + 引擎代码/排版/实拍验收 + 归档提交（**严格尽量不调用本机 `image-generator` 生图**）
  - **Kimi**：❌ 淘汰（C 级，不参与生图）
- **Assets on Disk**
  - [a27《红衣入雾》无字母本](assets/a27_starnight_parting_01.png)（`starnightParting`，1664 × 936，四帧同机位序列第 1 帧）。女主头部位于画宽约 31%，背向镜头朝左前方迈步，轻纱向右后方延伸至画宽约 70%，身畔十片红瓣。后续帧锁定青石、水位与山线。
  - `modernWindowRain` 使用新版《黄昏雨窗》。左窗素纱与雨痕之间透出一线蜜桃余晖，右侧留出连续的烟蓝暮紫纸面。镜内缓推 3%，动态雨限于横向 22%–40% 的玻璃区域。[黄昏版，1664 × 936](assets/a01_modern_window_rain_dusk.png) · [旧青灰版](assets/a01_modern_window_rain.png)
  - [a02 雨暮无人空书桌](assets/a02_modern_desk_empty.png)（`modernDeskEmpty`，1664 × 936）。桌前侧约 35° 斜俯，左窗蜜桃余晖落在浅胡桃木与空白米白书页上，黑金钢笔搁在右纸缘。左侧的薄长方奶茶粉请柬仍合拢，细丝带系在信封一侧，尾端垂过桌缘。中上和右上留出连续的烟蓝丁香色薄洗。
  - `assets/a03_modern_hero_writing.png` (`modernHeroWriting` · GPT Gate C v5.1 · ✅ **已锁版 · `12.6s` 实拍通过**；烟雨青灰 45%–55% 纸本水彩 + 现实藏颜，左窗雨幕已裁剪 `0%–34%`，旧版 3D 风格与 v5 亮白版已归档 `media/46`, `media/47`)
  - `modernPenCloseup` 用于第 2 章 15.37–18.37 秒。握姿修订版采用手背斜俯视点，笔杆沿虎口方向回靠。笔尖在幅宽约 46%、幅高约 73% 处向右下触纸，左手扶住纸缘。第 7 章也使用此素材；与 `a23` 合镜时需核对移动斜边越过笔尖的时点，必要时向左平移现代画面。[黄昏执笔首帧 1/4，1664 × 936](assets/a04_modern_pen_01.png)
  - 《雨夜写诗》蓝金雨光版已按独立 PNG 核图。桌上半开的香槟色信封斜露花枝象牙卡，人物以四分之三背影藏颜。正式镜头沿用上列 Gate C v5.1 原画。[独立原画，1664 × 936](assets/a03_modern_hero_writing_amber_rain.png)
  - `a07`《雨暮未启请柬》为第 2 章拆启序列第 1/4 帧，`modernInviteClosed` 已接入。约 40° 斜俯，信封中心约在画幅 (42%, 46%)，宽约 44%，丝带末端落在画高约 72.5%。奶茶粉薄信封合拢，淡金花枝、浅玫瑰香槟蜡印与淡粉香槟细丝带随左窗杏金余晖入画。右上约 28% 与底部 22% 的烟蓝暮紫木桌留给深暮靛行楷。[无字母本，1664 × 936](assets/a07_modern_invite_01_closed_twilight.png) · [旧版双戒构图](assets/a07_modern_invite_01_closed.png)
  - `assets/a07b_modern_invite_02_touch.png`（`modernInviteTouch`）。拆启第 2/4 帧，1664 × 936。食指与拇指轻触右侧带缘，蜡封闭合。95.03% 像素与母本完全一致；下一张 `a07c` 从此图续画丝带微松。
  - [a17 悬墨将坠](assets/a17_ink_01_hover.png)（`modernPenHover`，1664 × 936）。墨滴入梦五帧的首帧。从右上斜入的黑金笔尖挂着一颗浓青墨滴，滴底与米白纸之间留有空隙。续帧沿用同一纸纹、笔尖坐标和左侧暖金雨光。
  - `assets/a19_dream_red_veil.png` (`dreamRedVeil` · Gemini Batch 1 · ✅ 已入库并完成 `ch05` `56.8s` 实拍，同步修掉 `sweeping-gold` 穿脸金线)
  - `assets/a20c_brow_caress_01_approach.png` (`browCaressApproach` · Gemini Batch 1 · ✅ 已入库并接入 `ch06` 3 帧微动，`61.3s` 实拍通过)
  - `assets/closeup_brow_caress.png` (`browCaress` · Antigravity · ✅ 已实拍 `62.0s`；人物造型参照，质感标杆以 `a20`/`a24`/`a29` 为准)
  - `assets/a20d_brow_caress_03_drift.png` (`browCaressDrift` · Gemini Batch 1 · ✅ 已入库并接入 `ch06` 3 帧微动，`64.8s` 实拍通过，同步微调「我不入蛊/谁入蛊」避开玉簪)
  - `assets/a20_ancient_ferry_wide.png` (`ancientFerryWide` · GPT · ✅ **已实拍 `67.5s` · 全片质感北极星 1**)
  - `assets/a20b_ancient_ferry_mid.png` (`ancientFerryMid` · GPT · ✅ 已入库)
  - `assets/a21_ancient_sails_mist.png`（`ancientSailsMist`，1664 × 936）。高处平远俯江，七叶白帆疏落于下半幅，左上和中上留月白纸纹。第六章 69.37 秒起完整显示远帆。
  - `assets/a22_heroine_smile_01_glance.png` (`heroineSmile` · Antigravity · ✅ 已通过 Gate D1 实拍 `73.0s`)
  - `assets/a22b_heroine_smile_02_radiant.png` (`heroineSmileRadiant` · Gemini Batch 1 · ✅ 已入库并接入 `ch07` 2 帧微表情连动，`76.2s` 实拍通过)
  - `assets/a24_starnight_couple_moon.png` (`starnightCouple` · GPT · ✅ **已通过 Gate B v2 实拍 `85.0s` 锁定 · 全片质感北极星 2**)
  - `starnightButterflies` 用于第八章 86.55–89.14 秒。中央金蝶自绯红袖口盘旋升起。左侧淡金「我不入蛊」与右侧绢白「谁入蛊」在同一高度分列两侧。[金蝶入蛊原画，1664 × 936](assets/a25_starnight_butterflies.png)
  - `assets/a24b_starnight_hand_reach.png` (`starnightHandReach` · Gemini · ✅ 已入库并接入 `ch09` `95.15–98.67s`，`96.8s` 实拍通过)
  - `assets/a26_starnight_gaze_hero.png` (`starnightGazeHero` · Gemini · ✅ 已入库并接入 `ch08` 正反打 A `89.14–90.85s`，`90.0s` 右竖排避脸实拍通过)
  - `assets/a26b_starnight_gaze_heroine.png` (`starnightGazeHeroine` · Gemini · ✅ 已入库并接入 `ch08` 正反打 B `90.85–92.55s`，`91.8s` 左竖排避脸实拍通过)
  - `assets/a26c_starnight_both_close.png` (`starnightGazeBoth` · Gemini · ✅ 已入库并接入 `ch08` 双人同框 `92.55–95.15s`，`93.8s` 顶排避脸实拍通过)
  - `assets/a29_mountains_vast.png` (`mountainsVast` · GPT · ✅ **已通过 Gate D2 实拍 `105.1s` 锁定 · 全片质感北极星 3**)
  - `assets/a30_dawn_01_desk.png` (`modernDawnDesk` · GPT Gate D3 v2.1 · ✅ **已用无损 `1664×936` 淡杏斜光纸本水彩版替换入库并完成 `ch11` `113.0s` 实拍验收**；旧版写实图与冷雾初稿已归档 `media/60`, `media/61`)
  - a30 v3 独立核验稿把桌边的白花环方卡换成暖香槟粉薄信封，斜露淡粉花枝象牙内卡。与母本逐像素比对，95.11687% 的像素 RGB 完全相同。后续选版可直接对照两张原画。第十一章当前使用上列 v2.1。[v3 独立原画，1664 × 936](assets/a30_dawn_01_desk_v3.png)
- **Next Immediate Action（新会话直接从这里无缝接续！）**:
  - `a27` 第 1/4 帧已入库。下一步以该 PNG 为底，在同一画框中绘制第 2 帧的渐远步态与新增花瓣。
  - 第七章古境挥毫接下来以 [a23 首帧](assets/a23_ancient_scroll_01.png) 为底绘制第 2 帧。固定长卷、袖口、两片花瓣与机位，只推进腕势和淡青墨迹。分屏合成时将第二句行楷上移，并复核现代笔尖与移动斜边的位置。
  1. **首要动作（现代线大师色盘三选一定案）**：直接用 `read_file` 并排审阅已落盘的 **试稿 A（`assets/a03_modern_hero_writing_amber_rain.png`）**、**试稿 B（`assets/a03_modern_hero_writing_magic_hour.png`）**（以及用户若已生成的试稿 C），客观点评后请用户三选一锁死现代线唯一大师色盘 + 「双层半抽香槟花枝婚礼请柬」造型！
  2. **道具与色温全片连贯同步**：现代色盘与双层请柬一锤定音后，按胜出母本同步更新 `a01` / `a02` / `a03` / `a07`（4 帧请柬序列），并**切记对已封神的 `ch11` `a30_dawn_01_desk.png` 做 1 次局部替换**（只把桌上旧方形白卡换成同款双层请柬，保留 95% 完美的淡杏晨光与花瓣构图）。
  3. **开启 65–70 张「真动画级」双线全并发生产**（每条提示词强制标清 `【可并发】` / `【需串联：等 X 过关后】`）：
     - **古风速通收尾（可随时并发）**：第六章远帆已入库，下一张制作 `a25` 星夜金蝶（令 `ch08` `5/5` 整章完结！）+ `a23` 古境挥毫 4 帧 + `a27`/`a28`；
     - **现代线 4–5 帧高密微动**：落笔写诗 4 帧、请柬拆启 4 帧、墨滴入梦 5 帧，以及 Gemini 现代 A+C 现实藏颜 Batch 2。
  4. **跨端协同铁律**：收到用户上传的 GPT JPG 前，必须先检查 `projects/nayibie/assets/` 是否已有 GPT 直写的 `1664×936` 无损 PNG，严禁用低分 JPG 覆盖高分原图！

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
| ch01 | `ch/ch01.js` | `0.00s - 11.94s` | `3/3`（片头、a01 黄昏雨窗、a02 雨暮无人空书桌） | `verified` | `2.2`, `4.38`, `6.37`, `7.37`, `8.36`, `8.38`, `10.15`, `11.00`, `11.92` |
| ch02 | `ch/ch02.js` | `11.94s - 23.74s` | `4/7`（`a03` 写诗、`a04` 执笔初落（1/4）、`a07` 黄昏未启请柬、`a07b` 指尖触带，待 `a07c`、`a08`） | `in_progress` | `12.6`（写诗），`15.38`、`16.65`、`17.62`、`18.35`（执笔），`20.84`、`21.55`、`22.28`、`23.35`（黄昏请柬）（触带序列另验 `20.84`, `21.56`, `21.80`, `22.55`, `23.35`） |
| ch03 | `ch/ch03.js` | `23.74s - 35.58s` | `0/6` (含伞2帧 + 哭湿3帧 + 轻笑回忆) | `pending` | - |
| ch04 | `ch/ch04.js` | `35.58s - 47.93s` | `0/6` (含 1.5s 反拍蒙太奇) | `pending` | - |
| ch05 | `ch/ch05.js` | `47.93s - 59.12s` | `3/7`（深夜心跳停顿、`a17` 悬墨、`a19` 墨雾倩影已入库，待墨滴第 2–5 帧） | `in_progress` | `48.6`, `49.40`, `49.80`, `50.20`, `50.92`, `56.8` |
| ch06 | `ch/ch06.js` | `59.12s - 71.13s` | `6/6`（眉轻抚三帧、古渡全景、垂柳中景、七帆远景） | `verified` | `59.87`, `61.3`, `62.0`, `64.8`, `65.60`, `67.75`, `69.00`, `70.38`, `71.07` |
| ch07 | `ch/ch07.js` | `71.13s - 83.14s` | `3/6`（嫣然一笑 2 帧、古境奋笔第 1/4 帧） | `in_progress` | `73.0`, `76.2`, `77.70`, `78.55`, `79.90`, `81.40`, `83.05` |
| ch08 | `ch/ch08.js` | `83.14s - 95.15s` | `5/5`（满月相望、金蝶入蛊、凝眸三镜均已实拍） | `verified` | `85.0`, `86.56`, `87.35`, `88.15`, `89.12`, `90.0`, `91.8`, `93.8` |
| ch09 | `ch/ch09.js` | `95.15s - 106.73s` | `3/8`（a24b、a27 第 1/4 帧、a29 已实拍，待 a27 后三帧、a28、a29b） | `in_progress` | `96.8`, `98.75`, `100.15`, `101.60`, `105.1` |
| ch10 | `ch/ch10.js` | `106.73s - 111.48s` | `1/1` (纯水彩天青「千百度」留白空镜) | `verified` | `109.0` |
| ch11 | `ch/ch11.js` | `111.48s - 119.98s` | `2/4`（✅ a30 v2.1 淡杏斜光纸本水彩 + 终幕落印已实拍，待 a30b/a30c） | `in_progress` | `113.0`, `118.2` |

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
- **全片排版与去阴森铁律（2026-11-29 新锁）**：① `shared.js` `drawPoeticCalligraphy` 已彻底废弃旧版硬黑偏移重影（`+3,+4` 鬼片字边），改为极柔散射微光晕；② **现代段（`ch02`–`ch05`）彻底零朱砂印章**（红印章仅属于片头、古风诗境关键句与终章落款）；③ 现代段不再用普通居中白字宋体，改用与全片统一的非对称留白行楷排版；④ `diag-stair`/`split-wings` 字号务必控制在 `0.64–0.76`（对齐竖排 `0.78×` 视觉粗细，防横排显粗显大）；⑤ 如需升级文字动态感，后续可在 `shared.js` 增加逐字水墨轻浮显现并导 8 秒真 `.mp4` 实看。
- **档案位置**：`projects/nayibie/making_of/RAW_LOG.md` 与 `projects/nayibie/making_of/media/`（已永久归档至 **`88_`**，后续新归档从 **`89_`** 起编！含请柬“葬礼→手账→冥婚鬼片”全套黑历史 `82_`–`88_`）。
- **强制滚动追加规则（面向所有后续 Antigravity / Gemini 桌面端会话）**：
  1. **严禁丢失黑历史**：每当生成了坑爹图、鬼图、画风翻车图、提示词跑偏图或报错截图，**在覆盖或重绘之前必须先编号拷贝一份到 `projects/nayibie/making_of/media/`**；
  2. **无损记录不提前剪裁**：每完成一个阶段里程碑、遇到一次有趣翻车/反转、调整方案或产出高光对比帧，在更新本 `HANDOFF.md` 时，同步按 `RAW_LOG.md` 底部的标准模板追加一条完整实录（只做归类与增量记录，暂不套死分享文章结构，等成片后再做减法）。
