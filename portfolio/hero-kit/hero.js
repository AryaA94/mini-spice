// The effect ladder: a hero that starts clean and gains its effects one at a time, each on top of the last.
//
// An effect is { name, dur, ease, apply(p) }: apply(0) is the page before it, apply(1) the page after it, anything
// between is the move. State n is the clean page plus the first n effects:
//
//   const hero = createHero([clouds, parallax, rays]);
//   await ready(); hero.play();   // the visitor's view: the clean page, then each step once, in order, then it stays
//   hero.to(2)                    // plays the steps up to the 2nd, one after another
//   hero.set(3)                   // jumps straight there; ?state=3 in the URL does the same (and stops play()), keys 0-9 too
//
// Everything runs on requestAnimationFrame and performance.now, so a screen recorder with a virtual clock records it
// frame-exact. The page calls ready() once its fonts, images and shaders are in; it sets window.__ready.

export const ease = {
  linear: (u) => u,
  out: (u) => 1 - (1 - u) ** 3,
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2),
  snappy: bezier(0.32, 0.72, 0, 1),   // fast off the mark, long soft landing: things that arrive
  soft: bezier(0.45, 0, 0.2, 1),      // light and colour, which shouldn't snap
  swift: bezier(0.2, 0.8, 0.2, 1),    // moves of 0.3 to 0.5 s
};

export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(d) < 1e-6) break;
      t -= (X(t) - x) / d;
    }
    return Y(Math.min(1, Math.max(0, t)));
  };
}

export const lerp = (a, b, p) => a + (b - a) * p;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
// a sub-range of a move: part(p, 0.2, 0.8) runs 0..1 while p runs 0.2..0.8
export const part = (p, a, b) => clamp01((p - a) / (b - a));

export function animate(dur, fn, e = ease.snappy) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const u = Math.min(1, (now - t0) / (dur * 1000));
      fn(e(u), u);
      if (u < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}

// prefers-reduced-motion: the page opens on its final state and nothing on it moves (play() jumps, paper.js freezes
// its shaders, follower() holds the centre; pages freeze anything else that drifts, such as Canvas UI's clouds)
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const wait = (s) => animate(s, () => {}, ease.linear);   // on the animation clock, so a recorder can drive it

export function createHero(effects, { onState, keys = true } = {}) {
  let state = 0;          // steps finished
  let gen = 0;            // set() bumps it, so a jump cancels every move still queued or running
  let queue = Promise.resolve();
  for (const fx of effects) fx.apply(0);
  const mark = (n) => { document.documentElement.dataset.state = n; onState && onState(n); };
  const q = new URLSearchParams(location.search);
  const hero = {
    effects,
    get state() { return state; },
    // jump straight to state n, with no motion
    set(n) {
      gen += 1;
      queue = Promise.resolve();
      for (let i = effects.length - 1; i >= n; i--) effects[i].apply(0);
      for (let i = 0; i < n; i++) effects[i].apply(1);
      state = n;
      delete document.documentElement.dataset.moving;
      mark(n);
    },
    // play the steps still to come, one after another (gap: seconds between them); queues behind a move in progress
    to(n, { gap = 0, speed = 1 } = {}) {
      if (n < state) { hero.set(n); return Promise.resolve(); }
      const g = gen;
      queue = queue.then(async () => {
        while (state < n && g === gen) {
          const fx = effects[state];
          document.documentElement.dataset.moving = fx.name;
          await animate(fx.dur / speed, (p, u) => { if (g === gen) fx.apply(p, u); }, fx.ease || ease.snappy);
          if (g !== gen) return;
          state += 1;
          mark(state);
          fx.done && fx.done();
          if (state < n && gap) await wait(gap);
        }
        if (g === gen) delete document.documentElement.dataset.moving;
      });
      return queue;
    },
    // what a visitor sees: the clean page for `delay` s, then every step once, in order, `gap` s apart, ending on the
    // final state. With ?state=n it does nothing (renders and checks hold a state); with reduced motion it jumps to the end
    play({ delay = 0.8, gap = 0.9 } = {}) {
      if (q.has('state')) return Promise.resolve();
      if (reducedMotion) { hero.set(effects.length); return Promise.resolve(); }
      const g = gen;
      return wait(delay).then(() => (g === gen ? hero.to(effects.length, { gap }) : null));
    },
  };
  window.hero = hero;
  if (keys) addEventListener('keydown', (e) => {
    if (/^[0-9]$/.test(e.key) && +e.key <= effects.length) (+e.key > state ? hero.to(+e.key, { gap: 0.3 }) : hero.set(+e.key));
  });
  if (q.has('state')) hero.set(+q.get('state'));
  else mark(0);
  // ?hide=.ui,#photo hides layers, to look at one part on its own
  for (const sel of (q.get('hide') || '').split(',').filter(Boolean)) document.querySelectorAll(sel).forEach((e) => { e.style.visibility = 'hidden'; });
  return hero;
}

// Wait for fonts, every <img> and any extra promises, then two frames so the shaders have drawn.
export async function ready(extra = []) {
  await document.fonts.ready;
  await Promise.all([...document.images].map((im) => (im.complete ? 0 : im.decode().catch(() => 0))));
  await Promise.all(extra);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  window.__ready = true;
}

// Uncovers el with a soft-edged circle growing from a light source. x, y are fractions of el's box (0..1, may lie
// outside it); soft is the edge in px. p 0: hidden, p 1: all of it.
export function bloom(el, x, y, p, soft = 260) {
  if (p <= 0) { el.style.opacity = '0'; return; }
  el.style.opacity = '';
  if (p >= 1) { el.style.maskImage = el.style.webkitMaskImage = 'none'; return; }
  const { width: w, height: h } = el.getBoundingClientRect();
  const far = Math.hypot(Math.max(x, 1 - x) * w, Math.max(y, 1 - y) * h) + soft;
  const r = p * far;
  const m = `radial-gradient(circle at ${x * 100}% ${y * 100}%, #000 ${Math.max(0, r - soft)}px, transparent ${r}px)`;
  el.style.maskImage = el.style.webkitMaskImage = m;
}

// Uncovers el with a straight soft edge moving across it. angle in degrees: 0 left to right, 90 top to bottom.
export function wipe(el, angle, p, soft = 18) {
  if (p <= 0) { el.style.opacity = '0'; return; }
  el.style.opacity = '';
  if (p >= 1) { el.style.maskImage = el.style.webkitMaskImage = 'none'; return; }
  const a = lerp(-soft, 100, p);
  const m = `linear-gradient(${angle + 90}deg, #000 ${a}%, transparent ${a + soft}%)`;
  el.style.maskImage = el.style.webkitMaskImage = m;
}

// The pointer, followed like a hand: x and y in -1..1 across el, eased toward the pointer (lag: higher is quicker).
// With no hover pointer (phones), or when nothing has moved yet, it sways in a slow figure of eight, so depth still
// reads on a phone. prefers-reduced-motion holds it at the centre. ?px=0.4&py=-0.2 pins it; with ?state=n it starts
// at `pose` (the stills' pointer) and doesn't sway.
export function follower(el, { lag = 9, sway = 0.6, period = 7, pose = [0.5, -0.3] } = {}) {
  const q = new URLSearchParams(location.search);
  const still = reducedMotion;
  const touch = matchMedia('(hover: none)').matches;
  const f = { x: 0, y: 0, tx: 0, ty: 0, pinned: q.has('px'), moved: q.has('state') };
  if (f.pinned) { f.x = f.tx = +q.get('px'); f.y = f.ty = +(q.get('py') || 0); }
  else if (q.has('state')) { [f.x, f.y] = [f.tx, f.ty] = pose; }
  addEventListener('pointermove', (e) => {
    if (f.pinned || still || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    f.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    f.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    f.moved = true;
  });
  let last = performance.now();
  const t0 = last;
  f.tick = (now = performance.now()) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!f.pinned && !still && !q.has('state') && (touch || !f.moved)) {
      const t = ((now - t0) / 1000) * (2 * Math.PI / period);
      f.tx = sway * Math.sin(t); f.ty = sway * 0.5 * Math.sin(2 * t);
    }
    const k = 1 - Math.exp(-dt * lag);
    f.x += (f.tx - f.x) * k; f.y += (f.ty - f.y) * k;
    return f;
  };
  return f;
}

// One requestAnimationFrame loop for the page: fn(now) every frame.
export function loop(fn) {
  const step = (now) => { fn(now); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
