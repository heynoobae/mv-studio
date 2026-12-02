# Project Handoff & Live State — 《那一别你眉轻抚》 (`projects/nayibie/`)

> **Purpose**: Single source of truth for seamless resume across new chats, context resets, or switching between Antigravity, Gemini Desktop, and GPT.
> **Rule**: Always read this file first when resuming, and update it before every commit / session handoff.
> **Workspace Isolation Rule**: NEVER read, search, or reference any other song folders (`知我/`, `三国恋/`, `我的美丽/`, `HeyKong/`, etc.). Only access shared docs, `engine/`, `projects/_template/`, `那一别你眉轻抚/`, and `projects/nayibie/`.

## 2026-12-02 · 空渡孤影原画

[g03《空渡孤影独望烟江》](assets/g03_empty_ferry_lone_figure.png) 已解码核验为 1664×936 无损 PNG。画面沿用 a20 的右岸斜柳和远山，天青男主独自负手望江，湿石上四片残瓣，远处一叶孤舟，左侧至中上方连续留白。按分镜表，后续制作 ch04 的 35.58–38.92s 镜头时使用此图作为 Flow 首帧。

## 2026-12-02 · 古桥回眸原画

[g01《烟雨古桥闻声回眸》](assets/g01_ancient_rain_bridge_meet.png) 已落盘，已解码核验 1664×936 无损 PNG，并目视核对两人远近、闻声侧影与右上题字留白。参照 a20 的衣饰和日间色盘、a29 的粗纹纸感。下次制作 ch03 时，可按路线 3 分镜在 24.37s 重鼓处接入此图，届时核验章节预览。

## 当前交接 · 路线 3 Phase B 艺术终审封神通过（2026-12-02 · Windows）

- **第二轮字体试妆待总导演选定。** [96.80 秒竖排](.previews/font_test/ch09_96.80_vertical_fonts_round2.png) 与 [105.30 秒横排](.previews/font_test/ch09_105.30_horizontal_fonts_round2.png) 均为 1280 × 720，四格依次为志莽行书、鸿雷行书简体、演示秋鸿楷和江西拙楷。浏览器报告每款均使用该字库绘制全部 7 个竖排字和 6 个横排字。复现命令为 `node projects/nayibie/.previews/font_test/render_font_test.mjs --round2`。
  - 鸿雷行书简体 2.00 采用作者的免费商用声明；江西拙楷文件内部版本为 1.000，采用作者的免费商用声明，原作者限制公开提供字库下载。两款均在本机 fonts 目录。演示秋鸿楷随附 [SIL OFL 1.1](fonts/Slideqiuhong-OFL.txt)。[鸿雷行书作者发布页](https://mp.weixin.qq.com/s/3X9j26oaVfwaZ9GcROMPWw) · [演示字体授权发布仓](https://github.com/maoken-fonts/slidefont) · [江西拙楷作者发布页](https://mp.weixin.qq.com/s/H_jrZJIHwNCSyUncVpyXUQ)
- **字体与歌词审定材料已就绪。** [竖排试妆](.previews/font_test/ch09_96.80_vertical_fonts.png) 与 [横排试妆](.previews/font_test/ch09_105.30_horizontal_fonts.png) 每格 1280 × 720，Bakudai 的「轻、为」回退到本机 KaiTi。[分段起音审定表](scratch_lyric_timing_audit.md) 收录 35 条目标歌词、73 个候选落点。下一步由总导演选字并复听分段，重点核对 ch08「回首」声头早于当前显示窗约 1.16 秒。

- **✅ 路线 3 正式锁死 & `ch09` 11.58 秒样板间艺术终审满分通过！**：
  - 第九章 [带原曲样片](output/pilot_ch09_route3_720p.mp4)（`95.15–106.73s` · `1280×720 @ 24fps` · `278` 帧 · H.264 + AAC 原曲）及 5 张关键核验帧已由 Antigravity 逐帧艺术终审通过并归档至 **`156_`–`160_`**！
  - **两段 Google Flow（Veo 3.1）试水片 100% 保住冷压粗纹水彩纸颗粒、零塑胶、零闪烁**：`clips/ch09_s1_a24b.mp4`（单首帧 97 分）与 `clips/ch09_s2_a27_to_a27c.mp4`（首尾帧红衣化瓣 100 分电影级神作，均在 `.gitignore` 不入 Git）；
  - **四大核心技术已全线验证跑通**：① 通用混剪脚本 [render_route3.mjs](scripts/render_route3.mjs)（零改动 `engine/`，`node projects/nayibie/scripts/render_route3.mjs` 一键复现，单帧耗时从 `6086ms` 降至 `134ms` 提速 **45×**）；② `98.52s` 丝带溶雾化红衣 & `101.5s` 飞瓣掠屏转场无缝消灭硬切；③ 动极归静 `a28` 一叶障目与 Flow 无缝融合；④ `105.30s` `a29→a29b` 破晓天亮时「为你/山重水复」行楷同步由月白渐化宋瓷深墨青零穿帮！
- **✅ 四端协同分工铁律（Windows 工作区 · 已实战跑通）**：
  - **Antigravity（总导演 / 美学规格 / 提示词 / 视觉终审）**：仅占约 15–20% 消耗，唯一掌握审美拍板权与交接护栏；
  - **Codex（工程主程 / `ffmpeg` 制片，额度充沛）**：负责所有确定性代码改动、`config.js`/归档、`shared.js`/`chXX.js` 重构与 `render_route3.mjs` 压片；**铁律：零审美自决（所有颜色/坐标/时长/转场参数由 Antigravity 写死），不与 Antigravity 并发改同一文件，每份任务单必附工作区隔离铁律**；
  - **Gemini 桌面端（纯视觉精修与手部特写主力，额度充沛，暂无需配 MCP）**：绝不改代码，仅落盘无损 PNG；优先重修旧塑胶感图（`brow_caress` 组、`a22` 组）对齐北极星粗纹冷压纸纹；
  - **GPT（无手大景/静物补位，额度充沛）**：仅落盘无损 PNG，5 张新图（`a14`/`a16`/`a18b`/`a27c`/`a29b`）已全过关入库并归档 `151_`–`155_`（当前有效原画 **42 张**）；
  - **Google Flow（Google AI Pro 会员 · Veo 3.1）**：`https://flow.google`，月度 1,000 积分 + 每日免费积分，支持 `Frames to Video` 首帧与首尾帧（当前生图不设硬数量上限，唯电影级大片质感论）。
- **🔥 新会话放量前已拍板的两大结构升维（见 [ROUTE3_PLAN.md](ROUTE3_PLAN.md)）**：
  1. **黄金前 3 秒古风倒叙冷开场（Cold Open · 零额外视频积分）**：`0.37–4.37s` 复用后续最封神的古风 Flow 真动态惊鸿一瞥 + 片名「那一别你眉轻抚」+ 轻抚印 → 一瓣落回现代黄昏雨窗请柬，开场 3 秒直接抓牢观众；
  2. **古今篇幅重配为「~70% 绝美古风主角 + ~30% 现代精致画框」**：保留 `0.00s → 119.98s` 音频时间轴不变（Phase C 尾奏可选柔接原曲 `S20` 真实琴音尾响）；开篇 `0–23.7s` 立住现代雨暮与请柬，`24.37s` 重鼓一响提早切入古风前世回忆/梦境，关键现代词拍点短闪回 2–3 秒现代书桌，终幕 `111.5–120s` 晨光释怀闭环（并给现代段留 2–3 个高氛围 Flow 锚点 + 补齐 `ch02`/`ch04`/`ch05` 漏网底部白字宋体）。
- **Next Immediate Action（新会话直接从这里无缝接续！）**：
  1. **先锁定「70% 古风 + 前 3 秒冷开场」新版全片放量表**：基于 [ROUTE3_PLAN.md](ROUTE3_PLAN.md)，和用户敲定 `ch01–ch05` 古今重配后的精确镜头与需补的古风前世新关键帧清单（GPT/Gemini 额度充沛不设硬上限）；
  2. **并行启动两大前置产出**：
     - 派 **Gemini 桌面端** 将早期塑胶感旧图（`brow_caress` 组 `a20c/closeup/a20d` 与 `a22/a22b` 嫣然一笑）重修为 `a20`/`a24`/`a29` 同源粗纹冷压纸北极星版（修完再喂 Flow）；
     - 先行把当前 **100% 北极星就绪的 `ch08`（`a24` 满月 + `a25` 金蝶 + `a26c` 凝眸）与 `ch05`（`a17→a18b` 墨滴绽开 + `a19` 雾中红纱）** 输出 Flow Veo 3.1 提示词，分批产出真动态 `.mp4` 丢进 `clips/`；
  3. **由 Codex 批处理推进全片**：按 Antigravity 规格书依次升级其余章节（去机械缩放 + 物理水彩转场 + 跳过隐藏 `p5.brush` + 补齐现代行楷），注册进 `render_route3.mjs` 分段压片验收，最后一次性输出 2 分钟 1080p 24fps 带原曲大片成片！
  4. **幕后仓归档起点**：当前已归档至 **`160_`**（`151_`–`155_` 5 张 GPT 原画 + `156_`–`160_` `ch09` 样板间 5 帧实拍），**下个会话新归档严格自 `161_` 起顺编**。

## 1. 历史交接 · 2026-11-29
- **Active Branch**: `main`
- **🚨 战略决策分水岭（新会话第一件事：先拍板路线，暂缓盲目继续加静态帧！）**：
  - 本次已导通 **24fps 真动态带原曲音频样片流水线**（无 `ffmpeg` 环境下用 macOS 原生 `AVFoundation` Swift 硬件编码直出，并顺手修复了 `shared.js` 叠化中点 25% 半透明发虚闪烁 + 去掉 `ch06`/`ch08` 被满幅原画遮挡的空跑 `p5.brush` 水洗实现 **15–30× 渲染提速**），已生成两段 12 秒 720p 24fps 带声样片供随时回看：`projects/nayibie/output/preview_ch06_720p.mp4` 与 `projects/nayibie/output/preview_ch08_720p.mp4`。
  - **看完真实动态样片后，用户一针见血定位出 3 个必须趁早根治的核心问题**：
    1. **旧版质感断层（塑胶感）**：`ch06` 第 2–6 秒（`closeup_brow_caress.png` 及衍生的 `a20c`/`a20d`，以及 `ch07` 的 `a22`/`a22b`）属于早期定妆未锁粗纹冷压纸前的产物，切在 `a20` 与 `a20b` 之间明显露出光滑数码/塑胶感；
    2. **机械缩放加重电子相册感**：各镜几乎统一使用 `zoom 1.00 → 1.06`，反而凸显平面静态图轮换；
    3. **硬切无过渡 + 静态图叠化的物理天花板**：跨镜缺少水墨晕染/红绸掠屏/溶亮等过渡帧，且静态图透明度叠化（Crossfade）本质是重影淡入淡出，再加多 30 张静态微动帧也无法达到真动画丝滑连续感。
  - **待新会话拍板的 3 条重构路线（现有 37 张高质量水彩原画 100% 全部复用，零浪费）**：
    - **路线 1（全片真动画电影级）**：暂停继续画 65–70 张静态微动帧；直接以现有 30+ 张无字水彩原画作**首帧 / 首尾帧**，走外部 I2V 图生视频（即梦/可灵/海螺/Veo 等）变真 24fps 动画，再合流卡拍剪辑 + 水墨转场 + 书法字幕；
    - **路线 2（零外部预算 · 极致动态绘本 PV）**：留在本地引擎彻底重构——废除机械统一缩放、改电影呼吸运镜 + 2.5D 分层视差 + 全片水墨晕染/红绸/溶亮物理转场 + 逐字水墨浮现行楷 + 统一重修旧图 `closeup_brow_caress`/`a22` 粗纹纸感；
    - **路线 3（性价比天花板 · 推荐）**：**核心高潮 8–10 镜走 I2V 首尾帧真动态**（眉轻抚、古渡双人、嫣然一笑、墨滴入梦、满月相望、金蝶、凝眸、红衣化瓣、晨光合卷）+ **其余诗意空镜/静物走路线 2 升级版引擎**，混剪合流！
- **全片资产与工程实盘进度**：
  - ✅ **四大整章静态原画 100% 实拍完结**：`ch01`（3/3 黄昏版）、`ch06`（6/6 含 `a21` 千帆）、`ch08`（5/5 含 `a25` 金蝶宽留白版）、`ch10`（1/1 千百度）！
  - ✅ **第三波 6/9 过关入库并实拍验收**：已实拍入库 **37 张**有效原画（新增 Gemini `a09b`/`a10b`/`a28` 与 GPT `a18`/`a23b`/`a27b`，幕后仓归档至 **`150_`**，新归档从 **`151_`** 起编）；`ch03` 补齐 `a09b`/`a10b` 同机位微动并修掉 `28.2s` 底部白字撞纸 Bug；`ch05` `a17→a18` 升级丝滑叠化与左上钴蓝行楷；`ch09` `a28` 一叶障目极简实拍一次封神！
  - ✅ **多模型铁律升级（用户拍板锁定）**：
    1. **手部特写全部转交 Gemini 桌面端**：GPT 在手部近景（`a04`、`a07b`、`a30c`）上持续出现握姿/僵硬胶手套/丢暖光问题，而 Gemini 的水彩男手（`a10`/`a10b`/`a15`/`a06`）极其自然有骨相；此后所有**手部主体特写**全归 Gemini，GPT 专攻**无手静物、墨滴漫延、化瓣消散、重山破晓、现代空镜**；
    2. **单一代码合入端（方案 B）**：Antigravity 单点统管所有代码（`config.js`/`shared.js`/`lyrics.js`/`chXX.js`）、实拍验收、样片导出与归档；GPT 与 Gemini 专注纯出原画，防并发写文件冲突。
  - ✅ **现代线（`ch01`–`ch05`）正式升维锁死「B → A 黄昏入夜 · 24 小时时间流逝」天花板双母本，并完成三镜闭环实拍验收！**：
    - **全片 24 小时情绪与色温闭环**：**`ch01–ch02` 黄昏雨暮（试稿 B：莫奈 × 新海诚烟蓝暮紫 + 蜜桃余晖）→ `ch03` 暖雾回忆闪回 → `32.62s` 同机位切入深夜（试稿 A：梵高 × 阿部智幸钴蓝雨夜 + 融化暖金街灯）→ `ch04–ch05` 深夜孤坐与墨滴入梦 → `ch06–ch07` 古风白昼天青 → `ch08–ch09` 满月绀青星夜 → `ch11` 次日清晨淡杏斜光（`a30`）**！
    - **引擎同步升级与 3 帧封神实拍**：
      - `ch01` `2.2s`：纯水彩黄昏雨暮片头（`drawModernTwilightBase` + 深暮靛行楷 + 朱砂印，归档 `93_`）；
      - `ch02` `12.6s`：`assets/a03_modern_hero_writing.png`（试稿 B 无损 `1664×936`）+ 深暮靛/枯玫瑰行楷「我把回忆 / 写成诗」零印章实拍（归档 `94_`）；
      - `ch03` `33.8s`：`assets/a03_modern_hero_writing_amber_rain.png`（`modernHeroWritingNight`，试稿 A 无损 `1664×936`）同机位黄昏→深夜匹配剪辑 + 象牙白/淡金行楷「直到现在还是 / 刻骨铭心」实拍（归档 `95_`）！
    - **现代线双母本锚定分工**：`ch01–ch02`（`a01`/`a02`/`a04–05`/`a06`/`a07–08`）全部锚定 **试稿 B（黄昏雨暮）**；`ch03` 尾–`ch05`（`a10`/`a13`/`a13b`/`a14–16`/`a17–18b`）全部锚定 **试稿 A（深夜蓝金）**；婚礼请柬全片统一为**「淡奶茶粉/暖香槟长方薄信封 + 半抽暖象牙白淡粉花枝内卡 + 淡粉香槟细丝带」**。
- **Approved Master Plan**: **v3.2 — 2 分钟真动画级高密微动版（`0.00s → 119.98s` · 11 章 `S01`–`S11`）**：实测 GPT 额度充裕，**从原 50 张升级至约 65–70 张**（不盲目碎切，把核心 `★` 同机位微动序列扩充至 **4–5 帧**，含墨滴入梦 5 帧、写诗 4 帧、请柬 4 帧、古境挥毫 4 帧、红衣化瓣 4 帧、晨光梦醒 4 帧）。
- **Audio Truth Source**: `那一别你眉轻抚/music_analysis.json`（GPT 实测：`BPM = 80.00`，1 拍 `0.75s`，1 小节 `3.00s`，强拍 `0.37 + 3.00 × n`，已勘误 `魂牵梦绕` / `算是奖励` / 末遍 `千百度`）
- **Multi-Model Verdict (Locked)**:
  - **GPT**：✅ A 级主力（古风全景/中景/重山/静物道具 4–5 帧微动序列 + 现代场景；实测额度极充裕）
  - **Gemini 桌面端**：✅ A 级主力（古风核心人脸大特写、像素级同机位微表情连动、藏颜局部特写）
  - **Antigravity**：✅ 统筹导演 + 提示词打磨 + 引擎代码/排版/实拍验收 + 归档提交（**严格尽量不调用本机 `image-generator` 生图**）
  - **Kimi**：❌ 淘汰（C 级，不参与生图）
- **Assets on Disk**
  - [a23b《行笔落瓣》](assets/a23b_ancient_scroll_02_petals.png)（`ancientScrollPetals`，1664 × 936）。古境挥毫四帧序列的第 2 帧以 `a23` 定位，笔锋向左约 120 像素。四片绯红花瓣低拂卷面，案边原有两片浅瓣仍在原位。与首帧逐像素比较，90.5642% 的 RGB 像素完全相同。
  - [a27《红衣入雾》无字母本](assets/a27_starnight_parting_01.png)（`starnightParting`，1664 × 936，四帧同机位序列第 1 帧）。女主头部位于画宽约 31%，背向镜头朝左前方迈步，轻纱向右后方延伸至画宽约 70%，身畔十片红瓣。后续帧锁定青石、水位与山线。
  - [a27b《渐远初化瓣》](assets/a27b_starnight_parting_02_petals.png) 为第 2/4 帧。女主身影缩小约一成，裙缘和纱尾散出约 27 片花瓣。与母本逐像素相同的比例为 89.18%，右上歌词区完全一致。第九章在 99.20–99.54 秒叠入此帧。
  - `modernWindowRain` 使用新版《黄昏雨窗》。左窗素纱与雨痕之间透出一线蜜桃余晖，右侧留出连续的烟蓝暮紫纸面。镜内缓推 3%，动态雨限于横向 22%–40% 的玻璃区域。[黄昏版，1664 × 936](assets/a01_modern_window_rain_dusk.png) · [旧青灰版](assets/a01_modern_window_rain.png)
  - [a02 雨暮无人空书桌](assets/a02_modern_desk_empty.png)（`modernDeskEmpty`，1664 × 936）。桌前侧约 35° 斜俯，左窗蜜桃余晖落在浅胡桃木与空白米白书页上，黑金钢笔搁在右纸缘。左侧的薄长方奶茶粉请柬仍合拢，细丝带系在信封一侧，尾端垂过桌缘。中上和右上留出连续的烟蓝丁香色薄洗。
  - `assets/a03_modern_hero_writing.png` (`modernHeroWriting` · 试稿 B 黄昏雨暮大师版 · `1664×936` 无损 · ✅ **已锁为 `ch01–ch02` 黄昏母本 · `12.6s` 实拍通过 `94_`**)
  - `modernPenCloseup` 使用右后侧斜俯视的黄昏执笔首帧。右腕由右下入画，黑金笔尖朝左上，触纸点约在 (61%, 59%)。整本书外轮廓约占画幅 43%，上方约 42% 保留烟蓝暮紫纸色。第 7 章合成左半幅时，以此触点重新取景并复核移动斜边（`splitX: 0.54 → 0.44`）。[正式首帧，1664 × 936](assets/a04_modern_pen_01.png)
  - `assets/a03_modern_hero_writing_amber_rain.png` (`modernHeroWritingNight` · 试稿 A 钴蓝雨夜暖金大师版 · `1664×936` 无损 · ✅ **已锁为 `ch03` 尾–`ch05` 深夜母本 · `33.8s` 同机位黄昏入夜匹配剪辑实拍通过 `95_`**)
  - `assets/a06_modern_hero_back_pause.png` & `a06_modern_hero_back_pause_night.png`（Gemini · ✅ 均已完成 3 行淡墨补墨，分别实拍 `ch02` `20.1s` 与 `ch05` `48.6s` 跨时辰镜像）
  - `a07`《雨暮未启请柬》为第 2 章拆启序列第 1/4 帧，`modernInviteClosed` 已接入并实拍 `21.8s`（`107_`）。[无字母本，1664 × 936](assets/a07_modern_invite_01_closed_twilight.png)
  - `assets/a07b_modern_invite_02_touch.png`（`modernInviteTouch`）。拆启第 2/4 帧参照 `a30b` 的暖肤、腕宽与灰袖口重绘。手从右缘约 71% 高处伸入，指腹轻搭带缘，蜡封仍闭合。1664 × 936 画幅有 92.233% 的像素与第 1 帧完全一致。初版归档于 `122_`。
  - `assets/a09_memory_umbrella_01.png`（`memoryUmbrella` · ✅ 已实拍 `24.8s` `131_`）、`assets/a10_teary_01_paper_hand.png`（`modernTearyEyes` · ✅ 切点调至 `25.58s` 实拍 `26.4s` `132_`）、`assets/a11_memory_warm_laugh.png`（`memoryWarmLaugh` · ✅ 已实拍 `31.2s` `117_`）
  - `assets/a13_modern_silhouette_window.png`（`modernLookUp` · ✅ 已实拍 `37.4s` `118_`）、`assets/a13b_modern_hand_brow_shadow.png`（`modernLookDownSad` · ✅ 已实拍 `41.2s` `119_`）、`assets/a15_modern_hand_window.png`（`modernHandWindow` · ✅ 已实拍 `43.0s` `133_`）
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
  - `assets/a24b_starnight_hand_reach.png` (`starnightHandReach` · Gemini · ✅ 已入库并接入 `ch09` `95.15–98.67s`，`96.8s` 实拍通过)
  - `starnightButterflies` 用于第八章 86.55–89.14 秒。中央金蝶自绯红袖口盘旋升起。左侧淡金「我不入蛊」与右侧绢白「谁入蛊」在同一高度分列两侧。[金蝶入蛊原画，1664 × 936](assets/a25_starnight_butterflies.png)
  - `assets/a26_starnight_gaze_hero.png` (`starnightGazeHero` · Gemini · ✅ 已入库并接入 `ch08` 正反打 A `89.14–90.85s`，`90.0s` 右竖排避脸实拍通过)
  - `assets/a26b_starnight_gaze_heroine.png` (`starnightGazeHeroine` · Gemini · ✅ 已入库并接入 `ch08` 正反打 B `90.85–92.55s`，`91.8s` 左竖排避脸实拍通过)
  - `assets/a26c_starnight_both_close.png` (`starnightGazeBoth` · Gemini · ✅ 已入库并接入 `ch08` 双人同框 `92.55–95.15s`，`93.8s` 顶排避脸实拍通过)
  - `assets/a29_mountains_vast.png` (`mountainsVast` · GPT · ✅ **已通过 Gate D2 实拍 `105.1s` 锁定 · 全片质感北极星 3**)
  - `assets/a30_dawn_01_desk.png` (`modernDawnDesk` · GPT Gate D3 v2.1 · ✅ **已用无损 `1664×936` 淡杏斜光纸本水彩版替换入库并完成 `ch11` `113.0s` 实拍验收**；旧版写实图与冷雾初稿已归档 `media/60`, `media/61`)
  - a30 v3 独立核验稿把桌边的白花环方卡换成暖香槟粉薄信封，斜露淡粉花枝象牙内卡。与母本逐像素比对，95.11687% 的像素 RGB 完全相同。后续选版可直接对照两张原画。第十一章当前使用上列 v2.1。[v3 独立原画，1664 × 936](assets/a30_dawn_01_desk_v3.png)
  - [a30c 合卷轻压请柬](assets/a30c_dawn_03_press_invite.png)（1664 × 936）。晨光序列第 3 帧沿用第 2 帧的机位。笔记本已合拢平放，右手指尖将半抽的花枝请柬轻按在封面左上角。原画已入库，时间线待接入。
- **2026-11-29 当时的待办（已由上方当前交接接续）**:
  1. **首要决策（先定大方向再动手，暂停盲目加静态续帧）**：在新会话中首先与用户拍板选择 **路线 1（全片现有原画走 I2V 真动画）**、**路线 2（零视频成本重构引擎：2.5D 视差 + 水墨转场 + 去机械缩放 + 逐字书法 + 旧图纸纹统一）** 或 **路线 3（核心 8–10 镜 I2V + 空镜升级版引擎混剪）**，并确认用户手头可用的视频生成工具（如即梦 / 可灵 / 海螺 / Veo 等）。
  2. **若保留/混用本地引擎，立即可落的 4 项高优升级**：
     - 统一替换/重修早期塑胶感旧图：`closeup_brow_caress.png`（及 `a20c`/`a20d`）、`a22_heroine_smile_01_glance.png`（及 `a22b`）对齐 `a20`/`a24`/`a29` 粗纹哑光纸感；
     - 废除各章千篇一律的 `zoom 1.0→1.06`，改用差异化运镜节奏 + 物理水彩转场（水墨晕染擦除 / 红绸掠屏 / 宣纸溶亮 / 景深柔焦溶切）；
     - 其余资产满幅章节（`ch02`–`ch05`、`ch07`、`ch09`）同步应用 `ch06`/`ch08` 的“跳过被遮挡 `p5.brush` 水洗”优化，全片渲染提速 15–30×；
     - 保留第四波备选静态提示词（若走路线 2 或需补全缺镜 `a04`/`a07b`/`a30c`/`a10c`/`a14`/`a16`/`a29b`，手部特写归 Gemini、无手大景归 GPT）。
  3. **跨端协同与归档铁律**：收到 GPT JPG 前先核查本地 `assets/` 无损 PNG；幕后仓已编至 **`150_`**，新归档从 **`151_`** 起顺编。
  4. **磁盘待验新图提醒（GPT 严格只写 PNG 未改代码）**：本地 `projects/nayibie/assets/` 已新落盘 5 张未跟踪无损 PNG（`a14_modern_empty_room.png`、`a16_modern_desk_overhead.png`、`a18b_ink_03_bloom_wide.png`、`a27c_starnight_parting_03_dissolve.png`、`a29b_mountains_dawn_mist.png`），均适合作为任意路线的关键帧/空镜资产，新会话拍板方向后一并目检验收并顺编归档。

## 2. Per-Zone Look-Dev Gate Tracker
| 色温区 | 覆盖章节 | 闸门首图 | 归属 | 状态 |
| :--- | :--- | :--- | :--- | :--- |
| 区 A · 白昼宋画天青 | `ch06` | `closeup_brow_caress.png` + `a20_ancient_ferry_wide.png` | Antigravity + GPT | ✅ **已通过实拍** (`62.0s`, `67.5s`) |
| 区 B · 满月绀青星夜 | `ch08` | `a24_starnight_couple_moon.png` | GPT | ✅ **已通过实拍锁定** (`85.0s`)（全片质感北极星 2） |
| 区 C1 · 现代黄昏雨暮（试稿 B） | `ch01`~`ch02` | `a03_modern_hero_writing.png` | GPT (大师色盘 B) | ✅ **已通过 `2.2s` / `12.6s` 实拍锁定 (`93_`, `94_`)**（烟蓝暮紫 + 蜜桃余晖 + 深暮靛/枯玫瑰行楷 + 双层半抽请柬） |
| 区 C2 · 现代深夜蓝金（试稿 A） | `ch03` 尾~`ch05` | `a03_modern_hero_writing_amber_rain.png` | GPT (大师色盘 A) | ✅ **已通过 `33.8s` 同机位入夜匹配剪辑实拍锁定 (`95_`)**（钴蓝雨夜 + 融化暖金窗光 + 象牙白/淡金行楷） |
| 区 D1 · 女主暖玉大特写 | `ch07` | `a22_heroine_smile_01_glance.png` | Antigravity / Gemini | ✅ **已通过实拍** (`73.0s`, `76.2s`)（已锁为区 D1 母本） |
| 区 D2 · 星夜渐薄重山晨雾 | `ch09` | `a29_mountains_vast.png` | GPT | ✅ **已通过实拍锁定** (`105.1s`)（全片质感北极星 3） |
| 区 D3 · 尾奏雨停晨光释怀 | `ch11` | `a30_dawn_01_desk.png` | GPT (Gate D3 v2.1) | ✅ **已升级淡杏斜光纸本水彩并实拍通过** (`113.0s`)（保留飘瓣粒子；旧版与冷雾初稿归档 `media/60`, `media/61`） |

## 3. Chapter Progress (`0.00s → 119.98s`, 11 Formal Chapters)
| Chapter | File | Time Range | Assets Ready / Total | Status | Verified Preview `t` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ch01 | `ch/ch01.js` | `0.00s - 11.94s` | `3/3`（片头、a01 黄昏雨窗、a02 雨暮无人空书桌） | `verified` | `2.2`, `4.38`, `6.37`, `7.37`, `8.36`, `8.38`, `10.15`, `11.00`, `11.92` |
| ch02 | `ch/ch02.js` | `11.94s - 23.74s` | `3/7`（✅ `a03`、`a06` 补墨、`a07` 已定；`a04`/`a07b` GPT 手部偏僵硬，已转交 Gemini 重绘） | `in_progress` | `12.6`, `20.1`, `21.8`, `23.35` |
| ch03 | `ch/ch03.js` | `23.74s - 35.58s` | `6/7`（✅ `a09→a09b`、`a10→a10b`、`a11`、`a03_night` 全数实拍，仅差 `a10c` 即整章完结！） | `in_progress` | `24.8`, `25.1`, `26.4`, `28.2`, `31.2`, `33.8` |
| ch04 | `ch/ch04.js` | `35.58s - 47.93s` | `3/6`（✅ `a13` 立窗背影、`a13b` 掩眉独泣、`a15` 手贴雨窗已实拍，待 `a14`/`a14b`/`a16`） | `in_progress` | `37.4`, `41.2`, `43.0` |
| ch05 | `ch/ch05.js` | `47.93s - 59.12s` | `4/7`（✅ `a06_night`、`a17→a18` 墨滴初绽、`a19` 墨雾倩影已实拍，待墨滴第 3–5 帧） | `in_progress` | `48.6`, `50.2`, `51.6`, `56.8` |
| ch06 | `ch/ch06.js` | `59.12s - 71.13s` | `6/6`（眉轻抚三帧、古渡全景、垂柳中景、七帆远景） | `verified` | `59.87`, `61.3`, `62.0`, `64.8`, `65.60`, `67.75`, `69.00`, `70.38`, `71.07` |
| ch07 | `ch/ch07.js` | `71.13s - 83.14s` | `4/6`（✅ 嫣然一笑 2 帧 + `a23→a23b` 古境挥毫 2/4 过关，待 Gemini `a04` 与 `a23c/d`） | `in_progress` | `73.0`, `76.2`, `77.70`, `79.12`, `79.30`, `81.40` |
| ch08 | `ch/ch08.js` | `83.14s - 95.15s` | `5/5`（满月相望、金蝶入蛊、凝眸三镜均已实拍） | `verified` | `85.0`, `86.56`, `87.35`, `88.15`, `89.12`, `90.0`, `91.8`, `93.8` |
| ch09 | `ch/ch09.js` | `95.15s - 106.73s` | 4/4 镜（2 段 Flow、单叶、重山至晨雾） | `verified`（路线 3 艺术终审满分通过 · `156_`–`160_`） | `96.80`, `98.52`, `100.20`, `102.50`, `105.30` |
| ch10 | `ch/ch10.js` | `106.73s - 111.48s` | `1/1` (纯水彩天青「千百度」留白空镜) | `verified` | `109.0` |
| ch11 | `ch/ch11.js` | `111.48s - 119.98s` | `3/5`（✅ `a30`、`a30b` 与终幕已实拍；`a30c` 因冷色+手僵硬转交 Gemini 重绘，后接 `a30d`） | `in_progress` | `113.0`, `114.8`, `118.2` |

## 4. Locked Visual & Technical Rules (Zero Context Loss)
- **全片最高质感北极星（2026-11-29 审美觉醒锁定）**：以 **`a20_ancient_ferry_wide.png` + `a24_starnight_couple_moon.png` + `a29_mountains_vast.png`** 为全片唯一媒介标杆——**粗纹宣纸/冷压水彩纸哑光矿物颗粒 + 湿画法朦胧柔边 + 35%~60% 大面积留白呼吸感 + 零数码塑胶高光/零 3D 样板间渲染**。现代线正式升级为 **「A+C 路线」**：① **现实藏颜**（`ch01`–`ch05` 只见背影/手/轮廓/静物，彻底断绝现代男主言情脸/太娘隐患，把惊艳容颜留到 `ch06` 入梦揭晓）；② **冷雾青灰近单色纸本水彩**（低饱和雾灰蓝/月白留白 + 仅请柬丝带一缕淡暖点睛，告别蓝橙恐怖/言情封面感）。
- **严禁代码画人物/五官/写实建筑**：所有人物与具体场景 100% 由风格锚定工笔水彩 PNG 承载；纯代码只画抽象水彩留白空镜（片头/千百度/尾奏落印）、24fps 斜雨/水痕/绯红花瓣/金蝶、墨滴/红绸转场、运镜与微动叠化。
- **非固定 `Xingkai SC` 行楷排版（当前为排版/留白占位字体）**：直接设置 Canvas2D `dc.font = \`${size}px "Xingkai SC", "STXingkai", "Kaiti SC", serif\``（切勿用 `p5.textFont` 传多字体栈），且用 `dc.measureText` 动态定位朱砂印章防压字；副歌 `poetic` 生效时自动隐退底部 `Songti SC` 字幕。用户实拍反馈当前 `Xingkai SC` 偏细偏软、与参考毛笔书法体气质尚有差距——由于所有原画均严格保持纯无字画面+留白，**后期既可在 `shared.js` 全局热替换更厚实潇洒的 `.ttf`/`.otf` 毛笔行书字体，也可一键关闭文字层导出 1080p 纯净无字母带交由剪映/PR/AE 后期加字**。
- **统一 2D 叠层防 WebGL 报错**：绝不在 `ch.draw` 中直接调用 `p.image`（会与 `p5.brush` 着色器冲突）；一律绘于 `shared.beginArtLayer(ctx)`（`p.__lyricOverlay`），由 `shared.drawLyrics(ctx)` 在 `studio-core.js` 执行完 `p.pop()` 后统一单次贴图。
- **按需注册 `config.assets`**：只在 `config.js` 里登记磁盘上已存在的 PNG，避免 `p.loadImage` 404 阻塞；未就位原画由 `drawPendingAssetCard` 优雅兜底。
- **影视连贯性与 6 维导演镜头锁（见 `ASSETS_PLAN.md` 专节）**：展开后续原画提示词时必须同步锁定——① **固定空间户型（A+C 极简纸本水彩版）**（现代书房锁定：左侧落地雨窗/晨窗配半透明素白纱帘 + 靠窗极简冷灰木桌一角，桌缘与背景随干笔水痕溶入纸白，**严禁再画 iMac、长臂灯、烟灰缸、烟盒、耳机、手机或满屏杂乱家具**；古风江畔锁定：左江水远帆 + 右石岸垂柳）；② **面向与 180° 对视轴线 + 视线留白**（现代藏颜背影居右朝左 ←；古风正反打 `a26`→ / ←`a26b`、分屏相向、穿插背影/手部特写/俯拍防全片同向）；③ **固定现代极简道具与古风妆造**（现代线锁定：**利落短碎发背影 + 低饱和浅雾灰棉麻衬衫 + 摊开米白手工纸笔记本 + 细长黑金钢笔 + 素雅象牙白压纹方形西式婚礼请柬配一缕低饱和淡绯灰/浅香槟丝带**，**`ch01`–`ch05` 全程现实藏颜、严禁画男主清晰五官**）；④ **4 大跨时空匹配桥**；⑤ **景别波浪交替 + `★` 微动序列同机位锁死**；⑥ **导演级具体镜头指令铁律**。
- **效率防踩坑铁律（4 条血泪止损线，见 `ASSETS_PLAN.md`）**：① **一镜 1~2 视觉焦点**（大留白减法构图，禁止堆砌工业品与家具）；② **中景/全景不死磕清晰小字**（写意淡墨笔痕即可，仅满屏特写按需控字形）；③ **85 分「1 生 + 1 微调」止损线**（正常观看尺寸无硬伤即过关）；④ **A+C 现实藏颜与哑光纸纹锁词**（全片锚定 `a20`/`a24`/`a29` 粗纹水彩纸哑光颗粒 + 湿画朦胧柔边 + 大留白，严禁 3D 渲染光泽/数码塑胶高光/现代男主清晰五官）。
- **后续统一精修备忘（不阻塞原画，等 6 道闸门收口后统一处理）**：① 现代底部 `Songti SC` 字幕与古风 `Xingkai SC` 风格割裂，后续统一换装同源手写/行书字体或导出无字 1080p 母带；② Antigravity 本机 `image-generator` 429 配额于 `2026-11-29 ~18:55` 后重置（`ch02.js` 雨窗裁剪已完成 `0%–34%`）。

## 5. 幕后分享全量素材仓维护协议（Making-of Living Archive）
- **全片排版与去阴森铁律（2026-11-29 新锁）**：① `shared.js` `drawPoeticCalligraphy` 已彻底废弃旧版硬黑偏移重影（`+3,+4` 鬼片字边），改为极柔散射微光晕；② **现代段（`ch02`–`ch05`）彻底零朱砂印章**（红印章仅属于片头、古风诗境关键句与终章落款）；③ 现代段不再用普通居中白字宋体，改用与全片统一的非对称留白行楷排版；④ `diag-stair`/`split-wings` 字号务必控制在 `0.64–0.76`（对齐竖排 `0.78×` 视觉粗细，防横排显粗显大）；⑤ 如需升级文字动态感，后续可在 `shared.js` 增加逐字水墨轻浮显现并导 8 秒真 `.mp4` 实看。
- **档案位置**：`projects/nayibie/making_of/RAW_LOG.md` 与 `projects/nayibie/making_of/media/`（已永久归档至 **`160_`**，后续新归档从 **`161_`** 起编！含 GPT 5 张满分原画 `151_`–`155_` 与 `ch09` 路线 3 样板间 5 帧高光实拍 `156_`–`160_`）。
- **强制滚动追加规则（面向所有后续 Antigravity / Gemini 桌面端会话）**：
  1. **严禁丢失黑历史**：每当生成了坑爹图、鬼图、画风翻车图、提示词跑偏图或报错截图，**在覆盖或重绘之前必须先编号拷贝一份到 `projects/nayibie/making_of/media/`**；
  2. **无损记录不提前剪裁**：每完成一个阶段里程碑、遇到一次有趣翻车/反转、调整方案或产出高光对比帧，在更新本 `HANDOFF.md` 时，同步按 `RAW_LOG.md` 底部的标准模板追加一条完整实录（只做归类与增量记录，暂不套死分享文章结构，等成片后再做减法）。
