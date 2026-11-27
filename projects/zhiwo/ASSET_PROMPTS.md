# 《知我》核心角色与分镜素材生图包（《黑神话：悟空·未竟》复古绢本手绘电影风）

> **使用方法**：
> 1. 在 **Gemini 桌面端**（使用独立生图额度）中，**强烈建议把刚才上传的 3 张《黑神话：悟空·未竟》参考图作为风格参考附在对话中**，并粘贴下方统一风格前缀 + 对应素材 Prompt；
> 2. 将生成的图片保存到 `projects/zhiwo/assets/raw/<文件名>.png`（或 `.jpg`）；
> 3. 告诉我或在终端执行自动去背入库命令：
>    ```bash
>    node engine/cutout.mjs projects/zhiwo/assets/raw/<文件名>.png projects/zhiwo/assets/chars/<文件名>.png 244
>    ```
>    引擎会自动去除纯白外底、保留月白衣服不漏底，并通过 `applySilkFilmGrade` 自动统一全片复古绢本色温！

---

## 一、统一画风铁律前缀（每张图都必须带）

```text
Style anchor: Traditional Chinese 2D hand-drawn animated film cel & expressive Sumi-e ink-and-color painting — taking the fine iron-wire ink linework, matte hand-painted brushwork, and dynamic poetic staging of Black Myth: Wukong's 2D ending animation "Unfinished / 未竟", paired with a CRISP, CLEAN, HIGH-CONTRAST palette (ZERO muddy beige-yellow or murky sage-green!).
Visual craft: Expressive fine ink linework (#1f2022), clean translucent watercolor shading ONLY in cloth folds, matte rice-paper texture.
Locked clean palette: pure crisp moon-white ivory (#f8f5ef), deep pine-soot ink (#1f2022), clean porcelain indigo-blue accents (#264470), vivid cinnabar-vermilion red accents (#c93430), warm antique gold (#f0b954).
Strictly avoid: murky yellowish-beige or greenish-gray washes, gloomy dusty dark-olive tones, glossy modern 3D-anime sheen, generic webnovel AI plastic faces.
Background rule (for character cutouts): Isolated cleanly on a completely uniform pure flat white (#FFFFFF) background with ZERO ground shadow, ZERO scenery, ZERO text, ZERO watermarks, generous white margin on all 4 sides.
```

---

## 二、首批核心角色姿态库（做完即可驱动 Ch01–Ch10 核心演出）

### 1. 主角 A · 佩剑琴侠（重绘为纯正《未竟》手绘古画骨相）

- **`qin_stand.png`（Ch01 / Ch02 / Ch10 舟头孤立）**：
  > `[粘贴统一前缀]`
  > Full-body dynamic 3/4 view of a slender classical Chinese swordsman and guqin player (7-head hand-drawn film proportions, noble weary yet serene scholar-warrior face, thin ink phoenix eyes, authentic hand-painted brushwork — NOT glossy webnovel anime). Wind-swept multi-strand dark ink hair tied with a jade-slate crown and fluttering pale sage-gold ribbon. Layered billowing aged-ivory martial hanfu robes with muted sage-green lapels, deep ink-charcoal inner skirt, antique bronze belt with a long flowing deep-crimson (#6e1d1c) waist ribbon. A dark charred-paulownia three-foot guqin slung across his back; slender hand resting naturally on the hilt of a sleek ancient cyan-bronze sword at his waist, with a frayed golden silk string and a single dried crimson begonia blossom tied to the sword pommel.

- **`qin_play.png`（Ch02 / Ch03 / Ch07 盘膝抚琴）**：
  > `[粘贴统一前缀]`
  > Full-body 3/4 view of the exact same slender classical Chinese swordsman sitting cross-legged gracefully, leaning slightly forward with both slender hands poised elegantly over a dark charred-paulownia seven-string guqin resting across his lap. Flowing aged-ivory wide sleeves draping naturally, wind-blown ink hair strands and deep-crimson waist ribbon trailing behind, serene deeply immersed expression (eyes slightly lowered toward the strings). Sleek sword resting beside his knee.

- **`qin_shatter.png`（Ch08 高潮绝弦碎琴）**：
  > `[粘贴统一前缀]`
  > Dramatic dynamic low-angle full-body pose of the exact same classical Chinese swordsman in anguish, robes and ink hair whipping violently in the wind, raising a cracked splintering wooden guqin high above his head with both hands about to smash it down, deep-crimson sash flaring wildly like flames, tragic fierce expression with furrowed brows and tears.

- **`qin_back_sword.png`（Ch10 史诗背影 · 执剑望星河，对标《未竟》图 2！）**：
  > `[粘贴统一前缀]`
  > Epic low-angle back view of the exact same classical Chinese swordsman looking upward into the distance, one hand holding his unsheathed ancient sword angled heroically outward, no guqin on his back anymore — instead a glowing frayed golden broken string and crimson begonia tied to his sword hilt. Huge billowing aged-ivory coat and long deep-crimson silk ribbon/sash sweeping dramatically across the frame in graceful calligraphy arcs.

---

### 2. 主角 B · 蓑衣剑客（知音夜归客）

- **`raincoat_lantern.png`（Ch02 初遇 · 斗笠蓑衣提灯踏月）**：
  > `[粘贴统一前缀]`
  > Full-body dynamic 3/4 striding view of a charismatic, carefree wandering Chinese swordsman in rustic rain gear (athletic slender hand-drawn film proportions). Wearing a broad sculpted woven bamboo conical hat (斗笠) tilted gracefully up to reveal a warm, open-hearted smiling face with lively ink eyes and windswept side hair, braided deep-crimson hat cords hanging neatly under his chin. Wearing a richly textured, wind-swept layered ochre-straw raincoat (蓑衣) over a muted dark sage-indigo martial tunic and rugged boots. A lacquered antique vermilion wine gourd (酒葫芦) hangs at his hip; a cloth-wrapped heavy ancient sword slung across his back; right hand naturally holding up a glowing warm amber paper lantern on a bamboo rod.

- **`raincoat_sword_dance.png`（Ch03 / Ch05 高能间奏 · 挥剑和琴）**：
  > `[粘贴统一前缀]`
  > Dynamic action mid-stride 3/4 martial pose of the exact same bamboo-hat straw-raincoat swordsman laughing joyfully while sweeping his rugged cloth-wrapped ancient sword forward in a fluid wuxia dance stance, layered straw cloak flaring dynamically in the breeze, vermilion wine gourd swinging at his waist, authentic hand-drawn action linework with energy and weight.

- **`raincoat_toast.png`（Ch04 / Ch06 温酒举杯 / 折海棠立约）**：
  > `[粘贴统一前缀]`
  > Expressive 3/4 medium-full pose of the exact same bamboo-hat straw-raincoat swordsman grinning warmly with a relaxed heroic posture, raising a small pale celadon porcelain wine cup high in a cheerful toast with his right hand while holding a freshly snapped blooming crimson begonia branch in his left hand.

- **`raincoat_farewell.png`（Ch09 弱奏清唱 · 回眸拱手告别）**：
  > `[粘贴统一前缀]`
  > Poetic 3/4 rear-turning view of the exact same bamboo-hat straw-raincoat swordsman glancing gently back over his shoulder with a soft bittersweet peaceful smile, hands raised in a traditional Chinese clasped-fist farewell salute (拱手作别), straw cloak trailing gently into wind-blown ink wisps.

---

## 三、关键“人景合一”史诗完整原画（零贴图感高光定格镜头，16:9 横构图）

> 若希望高潮镜头达到《未竟》图 3 级别的震撼构图，也可直接生成以下 **3 张 16:9 完整彩墨原画**（放到 `projects/zhiwo/assets/scenes/`），由 `p5.brush` 叠加动态云雾、破云圣光、飘散花雨、七弦流光与镜头推拉：
> 1. **`scene_ch05_duet.png`（Ch05 间奏高潮）**：月下云海秋江之上，一素袍琴侠舟头抚琴、一斗笠蓑衣剑客踏波舞剑，满天卷草祥云与赤金琴弦交织。
> 2. **`scene_ch07_sword_grave.png`（Ch07 孤冢寒）**：苍青烟雨海棠树下，一座苍凉孤冢前斜插缠着旧斗笠与残破朱红酒葫芦的古剑，素袍孤侠驻足凝望。
> 3. **`scene_ch10_finale.png`（Ch10 尾声大远景）**：史诗广角，破云淡金圣光倾泻于苍茫青绿云海群山间，一叶孤舟上背影执剑、长红丝带与漫天海棠迎风飞舞。
