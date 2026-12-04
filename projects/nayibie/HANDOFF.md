# Project Handoff & Live State — 《那一别你眉轻抚》 (`projects/nayibie/`)

> **接续瘦身与隔离铁律**：
> - 日常接续**只读本文件**（`≤ 6 KB`）；查逐镜分镜按需读 [STORYBOARD_V3.md](STORYBOARD_V3.md)；**严禁日常读取** [HANDOFF_ARCHIVE.md](HANDOFF_ARCHIVE.md) 或 [RAW_LOG.md](making_of/RAW_LOG.md)（只写不读，直接 `Append`）。
> - **工作区隔离**：仅访问通用规范、`engine/`、`projects/_template/`、`那一别你眉轻抚/` 和 `projects/nayibie/`，严禁触碰其他歌曲目录。

---

## 1. v3.0 电影级终版契约与分段进度

- **总架构（主干零剪辑 `~88.4s` / 24 镜）**：**~82% 古风 + ~18% 现代外壳**（现代部分留待古风跑通后拍板）；砍说唱与请柬；开场 `0–2.0s` 雨声琴音 → `2.0–7.45s` 低通回声 → `35.53s`「后来」滤波骤开。
- **叙事视角**：全片统一 **「你」= 红衣女主、「我」= 青衣男主**；副歌四叠 4 时空递进（① 古渡永别 → ② 古桥离别+一笑+伏案书诗 → ③ 绀青星夜幻梦 → ④ 梦碎迷障+山重水复 → `108.37s` 纯水彩「千百度」→ 晨光合卷）。
- **资产与推进节奏**：原画 `56` 张（含新补 `a23c_hero_writing_pavilion.png`、`a26d_starnight_gaze_v3.png`、`a24c_starnight_parting_reach.png`、`a27d_starnight_glance_leaf_v3.png`）、志莽行书与 `music_analysis.json`（`BPM = 80.00`，1 拍 `0.75s`，强拍 `0.37 + 3.00n`）就绪。副歌四叠（段 1–4，共 14 镜 / `52.5s`）已 **100% 全部正式封版**（综合工程量 **~70%**）：
  1. ✅ **段 1 · 一叠 v3**（`09–11b`，`12.40s`）：**正式封版** [母版](output/slice_v3_chorus1_v3_1080p.mp4) · [脚本](scripts/render_slice_v3_chorus1_v3.mjs)
  2. ✅ **段 2 · 二叠 v2**（`12–14`，`12.20s`）：**正式封版** [母版](output/slice_v3_chorus2_v2_1080p.mp4) · [脚本](scripts/render_slice_v3_chorus2_v2.mjs)
  3. ✅ **段 3 · 三叠星夜 v1**（`15–17`，`13.00s`）：**正式封版** [母版](output/slice_v3_chorus3_v1_1080p.mp4) · [脚本](scripts/render_slice_v3_chorus3_v1.mjs)（`82.30–95.30s` / `312` 帧，含二叠→三叠绀青墨浪三层花瓣风暴大转场）
  4. ✅ **段 4 · 四叠梦碎+重山+纯水彩千百度 v2**（`18–21a`，`17.25s`）：**正式封版** [母版](output/slice_v3_chorus4_v2_1080p.mp4) · [脚本](scripts/render_slice_v3_chorus4_v2.mjs)（`94.35–111.60s` / `414` 帧；新原画 `a24c`+`a27d` 精准卡点回眸眨眼与枫叶拂眼 + 破雾出重山 + `108.37s` 鼓撤纯水彩「千百度」落印）
  5. 🔄 **段 5 · 古风铺垫+墨滴破界**（`04–08`，原曲 `41.92–59.12s`，`17.20s`，5 镜）：下一主线 → 段 6 现代头尾闭环（`01–03b` + `21b`）→ 全片无缝母带合龙

---

## 2. 实测锁死的硬核铁律（先自检全过再出片，省积分零返工）

1. **Google Flow 出词红线（力争 1 发入魂）**：
   - **锁死原版 720p**：关 `[✦]`、帧、16:9、x1；绝不点重塑 1080p（防 6fps 抽搐）。
   - **100% 纯正向、零否定词**：严禁 `no/not/zero/without/do not/peaks/sun/moon/teardrop`（防粉红大象）；另禁 `wind/breeze`（防漫画风速斜线）、`billow/rolling/clouds`（防卡通祥云卷）、`widening gap/empty space`（防撕纸裂屏），薄雾一律用 `soft, feathery, flat translucent wet-on-wet watercolor haze`。
   - **禁高饱和红词 & 男女服饰分句写**：严禁 `crimson/red/scarlet`；用 `translucent pale-peach` + `soft airy low saturation`；双人镜必须把男女衣色分句独立描述（防青衣背后乱长红带）。
   - **姿态克制防“鬼飘”/变脸/乱长手**：禁 `sleeves lift/unfurling/raises hand` 及 2D 建筑横移；远景离别用「原地目送 + 转身缓步 + `0.85x` 慢放」；书写镜用中近景伏案微动替代笔尖大特写；**闭眸侧颜禁硬写 `opens eyes` / `stardust`+重雾**（防幼态变脸与星芒冲灰绀青底色）；**近景不要手部时令手落画外且 Flow 词零提手/臂词**，借前景虚焦垂柳拉 3D 视差。
   - **Gemini 补原画铁律**：补中景/改构图**只传 1 张锁脸图**且**新开空白对话**，绝不混传特写大手图；前景书案完整遮腰。
   - **8s 剪法前置**：先锁模式 A（单首帧 1.0x 截黄金段）或模式 B（首尾帧）；旧库存须核真 24fps 且须与 v3 活水彩动态量级匹配（勿为省积分降质）。
2. **Codex 电影合成铁律（严禁裸 `ffmpeg xfade`）**：
   - 沿用 1080p Canvas 管线：1 拍 `0.74–0.76s` 双路连续源帧溶换 + 跨镜视觉桥接、冷压宣纸膜、面部/字幕保护遮罩、志莽行书逐字湿墨 + 朱砂印。
   - **省额度档位**：新引擎/重磅大转场用 **High**；同模板换镜头批量出段用 **Medium**。
3. **四端分工 & 幕后仓**：
   - **Antigravity**：分镜、Flow 词、Codex 确定性派工单、目检终审（禁写渲染脚本）；**Codex**：一切代码、音频与合成压片（每单附隔离铁律）；**Gemini 桌面端**：补原画无损 PNG。
   - 媒体归档自 `179_` 起；实录直接 `Append` 至 `making_of/RAW_LOG.md`（严禁读取）。

---

## 3. Next Immediate Action（新会话无缝起点 · Mac 周末接续）

1. **推进「段 5 · 古风铺垫与墨滴破界」**（`Shot 04 / 05 / 06 / 07 / 08`，原曲 `41.92–59.12s`，`17.20s`，5 镜；尾部无缝衔接段 1 封版 `Shot 09` `59.00s`）：
   - **段 5 现有原画与旧库存盘点（新会话第一步先逐张目检原画判断是否需 Gemini 补图/重画，再核查旧库存真帧率与画质）**：
     - `Shot 04`（`41.92–44.76s`，桃花长廊初遇「你的出现是我积攒很久的运气」）：原画 `g05_ancient_blossom_encounter.png`（旧库存 `clips/ch04_s3_g05_corridor.mp4`，严禁横向跟拍 2D 建筑立柱）。
     - `Shot 05`（`44.76–47.88s`，空渡孤影「但这种运气算是惩罚，算是奖励」）：原画 `g03_empty_ferry_lone_figure.png`（旧库存 `clips/ch04_s1_g03_empty_ferry.mp4`）。
     - `Shot 06`（`47.88–51.50s`，眼眸红纱掠过「你偷走我心跳 / 怎能一笔勾销」）：原画 `g06_ancient_heartbeat_red_veil.png`。
     - `Shot 07`（`51.50–55.60s`，墨滴落纸破界「你明知思念难熬 / 徒留我终老 / 你嫣然一笑」）：原画 `a17_ink_01_hover.png` / `a18_ink_02_drop.png` / `a18b_ink_03_bloom_wide.png`（旧库存 `clips/ch05_s2_a17_to_a18b.mp4`）。
     - `Shot 08`（`55.60–59.12s`，穿雾回望接 `58.88s` 填鼓入一叠「让我魂牵梦绕」）：原画 `a19_dream_red_veil.png`（旧库存 `clips/ch05_s3_a19.mp4`）。
   - **新会话第一步**：目检以上 7 张原画 + `ffprobe` / 抽帧验 4 条旧库存 → 确定 Gemini 补图或直出纯正向 Flow 词清单 → Codex 合成 `slice_v3_part5_ancient_v1_1080p.mp4`。
2. **后续**：段 6 现代头尾闭环（`01–03b` + `21b`，待风格拍板）→ 全片无缝母带合龙导出终版。
