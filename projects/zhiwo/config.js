export const config = {
  title: '知我',
  artist: '国风堂 / 哦漏',
  // Path relative to workspace root (starts with /)
  audio: '/知我/国风堂,哦漏 - 知我.mp3',
  width: 1920,
  height: 1080,
  fps: 24,
  boilFps: 8,
  duration: 277.4,
  seed: 20191008,
  background: '#162038',
  lyricFont: 'Songti SC, Hiragino Mincho ProN, Noto Serif SC, PingFang SC, serif',
  palette: {
    paper: '#f4ede1',       // 仿古暖宣纸底
    ink: '#1e1b18',         // 深松烟墨描边（2.5~4px 清晰手绘轮廓）
    nightSky: '#162038',    // 深靛星河夜空
    starlight: '#e8f1ff',   // 碎银星辉
    jadeDark: '#2f6b64',    // 宋画石青深山
    jadeLight: '#5fa399',   // 宋画石绿远岫
    amber: '#f2b14d',       // 温酒/提灯暖金
    goldString: '#f5c76b',  // 七弦流光 & 剑气金芒
    begonia: '#d94b54',     // 海棠绯红
    cinnabar: '#c4342d',    // 朱砂落款印章 & 断弦火花
    mist: '#94a7ba',        // 黎明薄雾霜蓝
    ash: '#262930',         // 孤冢冷墨灰
    snow: '#eeece7',        // 落花/残霜素白
    robeWhite: '#f5f2ea',   // 佩剑琴侠素袍
    robeTeal: '#3f7674',    // 佩剑琴侠青衫滚边
    strawCloak: '#9e8259',  // 蓑衣剑客斗笠蓑衣暖褐
  },
  chapters: [
    { id: 'ch01', name: '01 序幕 · 星河孤舟', file: 'ch01.js', start: 0, end: 33 },
    { id: 'ch02', name: '02 初遇 · 夜江长歌', file: 'ch02.js', start: 33, end: 56 },
    { id: 'ch03', name: '03 知音 · 琴剑初鸣', file: 'ch03.js', start: 56, end: 78 },
    { id: 'ch04', name: '04 叹世 · 明月温酒', file: 'ch04.js', start: 78, end: 101 },
    { id: 'ch05', name: '05 间奏 · 剑舞星河', file: 'ch05.js', start: 101, end: 124 },
    { id: 'ch06', name: '06 别约 · 换信海棠', file: 'ch06.js', start: 124, end: 147 },
    { id: 'ch07', name: '07 赴约 · 孤冢残剑', file: 'ch07.js', start: 147, end: 182 },
    { id: 'ch08', name: '08 绝弦 · 碎琴断悲心', file: 'ch08.js', start: 182, end: 206 },
    { id: 'ch09', name: '09 残梦 · 霜月告别', file: 'ch09.js', start: 206, end: 229 },
    { id: 'ch10', name: '10 尾声 · 执剑入星河', file: 'ch10.js', start: 229, end: 277.4 },
  ],
};
