export const config = {
  title: 'Template MV',
  artist: 'Artist Name',
  // Path relative to workspace root (starts with /) or project folder
  audio: '',
  width: 1920,
  height: 1080,
  fps: 24,
  boilFps: 8,
  duration: 12,
  seed: 2026,
  background: '#f4ede1',
  lyricFont: 'PingFang SC, Hiragino Sans GB, Noto Serif SC, serif',
  palette: {
    paper: '#f4ede1',
    ink: '#22262e',
    accent: '#c85a3a',
    mist: '#6d8a96',
    gold: '#d4a259',
  },
  chapters: [
    { id: 'ch01', name: '01 Intro', file: 'ch01.js', start: 0, end: 6 },
    { id: 'ch02', name: '02 Verse', file: 'ch02.js', start: 6, end: 12 },
  ],
};
