# Animation Guide (Deterministic p5.js + p5.brush)

Every chapter file (`ch/chXX.js`) exports `export function draw(ctx)`.
Also follow root `VISUAL_CRAFT_GUIDE.md` for framing, camera motion, expressions, parallax, and transitions.

## Golden Rules
1. **Pure function of time (`ctx.t`, `ctx.localT`, `ctx.progress`)**:
   - NEVER store frame-to-frame mutable state (no `x += 1`, no `Date.now()`, no `Math.random()`).
   - Use `ctx.utils.createRng(seed)` for deterministic pseudo-random numbers.
   - Use `ctx.utils.easeOutCubic`, `easeInOutCubic`, `smoothstep`, `lerp`, `clamp` for motion.
2. **Coordinate System**:
   - Origin `(0, 0)` is top-left; canvas size is `ctx.width` × `ctx.height`.
   - Always position elements using fractions of `ctx.width` / `ctx.height` so previews at 1280×720 match final 1920×1080 renders!
3. **p5.brush Best Practices & Performance**:
   - Always call `brush.noFill()` or `brush.noStroke()` when switching between washes and line strokes.
   - Reserve `brush.fill(...)` + `brush.bleed(...)` for **large painterly washes** (3–8 per frame). For many small particles, stars, or petals, use lightweight `p.circle` / `p.ellipse` or ink strokes (`brush.set('HB', ...)`) so headless rendering stays fast.
   - Keep polygon vertex counts moderate for smooth rendering speed.
4. **Visual Verification Loop**:
   - After editing a chapter, run `npm run check -- <slug>` and render key timestamps (`npm run render -- --project <slug> --preview-t <sec>`) or preview live in `npm run dev -- <slug>` before moving on.
