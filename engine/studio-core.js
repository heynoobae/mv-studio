// Core deterministic p5.js + p5.brush MV studio runtime

const params = new URLSearchParams(window.location.search);
const PROJECT = params.get('project') || '_template';
const RENDER_MODE = params.get('render') === '1';
const INIT_T = Number(params.get('t') || 0);
const OVERRIDE_W = Number(params.get('w') || 0);
const OVERRIDE_H = Number(params.get('h') || 0);

if (RENDER_MODE) {
  document.body.classList.add('render-mode');
}

const errorBanner = document.getElementById('error-banner');
function showError(err) {
  const msg = err?.stack || String(err);
  errorBanner.textContent = `[MV Studio Error]\n${msg}`;
  errorBanner.style.display = 'block';
  window.__MV_ERROR__ = msg;
  console.error(err);
}

// Deterministic math & easing utilities passed into every chapter
export const utils = {
  clamp(v, lo = 0, hi = 1) {
    return Math.max(lo, Math.min(hi, v));
  },
  lerp(a, b, t) {
    return a + (b - a) * t;
  },
  invLerp(a, b, v) {
    if (b === a) return 0;
    return Math.max(0, Math.min(1, (v - a) / (b - a)));
  },
  smoothstep(edge0, edge1, x) {
    const t = utils.invLerp(edge0, edge1, x);
    return t * t * (3 - 2 * t);
  },
  easeInOutCubic(t) {
    t = utils.clamp(t);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  easeOutCubic(t) {
    t = utils.clamp(t);
    return 1 - Math.pow(1 - t, 3);
  },
  easeInCubic(t) {
    t = utils.clamp(t);
    return t * t * t;
  },
  // Deterministic Mulberry32 PRNG
  createRng(seed = 1337) {
    let a = seed >>> 0;
    return function next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  // Quantized frame time for hand-drawn "boiling" effect (e.g. 8fps / 12fps boil)
  boilFrame(t, boilFps = 8) {
    return Math.floor(t * boilFps);
  },
};

function findActiveChapter(chapters, t) {
  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i];
    if (t >= ch.start && t < ch.end) return { ch, index: i };
  }
  const last = chapters[chapters.length - 1];
  return { ch: last, index: chapters.length - 1 };
}

function findActiveLyric(lyrics, t) {
  if (!Array.isArray(lyrics)) return null;
  for (const item of lyrics) {
    if (t >= item.start && t <= item.end) return item;
  }
  return null;
}

function drawDefaultLyrics(p, lyric, t, config) {
  if (!lyric || !lyric.text) return;
  const fadeIn = utils.smoothstep(lyric.start, lyric.start + 0.25, t);
  const fadeOut = 1 - utils.smoothstep(lyric.end - 0.25, lyric.end, t);
  const alpha = Math.min(fadeIn, fadeOut) * 245;

  const overlay = p.__lyricOverlay;
  if (!overlay) return;
  overlay.clear();
  overlay.push();
  overlay.textAlign(overlay.CENTER, overlay.BOTTOM);
  overlay.textSize(Math.round(config.height * 0.036));
  overlay.textFont(config.lyricFont || 'PingFang SC, Hiragino Sans GB, Noto Serif SC, serif');

  const x = config.width / 2;
  const y = config.height * 0.92;

  // Soft shadow for legibility over watercolor
  overlay.fill(15, 15, 20, alpha * 0.65);
  overlay.noStroke();
  overlay.text(lyric.text, x + 2, y + 3);

  overlay.fill(252, 248, 240, alpha);
  overlay.text(lyric.text, x, y);
  overlay.pop();

  // Blit 2D overlay onto WebGL canvas
  p.push();
  p.resetMatrix();
  p.imageMode(p.CENTER);
  p.noLights();
  p.image(overlay, 0, 0, config.width, config.height);
  p.pop();
}

async function boot() {
  try {
    const base = `/projects/${encodeURIComponent(PROJECT)}`;
    const [configMod, lyricsMod, sharedMod] = await Promise.all([
      import(`${base}/config.js`),
      import(`${base}/lyrics.js`).catch(() => ({ lyrics: [] })),
      import(`${base}/shared.js`).catch(() => ({})),
    ]);

    const config = {
      width: 1920,
      height: 1080,
      fps: 24,
      duration: 30,
      background: '#f5efe6',
      ...configMod.config,
    };
    if (OVERRIDE_W > 0) config.width = OVERRIDE_W;
    if (OVERRIDE_H > 0) config.height = OVERRIDE_H;

    const lyrics = lyricsMod.lyrics || [];
    const shared = sharedMod;

    // Load all chapter modules
    const loadedChapters = await Promise.all(
      (config.chapters || []).map(async (ch) => {
        const mod = await import(`${base}/ch/${ch.file}`);
        return { ...ch, draw: mod.draw || mod.default };
      })
    );

    document.title = `${config.title || PROJECT} — MV Studio`;

    // Setup audio element if configured
    const audioEl = document.getElementById('audio-el');
    if (config.audio && !RENDER_MODE) {
      audioEl.src = config.audio.startsWith('/') ? config.audio : `${base}/${config.audio}`;
    }

    let currentT = INIT_T;
    let isPlaying = false;
    let lastPerf = performance.now();

    const scrubber = document.getElementById('scrubber');
    const metaEl = document.getElementById('meta');
    const btnPlay = document.getElementById('btn-play');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');

    scrubber.max = String(config.duration);
    scrubber.value = String(currentT);

    // Preload any custom fonts declared in config.fonts before creating canvas
    if (Array.isArray(config.fonts) && config.fonts.length > 0 && typeof FontFace !== 'undefined') {
      await Promise.all(
        config.fonts.map(async (f) => {
          try {
            const url = f.url.startsWith('/') ? f.url : `${base}/${f.url}`;
            const face = new FontFace(f.family, `url("${encodeURI(url)}")`);
            const loaded = await face.load();
            document.fonts.add(loaded);
          } catch (err) {
            console.warn(`Failed to load font ${f.family}:`, err);
          }
        })
      );
      await document.fonts.ready;
    }

    const sketch = (p) => {
      const assets = {};
      p.preload = () => {
        if (config.assets && typeof config.assets === 'object') {
          for (const [key, url] of Object.entries(config.assets)) {
            if (!url) continue;
            const src = url.startsWith('/') ? url : `${base}/${url}`;
            assets[key] = p.loadImage(encodeURI(src));
          }
        }
      };

      p.setup = () => {
        const cnv = p.createCanvas(config.width, config.height, p.WEBGL);
        cnv.parent('stage-wrap');
        p.pixelDensity(1);
        p.noLoop();

        if (window.brush) {
          window.brush.instance(p);
          window.brush.load();
        }

        // Dedicated 2D offscreen buffer for crisp CJK lyrics & HUD text
        p.__lyricOverlay = p.createGraphics(config.width, config.height);
        p.__lyricOverlay.pixelDensity(1);

        // Expose deterministic frame renderer for Puppeteer / MCP
        window.renderFrame = (tSec) => {
          currentT = Math.max(0, Math.min(config.duration, Number(tSec) || 0));
          renderAtTime(p, currentT);
          return currentT;
        };
        window.__MV_CONFIG__ = config;
        window.__MV_READY__ = true;

        if (!RENDER_MODE) {
          renderAtTime(p, currentT);
        }
      };

      function renderAtTime(p, t) {
        try {
          // Deterministic seeds for both p5 and p5.brush
          const frameIndex = Math.round(t * config.fps);
          const seed = (config.seed || 2026) + Math.floor(t * (config.boilFps || 8));
          p.randomSeed(seed);
          p.noiseSeed(config.seed || 2026);
          if (window.brush && typeof window.brush.seed === 'function') {
            window.brush.seed(seed);
          }

          p.push();
          p.background(config.background || '#f5efe6');

          // p5 WEBGL origin is center; translate to top-left for intuitive 2D-like coordinates
          p.translate(-config.width / 2, -config.height / 2);

          const { ch, index } = findActiveChapter(loadedChapters, t);
          const localT = Math.max(0, t - ch.start);
          const chapterDuration = Math.max(0.001, ch.end - ch.start);
          const progress = utils.clamp(localT / chapterDuration);
          const lyric = findActiveLyric(lyrics, t);

          const ctx = {
            p,
            brush: window.brush,
            t,
            localT,
            progress,
            frameIndex,
            width: config.width,
            height: config.height,
            config,
            chapter: ch,
            chapterIndex: index,
            lyric,
            shared,
            assets,
            utils,
          };

          if (ch && typeof ch.draw === 'function') {
            ch.draw(ctx);
          }

          p.pop();

          // Render lyrics (custom project hook or default crisp 2D overlay)
          if (typeof shared.drawLyrics === 'function') {
            shared.drawLyrics(ctx);
          } else {
            drawDefaultLyrics(p, lyric, t, config);
          }

          if (!RENDER_MODE) {
            scrubber.value = String(t.toFixed(2));
            metaEl.textContent = `${ch ? ch.name : '-'} | ${t.toFixed(2)}s / ${config.duration.toFixed(1)}s`;
          }
        } catch (err) {
          showError(err);
        }
      }

      // Interactive playback loop (only when not in headless render mode)
      function tick(now) {
        if (isPlaying) {
          const dt = (now - lastPerf) / 1000;
          lastPerf = now;
          if (audioEl.src && !audioEl.paused) {
            currentT = audioEl.currentTime;
          } else {
            currentT += dt;
          }
          if (currentT >= config.duration) {
            currentT = 0;
            isPlaying = false;
            btnPlay.textContent = '▶ Play';
            if (audioEl.src) audioEl.pause();
          }
          renderAtTime(p, currentT);
        }
        requestAnimationFrame(tick);
      }

      if (!RENDER_MODE) {
        btnPlay.onclick = () => {
          isPlaying = !isPlaying;
          btnPlay.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
          lastPerf = performance.now();
          if (audioEl.src) {
            if (isPlaying) {
              audioEl.currentTime = currentT;
              audioEl.play().catch(() => {});
            } else {
              audioEl.pause();
            }
          }
        };
        btnPrev.onclick = () => {
          currentT = Math.max(0, currentT - 1);
          if (audioEl.src) audioEl.currentTime = currentT;
          renderAtTime(p, currentT);
        };
        btnNext.onclick = () => {
          currentT = Math.min(config.duration, currentT + 1);
          if (audioEl.src) audioEl.currentTime = currentT;
          renderAtTime(p, currentT);
        };
        scrubber.oninput = () => {
          currentT = Number(scrubber.value);
          if (audioEl.src) audioEl.currentTime = currentT;
          renderAtTime(p, currentT);
        };
        window.addEventListener('keydown', (e) => {
          if (e.code === 'Space') {
            e.preventDefault();
            btnPlay.click();
          } else if (e.code === 'ArrowLeft') {
            currentT = Math.max(0, currentT - 1 / config.fps);
            renderAtTime(p, currentT);
          } else if (e.code === 'ArrowRight') {
            currentT = Math.min(config.duration, currentT + 1 / config.fps);
            renderAtTime(p, currentT);
          }
        });
        requestAnimationFrame(tick);
      }
    };

    new window.p5(sketch);
  } catch (err) {
    showError(err);
  }
}

boot();
