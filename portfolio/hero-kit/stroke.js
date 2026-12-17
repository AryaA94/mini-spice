// Brush stroke: a picture of brushwork laid in one move along its own path, and kept. With a brush, the brush paints it:
// its tip rides the front of the ink, smeared by its own speed while it moves and sharp at rest, and it lifts off and
// rests by the stroke's dry end.
//
//   const s = await brushStroke(el, {
//     ink: 'img/stroke.webp',            // the stroke on nothing, from scripts/stroke_prep.py
//     path: json.path,                   // stroke_prep.py's path: { circle: {...} }, { line: [...] } or { d: '...' }
//     box: [x, y, w],                    // where the ink picture sits in el: left, top, width (css px), or (W, H) => [...]
//     rotate: 0,                         // degrees, about the picture's centre
//     brush: { src: 'img/brush.webp', tip: [x, y], height: 560, poised: [x, y], rest: [24, -20] },
//   });
//   s.set(p);                            // 0..1 of the move: 0 nothing laid (brush poised), 1 all of it (brush at rest)
//
// path coordinates are in the ink picture's own px; brush.tip is the bristles' point in the brush picture's px;
// poised (el px) is where the brush hangs before the move (leave it out and the brush flies in from `from`). box,
// brush.height and brush.poised may be functions of el's width and height, so the stroke follows a layout that changes.
import { lerp, ease } from './hero.js';

function load(src) { const im = new Image(); im.src = src; return im.decode().then(() => im); }

// points along the path, about 2 px apart in the picture, with the length run so far
function sample(path, iw, ih) {
  const pts = [];
  if (path.circle) {
    const { centre, r, start, sweep } = path.circle;               // fractions of the picture; degrees clockwise from 12
    const cx = centre[0] * iw, cy = centre[1] * ih, R = r * iw;
    const n = Math.max(16, Math.ceil(R * Math.abs(sweep) * Math.PI / 180 / 2));   // a negative sweep runs anticlockwise
    for (let i = 0; i <= n; i++) {
      const a = (start + sweep * i / n) * Math.PI / 180;
      pts.push([cx + R * Math.sin(a), cy - R * Math.cos(a)]);
    }
  } else if (path.line) {
    const [[x0, y0], [x1, y1]] = path.line.map(([x, y]) => [x * iw, y * ih]);
    const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
    for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]);
  } else if (path.d) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
    const pe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    pe.setAttribute('d', path.d); svg.append(pe); document.body.append(svg);
    const L = pe.getTotalLength(), n = Math.max(2, Math.ceil(L / 2));
    for (let i = 0; i <= n; i++) { const q = pe.getPointAtLength(L * i / n); pts.push([q.x, q.y]); }
    svg.remove();
  } else throw new Error('stroke.js: path needs circle, line or d');
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, len, total: len[len.length - 1] };
}

function extend(s, ext) {
  const [a, b] = [s.pts[0], s.pts[1]], [y, z] = [s.pts[s.pts.length - 2], s.pts[s.pts.length - 1]];
  const u = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
  const t0 = u(a, b), t1 = u(y, z);
  const pts = [[a[0] - t0[0] * ext, a[1] - t0[1] * ext], ...s.pts, [z[0] + t1[0] * ext, z[1] + t1[1] * ext]];
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, len, total: len[len.length - 1] };
}

function at(s, L) {                                                 // the point at length L, and the way the path runs
  let i = 1;
  while (i < s.len.length - 1 && s.len[i] < L) i++;
  const a = s.pts[i - 1], b = s.pts[i], seg = s.len[i] - s.len[i - 1] || 1, u = Math.min(1, Math.max(0, (L - s.len[i - 1]) / seg));
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), dx: (b[0] - a[0]) / seg, dy: (b[1] - a[1]) / seg };
}

export async function brushStroke(el, opts) {
  const o = { rotate: 0, width: null, pace: (u) => u + 0.075 * Math.sin(2 * Math.PI * u), down: 0.16, up: 0.84, ...opts };
  const ink = await load(o.ink);
  const iw = ink.naturalWidth, ih = ink.naturalHeight;
  // the reveal: 1.3 times the stroke at its widest, so all the ink either side of the path shows behind the brush
  const reveal = 1.3 * ((o.path.width ?? o.width) ? (o.path.width ?? o.width) * iw : estimateWidth(ink));
  // the path runs on past both ends by half the reveal, so the ragged ink before the start and after the dry end is
  // laid with the rest and nothing pops in when the move ends
  const S = extend(sample(o.path, iw, ih), reveal / 2);
  const brushIm = o.brush ? await load(o.brush.src) : null;
  const mk = () => { const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none'; return c; };
  const inkCv = mk(), brushCv = mk(), tmp = document.createElement('canvas');
  inkCv.className = 'ink'; brushCv.className = 'brush';
  el.append(inkCv, brushCv);
  let dpr = 1, W = 0, H = 0, last = null, lastP = 0;

  // picture px -> el px
  const val = (v) => (typeof v === 'function' ? v(W, H) : v);
  const box = () => val(o.box);
  const k = () => box()[2] / iw;
  const toEl = (x, y) => {
    const b = box(), s = k(), cx = iw / 2, cy = ih / 2, a = o.rotate * Math.PI / 180;
    const dx = (x - cx) * s, dy = (y - cy) * s;
    return [b[0] + cx * s + dx * Math.cos(a) - dy * Math.sin(a), b[1] + cy * s + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const place = (c) => {                                              // a context drawing in picture px
    const b = box(), s = k(), a = o.rotate * Math.PI / 180;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.translate(b[0] + iw * s / 2, b[1] + ih * s / 2); c.rotate(a); c.scale(s, s); c.translate(-iw / 2, -ih / 2);
  };
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = el.clientWidth; H = el.clientHeight;
    for (const c of [inkCv, brushCv, tmp]) { c.width = Math.max(1, Math.round(W * dpr)); c.height = Math.max(1, Math.round(H * dpr)); }
  };

  const layInk = (L) => {
    const c = inkCv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, inkCv.width, inkCv.height);
    if (L <= 0) return;
    place(c);
    if (L >= S.total) { c.drawImage(ink, 0, 0); return; }
    c.beginPath(); c.moveTo(...S.pts[0]);
    for (let i = 1; i < S.pts.length && S.len[i] <= L; i++) c.lineTo(...S.pts[i]);
    const e = at(S, L); c.lineTo(e.x, e.y);
    // butt caps: the ink's front is a clean cut where the brush is
    c.lineWidth = reveal; c.lineCap = 'butt'; c.lineJoin = 'round'; c.strokeStyle = '#000'; c.stroke();
    c.globalCompositeOperation = 'source-in'; c.drawImage(ink, 0, 0); c.globalCompositeOperation = 'source-over';
  };

  const B = o.brush && { tip: [0, 0], height: 520, rest: [24, -20], keep: 0.35, max: 420, from: null, ...o.brush };
  const drawBrush = (pt, dir, blur) => {
    const c = brushCv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, brushCv.width, brushCv.height);
    if (!pt) return;
    const h = val(B.height), s = h / brushIm.naturalHeight, w = brushIm.naturalWidth * s;
    const x0 = pt[0] - B.tip[0] * s, y0 = pt[1] - B.tip[1] * s;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (blur < 1) { c.drawImage(brushIm, x0, y0, w, h); return; }
    // the smear: the brush where it was over the last stretch of the move, averaged (added at 1/n each), then the
    // sharp brush on top at `keep`, so it reads as a fast hand and not as a ghost
    const t = tmp.getContext('2d');
    t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, tmp.width, tmp.height);
    t.setTransform(dpr, 0, 0, dpr, 0, 0); t.globalCompositeOperation = 'lighter';
    const n = 14; t.globalAlpha = 1 / n;
    for (let i = 0; i < n; i++) { const d = lerp(-0.5, 1, i / (n - 1)) * blur; t.drawImage(brushIm, x0 - dir[0] * d, y0 - dir[1] * d, w, h); }
    t.globalAlpha = 1; t.globalCompositeOperation = 'source-over';
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tmp, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = B.keep; c.drawImage(brushIm, x0, y0, w, h); c.globalAlpha = 1;
  };

  const startPt = () => { const a = at(S, 0); return toEl(a.x, a.y); };
  const endPt = () => { const a = at(S, S.total); const p = toEl(a.x, a.y); return [p[0] + B.rest[0], p[1] + B.rest[1]]; };
  const poised = () => val(B.poised) || val(B.from) || [W + val(B.height), -val(B.height)];

  const api = {
    canvas: inkCv, brushCanvas: brushCv,
    set(p) {
      lastP = p;
      if (!B) { layInk(S.total * Math.min(1, Math.max(0, o.pace(p)))); return; }
      let pt, L;
      if (p <= 0) { pt = val(B.poised) || null; L = 0; }
      else if (p >= 1) { pt = endPt(); L = S.total; }
      else if (p < o.down) {                                             // to the stroke's start, in a low arc
        const u = ease.inOut(p / o.down), a = poised(), b = startPt(), lift = Math.sin(Math.PI * u) * 40;
        pt = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - lift]; L = 0;
      } else if (p < o.up) {                                             // the stroke
        L = S.total * Math.min(1, Math.max(0, o.pace((p - o.down) / (o.up - o.down))));
        const e = at(S, L); pt = toEl(e.x, e.y);
      } else {                                                           // lifts off the dry end and rests by it
        const u = ease.out((p - o.up) / (1 - o.up)), a = at(S, S.total), b = toEl(a.x, a.y), c = endPt();
        pt = [lerp(b[0], c[0], u), lerp(b[1], c[1], u)]; L = S.total;
      }
      layInk(L);
      let blur = 0, dir = [1, 0];
      if (last && pt && last.pt && p > 0 && p < 1 && Math.abs(p - last.p) > 1e-5) {
        const d = [pt[0] - last.pt[0], pt[1] - last.pt[1]], dist = Math.hypot(...d);
        if (dist > 0.5) { blur = Math.min(B.max, dist / Math.abs(p - last.p) * 0.05); dir = [d[0] / dist, d[1] / dist]; }
      }
      drawBrush(pt, dir, blur);
      last = { p, pt };
    },
  };
  resize(); api.set(0);
  new ResizeObserver(() => requestAnimationFrame(() => { resize(); last = null; api.set(lastP); })).observe(el);
  return api;
}

// the stroke's thickness at its widest (twice the deepest point inside the ink, by a chamfer distance transform), in the
// picture's px: the reveal has to be wider than this. stroke_prep.py measures it too (`width`), and that wins.
function estimateWidth(im) {
  const s = Math.min(1, 512 / Math.max(im.naturalWidth, im.naturalHeight));
  const w = Math.round(im.naturalWidth * s), h = Math.round(im.naturalHeight * s);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
  const a = x.getImageData(0, 0, w, h).data, D = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) D[i] = a[i * 4 + 3] > 60 ? 1e9 : 0;
  const pass = (y0, y1, dy, x0, x1, dx) => {
    for (let y = y0; y !== y1; y += dy) for (let xx = x0; xx !== x1; xx += dx) {
      const i = y * w + xx; if (!D[i]) continue;
      const nb = [[-dx, 0, 1], [0, -dy, 1], [-dx, -dy, 1.4142], [dx, -dy, 1.4142]];
      for (const [ox, oy, cost] of nb) {
        const X = xx + ox, Y = y + oy;
        D[i] = Math.min(D[i], X < 0 || X >= w || Y < 0 || Y >= h ? cost : D[Y * w + X] + cost);
      }
    }
  };
  pass(0, h, 1, 0, w, 1); pass(h - 1, -1, -1, w - 1, -1, -1);
  let m = 0; for (let i = 0; i < w * h; i++) if (D[i] < 1e8) m = Math.max(m, D[i]);
  return Math.max(8, 2 * m / s);
}
