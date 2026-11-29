# Animation Guide — 《那一别你眉轻抚》 (`projects/nayibie/`)

> **视觉底线铁律（必读）**：
> 本项目全面采用 **「高审美工笔水彩原画群 + `p5.js` 24fps 电影动态演出 + 纯水彩行楷留白空镜」** 管线。
> **严禁**使用 JS 几何曲线绘制人物、五官、手部或写实建筑（避免纸扎恐怖谷与风格撕裂）。所有人物与具体场景 100% 由附带 `assets/closeup_brow_caress.png` 风格锚点生成的工笔水彩原画承载！

## 1. 音乐时间基准（源自 `那一别你眉轻抚/music_analysis.json`）
- **成片范围**：`0.00s → 119.98s`（2 分钟零重复完整故事版，覆盖 `S01` ~ `S11`）
- **精确节拍**：`BPM = 80.00`，1 拍 = `0.75s`，1 小节 = `3.00s`，强拍锚点 `0.37 + 3.00 × n`
- 使用 `shared.beatPulse(t, period, 0.37)` 让镜头呼吸、微光脉冲与转场卡在真实拍点上。

## 2. 渲染管线与零报错规范
1. **统一 2D 艺术层防 WebGL 冲突**：
   - 先用 `shared.drawCeladonPaperBase` / `drawModernSapphireBase` / `drawStarNightBase` 画 3~4 层 `p5.brush` 水彩纸底；
   - 再调用 `const dc = shared.beginArtLayer(ctx)` 绘制原画（`drawAssetShot` / `drawAssetCrossfade` / `drawSplitScreenAssets`）、前景斜雨（`drawRainOverlay2D`）、绯红花瓣金蝶（`drawEtherealParticles2D`）、墨滴/红绸转场；
   - 最后调用 `shared.flushArtLayer(ctx)`（绝不在 `ch.draw` 里直接调 `p.image`，统一由 `shared.drawLyrics` 在 `p.pop()` 后单次贴图）。
2. **添加新原画的步骤**：
   - 将 16:9 原画放入 `projects/nayibie/assets/`（按 `ASSETS_PLAN.md` 命名）；
   - 在 `config.js` 的 `config.assets` 中注册对应 key；
   - 运行 `npm run check -- nayibie` 并用 `render_preview` 视觉检查文字留白与构图是否零遮挡。
3. **非固定行楷排版**：
   - 在 `lyrics.js` 中为古风副歌每句独立指定 `poetic`（`diag-stair` / `vertical-left` / `vertical-right` / `split-wings`），`drawLyrics` 会自动隐退底部 `Songti SC` 字幕防打架。
