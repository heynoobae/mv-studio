// 《那一别你眉轻抚》正式配置 — 2 分钟零重复完整故事版（0.00s → 119.98s）
// 依据 GPT 实测音频分析（那一别你眉轻抚/music_analysis.json）：BPM 80.00 / 4-4 拍 / 小节 3.00s / 强拍偏移 0.37s
export const config = {
  title: '那一别你眉轻抚',
  artist: 'C.D, Cathy月月',
  audio: '/那一别你眉轻抚/C.D,Cathy月月 - 那一别你眉轻抚.mp3',
  width: 1920,
  height: 1080,
  fps: 24,
  boilFps: 8,
  duration: 119.98,
  bpm: 80.0,
  beatSeconds: 0.75,
  barSeconds: 3.0,
  barOffset: 0.37,
  seed: 202605,
  background: '#f4f6f2',
  lyricFont: 'Songti SC, STSong, Noto Serif SC, serif',
  calligraphyFont: 'Xingkai SC, Kaiti SC, STKaiti, serif',
  handwritingFont: 'HanziPen SC, LingWai SC, Kaiti SC, serif',
  sealFont: 'Baoli SC, Weibei SC, serif',
  // 仅声明本地已落盘的高清工笔水彩原画；后续按 ASSETS_PLAN.md 分批补图后同步在此注册 key
  assets: {
    modernHeroWriting: 'assets/a03_modern_hero_writing.png',
    modernInviteClosed: 'assets/a07_modern_invite_01_closed.png',
    dreamRedVeil: 'assets/a19_dream_red_veil.png',
    browCaressApproach: 'assets/a20c_brow_caress_01_approach.png',
    browCaress: 'assets/closeup_brow_caress.png',
    browCaressDrift: 'assets/a20d_brow_caress_03_drift.png',
    ancientFerryWide: 'assets/a20_ancient_ferry_wide.png',
    ancientFerryMid: 'assets/a20b_ancient_ferry_mid.png',
    heroineSmile: 'assets/a22_heroine_smile_01_glance.png',
    heroineSmileRadiant: 'assets/a22b_heroine_smile_02_radiant.png',
    starnightCouple: 'assets/a24_starnight_couple_moon.png',
    modernDawnDesk: 'assets/a30_dawn_01_desk.png',
    mountainsVast: 'assets/a29_mountains_vast.png',
  },
  palette: {
    // 统一高审美当代东方色盘（清透玉质，绝不发黄发脏）
    inkDeep: '#1f2d36',
    inkSoft: '#3a545e',
    vermilion: '#cf3e38',
    vermilionBright: '#e3554b',
    vermilionDeep: '#96282a',
    goldSilk: '#e8c067',
    goldBright: '#f6dfa1',
    moonWhite: '#f4f6f2',
    silkWhite: '#fbfcfa',

    // 现代清冷琉璃雨夜
    modernAbyss: '#101d2e',
    modernIndigo: '#192e47',
    modernGlass: '#29496b',
    modernMist: '#6993b5',
    modernSilver: '#c7dced',

    // 古风宋画天青月白（与 closeup_brow_caress.png 100% 同源）
    celadonPaper: '#f4f6f2',
    celadonIce: '#c5e3e0',
    celadonMist: '#8cc7c6',
    celadonTeal: '#4c8087',
    celadonDeep: '#264652',

    // 绀青星夜高潮（清澈华美，告别脏紫）
    starAbyss: '#0d192b',
    starPrussian: '#17304d',
    starTealGlow: '#3c7a89',
    starMoonHalo: '#b8dedc',
  },
  // 直接映射 GPT 实测的 S01~S11 自然音乐段落（零硬切，每章约 5~12 秒）
  chapters: [
    { id: 'ch01', name: '01 前奏 · 琴音纸笺', file: 'ch01.js', start: 0.00, end: 11.94 },
    { id: 'ch02', name: '02 主歌 · 低声写诗与请柬', file: 'ch02.js', start: 11.94, end: 23.74 },
    { id: 'ch03', name: '03 主歌 · 重鼓回声与哭湿', file: 'ch03.js', start: 23.74, end: 35.58 },
    { id: 'ch04', name: '04 后来 · 声区抬高与独处', file: 'ch04.js', start: 35.58, end: 47.93 },
    { id: 'ch05', name: '05 过渡 · 心跳追问与入梦', file: 'ch05.js', start: 47.93, end: 59.12 },
    { id: 'ch06', name: '06 副歌一叠 · 眉轻抚与千帆', file: 'ch06.js', start: 59.12, end: 71.13 },
    { id: 'ch07', name: '07 副歌二叠 · 一笑与奋笔疾书', file: 'ch07.js', start: 71.13, end: 83.14 },
    { id: 'ch08', name: '08 副歌三叠 · 绀青夜回首凝眸', file: 'ch08.js', start: 83.14, end: 95.15 },
    { id: 'ch09', name: '09 副歌四叠 · 一叶障目山重水复', file: 'ch09.js', start: 95.15, end: 106.73 },
    { id: 'ch10', name: '10 尾签 · 鼓撤长音千百度', file: 'ch10.js', start: 106.73, end: 111.48 },
    { id: 'ch11', name: '11 间奏收尾 · 晨光合卷落印', file: 'ch11.js', start: 111.48, end: 119.98 },
  ],
};
