(() => {
  "use strict";
  const { $, $$, h, reduce, cssVar } = window.AA;

  /* ---------- shared ---------- */
  function fit(cv) {
    const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, ht = cv.clientHeight;
    if (!w || !ht) return null;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(ht * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(ht * dpr); }
    const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h: ht };
  }
  const colors = () => ({ grid: cssVar("--plot-grid"), ink: cssVar("--plot-ink"), dim: cssVar("--ink-3"), acc: cssVar("--acc"), ok: cssVar("--ok"), warn: cssVar("--warn") });
  const dl = (rows) => rows.map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v)));
  const si = (v, unit) => {
    const p = [[1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
    for (const [m, s] of p) if (Math.abs(v) >= m * .9995) return +(v / m).toPrecision(3) + " " + s + unit;
    return +(v / 1e-12).toPrecision(3) + " p" + unit;
  };

  /* ---------- tabs ---------- */
  const tabs = $$('[role="tab"]'), panes = { spice: $("#pane-spice"), path: $("#pane-path"), rc: $("#pane-rc"), cube: $("#pane-cube") };
  const inits = {};
  function openTab(name, focus) {
    try { localStorage.setItem("aa-lab-tab", name); } catch (e) {}
    tabs.forEach((t) => { const on = t.id === "tab-" + name; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    for (const k in panes) panes[k].hidden = k !== name;
    if (!inits[name]) { inits[name] = true; init[name](); }
    redraw[name] && redraw[name]();
    cubeRun(name === "cube");
  }
  window.AA.openTab = (n) => { openTab(n); location.hash = "lab"; };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => openTab(t.id.slice(4)));
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      e.preventDefault(); openTab(tabs[(i + d + tabs.length) % tabs.length].id.slice(4), true);
    });
  });
  const redraw = {}, init = {};
  const current = () => (tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0]).id.slice(4);
  const again = () => redraw[current()] && redraw[current()]();
  window.addEventListener("resize", again);
  window.addEventListener("aa-theme", again);
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", again);

  /* =================== 0. circuit solver (a tiny take on mini-spice) =================== */
  const NETS = {
    "RC low-pass, 5 V step": "* A 5 V step into R and C\nV1 in 0 5\nR1 in out 1k\nC1 out 0 1u\n.tran 20u 5m",
    "RLC ringing": "* Underdamped series RLC\nV1 in 0 5\nR1 in a 10\nL1 a out 1m\nC1 out 0 1u\n.tran 2u 1m",
    "Low-pass on a 1 kHz sine": "* fc is about 1.6 kHz\nV1 in 0 SIN(0 5 1k)\nR1 in out 1k\nC1 out 0 100n\n.tran 10u 5m",
    "Voltage divider": "* out = 5 V x 2k / (1k + 2k)\nV1 in 0 5\nR1 in out 1k\nR2 out 0 2k\n.tran 10u 1m",
  };
  const num = (t) => { const m = String(t).trim().toLowerCase().match(/^(-?\d*\.?\d+(?:e[-+]?\d+)?)(meg|g|k|m|u|n|p|f)?[a-z]*$/); if (!m) throw new Error("Can't read the value '" + t + "'."); return +m[1] * ({ g: 1e9, meg: 1e6, k: 1e3, m: 1e-3, u: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 }[m[2]] || 1); };
  function levd(a, b) { const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; }
  const bad = (msg, line, fix) => Object.assign(new Error((line ? "Line " + line + ": " : "") + msg), { line, fix });
  function simulate(text) {
    const els = [], nodes = new Map([["0", 0], ["gnd", 0]]); let step = 0, stop = 0;
    const node = (n) => { n = n.toLowerCase(); if (!nodes.has(n)) nodes.set(n, nodes.size - 1); return nodes.get(n); };
    let ln = 0;
    for (const raw of text.split(/\r?\n/)) {
      ln++; const line = raw.replace(/;.*$/, "").trim(); if (!line || line[0] === "*") continue;
      if (line[0] === ".") { const t = line.split(/\s+/); const d = t[0].toLowerCase(); if (d === ".tran") { if (t.length < 3) throw bad(".tran needs a step and a stop time, like  .tran 10u 5m", ln); try { step = num(t[1]); stop = num(t[2]); } catch (e) { throw bad(e.message, ln); } } else if (d !== ".end") { const fixTo = levd(d, ".tran") <= 2 ? ".tran" : null; throw bad(fixTo ? "Unknown directive " + t[0] + ". Did you mean .tran?" : "Only .tran is supported here (" + t[0] + ").", ln, fixTo && { line: ln, from: t[0], to: fixTo }); } continue; }
      const t = line.split(/\s+/), kind = t[0][0].toUpperCase();
      if (!"RCLVI".includes(kind)) throw bad("Unknown element '" + t[0] + "'. Use R, C, L, V or I.", ln);
      if (t.length < 4) throw bad("'" + t[0] + "' needs two nodes and a value, like  " + t[0] + " in out 1k", ln);
      const e = { name: t[0], kind, a: node(t[1]), b: node(t[2]) }, rest = t.slice(3).join(" ");
      try {
      const sin = rest.match(/^sin\(\s*([^)]*)\)/i);
      if (sin && (kind === "V" || kind === "I")) { const p = sin[1].split(/[\s,]+/).map(num); if (p.length < 3) throw new Error("SIN needs offset, amplitude and frequency."); e.fn = (tt) => p[0] + p[1] * Math.sin(2 * Math.PI * p[2] * tt); }
      else { e.v = num(t[3]); e.fn = () => e.v; }
      if ((kind === "R" || kind === "C" || kind === "L") && !(e.v > 0)) throw new Error(t[0] + " must be positive.");
      els.push(e);
      } catch (err) { throw err.line ? err : bad(err.message, ln); }
    }
    if (!els.length) throw new Error("Add some elements to the netlist.");
    if (!(step > 0) || !(stop > 0)) throw new Error("Add a line like  .tran 10u 5m  (step, stop time).");
    if (stop / step > 4000) step = stop / 4000;
    const nn = nodes.size - 2 + (nodes.has("gnd") ? 0 : 0); // node count excluding ground
    const names = [...nodes.entries()].filter(([n, i]) => i > 0 && n !== "gnd").sort((x, y) => x[1] - y[1]).map(([n]) => n);
    const N = names.length; let br = 0; for (const e of els) if (e.kind === "V" || e.kind === "L") e.k = N + br++;
    const M = N + br, steps = Math.round(stop / step), hh = step;
    let x = new Array(M).fill(0); const T = [0], V = names.map(() => [0]);
    for (let n = 1; n <= steps; n++) {
      const t = n * hh, A = Array.from({ length: M }, () => new Array(M + 1).fill(0));
      const add = (r, c, v) => { if (r >= 0 && c >= 0) A[r][c] += v; }, rhs = (r, v) => { if (r >= 0) A[r][M] += v; };
      for (const e of els) {
        const a = e.a - 1, b = e.b - 1, va = a >= 0 ? x[a] : 0, vb = b >= 0 ? x[b] : 0;
        if (e.kind === "R") { const g = 1 / e.v; add(a, a, g); add(b, b, g); add(a, b, -g); add(b, a, -g); }
        else if (e.kind === "C") { const g = e.v / hh, ie = g * (va - vb); add(a, a, g); add(b, b, g); add(a, b, -g); add(b, a, -g); rhs(a, ie); rhs(b, -ie); }
        else if (e.kind === "I") { const i = e.fn(t); rhs(a, -i); rhs(b, i); }
        else if (e.kind === "V") { add(a, e.k, 1); add(b, e.k, -1); add(e.k, a, 1); add(e.k, b, -1); A[e.k][M] += e.fn(t); }
        else { add(a, e.k, 1); add(b, e.k, -1); add(e.k, a, 1); add(e.k, b, -1); add(e.k, e.k, -e.v / hh); A[e.k][M] += -(e.v / hh) * x[e.k]; }
      }
      for (let c = 0; c < M; c++) { // Gaussian elimination, partial pivoting
        let p = c; for (let r = c + 1; r < M; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
        if (Math.abs(A[p][c]) < 1e-18) throw new Error("The circuit can't be solved. Check that every node has a path to ground (0).");
        [A[c], A[p]] = [A[p], A[c]];
        for (let r = c + 1; r < M; r++) { const f = A[r][c] / A[c][c]; if (f) for (let k = c; k <= M; k++) A[r][k] -= f * A[c][k]; }
      }
      const nx = new Array(M).fill(0);
      for (let r = M - 1; r >= 0; r--) { let sum = A[r][M]; for (let k = r + 1; k < M; k++) sum -= A[r][k] * nx[k]; nx[r] = sum / A[r][r]; }
      x = nx; T.push(t); for (let i = 0; i < N; i++) V[i].push(x[i]);
    }
    return { T, V, names, stop };
  }
  const TRACE = ["#c4b0ff", "#5fd3a2", "#f0b35c", "#6fb7ff", "#ff8fb1", "#e6e1f5"];
  init.spice = () => {
    const sel = $("#sp-ex"), src = $("#sp-src"), cv = $("#sp-cv"); let res = null, hover = null;
    Object.keys(NETS).forEach((n) => sel.append(h("option", { value: n }, n)));
    src.value = NETS[sel.value];
    function run() {
      try { res = simulate(src.value); $("#sp-warn").replaceChildren(); }
      catch (e) {
        res = null; const w = $("#sp-warn"); w.replaceChildren(e.message);
        if (e.line) { w.append(" ", h("button", { type: "button", class: "linkbtn", onclick: () => { const ls = src.value.split("\n"); let pos = 0; for (let i = 0; i < e.line - 1; i++) pos += ls[i].length + 1; src.focus(); src.setSelectionRange(pos, pos + ls[e.line - 1].length); } }, "Show line")); }
        if (e.fix) w.append(" ", h("button", { type: "button", class: "linkbtn", onclick: () => { const ls = src.value.split("\n"); ls[e.fix.line - 1] = ls[e.fix.line - 1].replace(e.fix.from, e.fix.to); src.value = ls.join("\n"); run(); } }, "Fix it"));
      }
      if (res) {
        $("#sp-legend").replaceChildren(...res.names.map((n, i) => h("span", {}, h("i", { style: "background:" + TRACE[i % TRACE.length] }), "v(" + n + ")")));
        $("#sp-stats").replaceChildren(...dl(res.names.slice(0, 4).map((n, i) => ["v(" + n + ") at end", si(res.V[i][res.V[i].length - 1], "V")]).concat([["Run time", si(res.stop, "s")]])));
      }
      draw();
    }
    function draw() {
      const f = fit(cv); if (!f) return; const { ctx, w, h: ht } = f, c = colors(); ctx.clearRect(0, 0, w, ht);
      if (!res) return;
      let lo = 0, hi = 0; for (const v of res.V) for (const y of v) { if (y < lo) lo = y; if (y > hi) hi = y; }
      if (hi - lo < 1e-9) hi = lo + 1; const padv = (hi - lo) * .08; lo = lo < 0 ? lo - padv : 0; hi += padv;
      const L = 50, Rr = 12, T0 = 14, B = 26, pw = w - L - Rr, ph = ht - T0 - B, X = (t) => L + (t / res.stop) * pw, Y = (v) => T0 + ((hi - v) / (hi - lo)) * ph;
      ctx.font = "10.5px " + cssVar("--mono"); ctx.lineWidth = 1; ctx.strokeStyle = c.grid; ctx.fillStyle = c.dim; ctx.beginPath();
      for (let i = 0; i <= 5; i++) { const x = Math.round(L + pw * i / 5) + .5; ctx.moveTo(x, T0); ctx.lineTo(x, T0 + ph); ctx.fillText(si(res.stop * i / 5, "s"), x - 14, ht - 8); }
      for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4, y = Math.round(Y(v)) + .5; ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.fillText(+v.toPrecision(2) + " V", 4, y + 4); }
      ctx.stroke();
      res.V.forEach((v, i) => { ctx.strokeStyle = TRACE[i % TRACE.length]; ctx.lineWidth = 2; ctx.beginPath(); const st = Math.max(1, Math.floor(v.length / pw)); for (let k = 0; k < v.length; k += st) { const x = X(res.T[k]), y = Y(v[k]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); });
      if (hover != null) {
        const k = Math.max(0, Math.min(res.T.length - 1, Math.round(hover * (res.T.length - 1)))), x = X(res.T[k]);
        ctx.strokeStyle = c.dim; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x, T0); ctx.lineTo(x, T0 + ph); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = c.ink; const parts = ["t = " + si(res.T[k], "s")].concat(res.names.slice(0, 4).map((n, i) => "v(" + n + ") = " + si(res.V[i][k], "V")));
        const bx = Math.min(x + 10, w - 150); parts.forEach((p, i) => ctx.fillText(p, bx, T0 + 12 + i * 14));
      }
    }
    sel.addEventListener("change", () => { src.value = NETS[sel.value]; run(); });
    src.addEventListener("input", run);
    cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); hover = Math.max(0, Math.min(1, (e.clientX - r.left - 50) / (r.width - 62))); draw(); });
    cv.addEventListener("pointerleave", () => { hover = null; draw(); });
    redraw.spice = draw; run();
  };

  /* =================== 1. toolpath viewer =================== */
  const EXAMPLES = {
    "Rectangle and circle": `G21 G90
G0 Z5
G0 X10 Y10
G1 Z-1 F150
G1 X90 Y10 F600
G1 X90 Y60
G1 X10 Y60
G1 X10 Y10
G0 Z5
G0 X50 Y35
G1 Z-1 F150
G1 X65 Y35 F600
G2 X65 Y35 I-15 J0
G0 Z5
G0 X0 Y0`,
    "Rounded slot": `G21 G90
G0 Z5
G0 X20 Y20
G1 Z-1 F150
G1 X80 Y20 F500
G3 X80 Y40 I0 J10
G1 X20 Y40
G3 X20 Y20 I0 J-10
G0 Z5
G0 X0 Y0`,
    "Drill pattern": `G21 G90
G0 Z5
G0 X15 Y15
G1 Z-3 F80
G0 Z5
G0 X45 Y15
G1 Z-3 F80
G0 Z5
G0 X75 Y15
G1 Z-3 F80
G0 Z5
G0 X75 Y45
G1 Z-3 F80
G0 Z5
G0 X45 Y45
G1 Z-3 F80
G0 Z5
G0 X15 Y45
G1 Z-3 F80
G0 Z5
G0 X0 Y0`,
  };
  const RAPID = 5000; // mm/min, assumed

  function parseG(src) {
    const warns = [], segs = [], marks = [];
    let x = 0, y = 0, z = 5, f = 300, mode = 0, k = 1, lineNo = 0;
    const SUPPORTED = new Set([0, 1, 2, 3, 17, 20, 21, 90, 94, 54, 40, 49, 80]);
    for (const raw of src.split(/\r?\n/)) {
      lineNo++;
      const line = raw.replace(/\([^)]*\)/g, "").replace(/;.*$/, "").toUpperCase();
      const w = {}; const gs = [];
      for (const m of line.matchAll(/([A-Z])\s*(-?\d*\.?\d+)/g)) { if (m[1] === "G") gs.push(+m[2]); else w[m[1]] = +m[2]; }
      for (const g of gs) {
        if (g === 20) k = 25.4; else if (g === 21) k = 1;
        else if (g === 91) warns.push("Line " + lineNo + ": G91 (relative) is not supported here, treated as absolute.");
        else if (g === 0 || g === 1 || g === 2 || g === 3) mode = g;
        else if (!SUPPORTED.has(g)) warns.push("Line " + lineNo + ": G" + g + " is not supported here, ignored.");
      }
      if (w.F != null) f = w.F * k;
      const hasMove = w.X != null || w.Y != null || w.Z != null;
      if (!hasMove || !(gs.some((g) => g <= 3) || mode >= 0)) continue;
      if (!gs.length && !hasMove) continue;
      const nx = w.X != null ? w.X * k : x, ny = w.Y != null ? w.Y * k : y, nz = w.Z != null ? w.Z * k : z;
      const type = mode === 0 ? "rapid" : nz <= 0 ? "cut" : "air";
      const feed = mode === 0 ? RAPID : Math.max(1, f);
      const add = (ax, ay, bx, by, len3, t) => { segs.push({ x0: ax, y0: ay, x1: bx, y1: by, type: t, len: len3, dur: len3 / feed, line: lineNo }); };
      if ((mode === 2 || mode === 3) && (w.I != null || w.J != null)) {
        const cx = x + (w.I || 0) * k, cy = y + (w.J || 0) * k, r = Math.hypot(x - cx, y - cy);
        let a0 = Math.atan2(y - cy, x - cx), a1 = Math.atan2(ny - cy, nx - cx);
        const full = Math.hypot(nx - x, ny - y) < 1e-6;
        if (mode === 2) { if (a1 >= a0 - 1e-9) a1 -= 2 * Math.PI; if (full) a1 = a0 - 2 * Math.PI; }
        else { if (a1 <= a0 + 1e-9) a1 += 2 * Math.PI; if (full) a1 = a0 + 2 * Math.PI; }
        const sweep = a1 - a0, arcLen = Math.abs(sweep) * r, n = Math.max(8, Math.min(240, Math.ceil(arcLen / .5)));
        let px = x, py = y;
        for (let i = 1; i <= n; i++) {
          const a = a0 + sweep * i / n, qx = i === n ? nx : cx + r * Math.cos(a), qy = i === n ? ny : cy + r * Math.sin(a);
          add(px, py, qx, qy, Math.hypot(Math.hypot(qx - px, qy - py), (nz - z) / n), type); px = qx; py = qy;
        }
      } else {
        if ((mode === 2 || mode === 3)) warns.push("Line " + lineNo + ": arcs need I and J here (R form is not supported), drawn as a straight line.");
        const len = Math.hypot(nx - x, ny - y, nz - z);
        if (len > 0) add(x, y, nx, ny, len, type);
        if (Math.hypot(nx - x, ny - y) < 1e-9 && nz < z && nz < 0) marks.push({ x: nx, y: ny });
      }
      x = nx; y = ny; z = nz;
    }
    return { segs, marks, warns: warns.slice(0, 4) };
  }

  init.path = () => {
    const sel = $("#path-ex"), src = $("#path-src"), cv = $("#path-cv"), scrub = $("#path-scrub"), play = $("#path-play");
    Object.keys(EXAMPLES).forEach((n) => sel.append(h("option", { value: n }, n)));
    src.value = EXAMPLES[sel.value];
    let model = parseG(src.value), raf = 0, playing = false;
    const total = () => model.segs.reduce((s, g) => s + g.dur, 0);
    function recompute() {
      model = parseG(src.value);
      $("#path-warn").textContent = model.warns.join("  ");
      const cutL = model.segs.filter((s) => s.type === "cut").reduce((a, s) => a + s.len, 0);
      const rapL = model.segs.filter((s) => s.type === "rapid").reduce((a, s) => a + s.len, 0);
      const mins = total(), sec = Math.round(mins * 60);
      let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
      for (const s of model.segs) { minX = Math.min(minX, s.x0, s.x1); maxX = Math.max(maxX, s.x0, s.x1); minY = Math.min(minY, s.y0, s.y1); maxY = Math.max(maxY, s.y0, s.y1); }
      $("#path-stats").replaceChildren(...dl([
        ["Cutting", cutL.toFixed(1) + " mm"], ["Rapids", rapL.toFixed(1) + " mm"],
        ["Est. time", Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0")],
        ["Moves", String(model.segs.length)],
        ["Extent", model.segs.length ? (maxX - minX).toFixed(0) + " × " + (maxY - minY).toFixed(0) + " mm" : "-"],
      ]));
      draw();
    }
    function draw() {
      const f = fit(cv); if (!f) return; const { ctx, w, h: ht } = f, c = colors();
      ctx.clearRect(0, 0, w, ht);
      const segs = model.segs; if (!segs.length) return;
      let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
      for (const s of segs) { minX = Math.min(minX, s.x0, s.x1); maxX = Math.max(maxX, s.x0, s.x1); minY = Math.min(minY, s.y0, s.y1); maxY = Math.max(maxY, s.y0, s.y1); }
      const pad = 28, sw = Math.max(1, maxX - minX), sh = Math.max(1, maxY - minY), sc = Math.min((w - pad * 2) / sw, (ht - pad * 2) / sh);
      const ox = (w - sw * sc) / 2 - minX * sc, oy = (ht + sh * sc) / 2 + minY * sc;
      const X = (v) => ox + v * sc, Y = (v) => oy - v * sc;
      // 10 mm grid
      ctx.strokeStyle = c.grid; ctx.lineWidth = 1; ctx.beginPath();
      const step = 10; for (let gx = Math.floor(minX / step) * step; gx <= maxX + step; gx += step) { const px = Math.round(X(gx)) + .5; ctx.moveTo(px, 0); ctx.lineTo(px, ht); }
      for (let gy = Math.floor(minY / step) * step; gy <= maxY + step; gy += step) { const py = Math.round(Y(gy)) + .5; ctx.moveTo(0, py); ctx.lineTo(w, py); }
      ctx.stroke();
      const T = total(), target = (scrub.value / 1000) * T; let acc = 0, tool = null;
      const strokeSeg = (s, col, dash, wid) => { ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.lineWidth = wid; ctx.beginPath(); ctx.moveTo(X(s.x0), Y(s.y0)); ctx.lineTo(X(s.x1), Y(s.y1)); ctx.stroke(); };
      for (const s of segs) {
        const done = acc + s.dur <= target + 1e-12, part = !done && acc < target;
        const col = s.type === "cut" ? c.acc : s.type === "rapid" ? c.dim : c.warn;
        const dash = s.type === "cut" ? [] : [4, 4];
        strokeSeg(s, col, dash, s.type === "cut" ? 2 : 1);
        ctx.globalAlpha = 1;
        if (done) tool = [s.x1, s.y1];
        else if (part) { const u = (target - acc) / s.dur; tool = [s.x0 + (s.x1 - s.x0) * u, s.y0 + (s.y1 - s.y0) * u]; }
        acc += s.dur;
      }
      ctx.setLineDash([]);
      // dim what's still to come
      if (scrub.value < 1000) { ctx.fillStyle = cssVar("--plot-bg"); }
      for (const m of model.marks) { ctx.strokeStyle = c.acc; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(m.x), Y(m.y), 5, 0, 6.2832); ctx.stroke(); }
      if (tool) { ctx.fillStyle = c.ok; ctx.shadowColor = c.ok; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(X(tool[0]), Y(tool[1]), 5, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0; }
      ctx.fillStyle = c.dim; ctx.font = "11px " + cssVar("--mono"); ctx.fillText("X+ →   Y+ ↑   grid 10 mm", 10, ht - 10);
      ctx.fillStyle = c.acc; ctx.fillText("cut", w - 150, 16); ctx.fillStyle = c.dim; ctx.fillText("rapid", w - 110, 16); ctx.fillStyle = c.warn; ctx.fillText("air", w - 56, 16);
    }
    function stopPlay() { playing = false; cancelAnimationFrame(raf); play.textContent = "Play"; }
    function startPlay() {
      if (reduce) { scrub.value = 1000; draw(); return; }
      if (+scrub.value >= 1000) scrub.value = 0; playing = true; play.textContent = "Pause"; let last = performance.now();
      const tick = (t) => { if (!playing) return; scrub.value = Math.min(1000, +scrub.value + (t - last) / 6); last = t; draw(); if (+scrub.value >= 1000) return stopPlay(); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }
    sel.addEventListener("change", () => { src.value = EXAMPLES[sel.value]; scrub.value = 1000; stopPlay(); recompute(); });
    src.addEventListener("input", () => { stopPlay(); scrub.value = 1000; recompute(); });
    scrub.addEventListener("input", () => { stopPlay(); draw(); });
    play.addEventListener("click", () => (playing ? stopPlay() : startPlay()));
    redraw.path = () => { draw(); };
    recompute();
  };

  /* =================== 2. RC filter =================== */
  init.rc = () => {
    const rS = $("#rc-r"), cS = $("#rc-c"), lp = $("#rc-lp"), hp = $("#rc-hp"), bode = $("#rc-bode"), step = $("#rc-step");
    let low = true, hoverF = null;
    const R = () => 10 * Math.pow(10, (rS.value / 1000) * 5);        // 10 Ω … 1 MΩ
    const C = () => 10e-12 * Math.pow(10, (cS.value / 1000) * 7);    // 10 pF … 100 µF
    const mag = (f, fc) => { const r = f / fc; return low ? 1 / Math.sqrt(1 + r * r) : r / Math.sqrt(1 + r * r); };
    function update() {
      const r = R(), c = C(), fc = 1 / (2 * Math.PI * r * c), tau = r * c;
      $("#rc-r-o").textContent = si(r, "Ω"); $("#rc-c-o").textContent = si(c, "F");
      $("#rc-stats").replaceChildren(...dl([["Cutoff fc", si(fc, "Hz")], ["Time constant τ", si(tau, "s")], ["Roll-off", "20 dB/decade"], ["Phase at fc", low ? "−45°" : "+45°"]]));
      drawBode(fc); drawStep(tau);
    }
    function drawBode(fc) {
      const f = fit(bode); if (!f) return; const { ctx, w, h: ht } = f, c = colors();
      ctx.clearRect(0, 0, w, ht);
      const L = 44, Rr = 12, T = 14, B = 26, pw = w - L - Rr, ph = ht - T - B, f0 = 0, f1 = 7, dbMin = -60, dbMax = 5;
      const X = (lf) => L + ((lf - f0) / (f1 - f0)) * pw, Y = (db) => T + ((dbMax - db) / (dbMax - dbMin)) * ph;
      ctx.font = "10.5px " + cssVar("--mono"); ctx.lineWidth = 1;
      ctx.strokeStyle = c.grid; ctx.fillStyle = c.dim; ctx.beginPath();
      for (let d = 0; d <= 7; d++) { const x = Math.round(X(d)) + .5; ctx.moveTo(x, T); ctx.lineTo(x, T + ph); }
      for (let db = -60; db <= 0; db += 20) { const y = Math.round(Y(db)) + .5; ctx.moveTo(L, y); ctx.lineTo(L + pw, y); }
      ctx.stroke();
      for (let d = 0; d <= 7; d += 1) ctx.fillText(d === 0 ? "1" : d < 3 ? "10".repeat(0) + Math.pow(10, d) : d === 3 ? "1k" : d === 4 ? "10k" : d === 5 ? "100k" : d === 6 ? "1M" : "10M", X(d) - 8, ht - 8);
      for (let db = -60; db <= 0; db += 20) ctx.fillText(db + " dB", 4, Y(db) + 4);
      // -3 dB line and fc marker
      ctx.setLineDash([4, 4]); ctx.strokeStyle = c.dim; ctx.beginPath(); ctx.moveTo(L, Y(-3.01)); ctx.lineTo(L + pw, Y(-3.01)); ctx.stroke();
      const lfc = Math.log10(fc);
      if (lfc >= f0 && lfc <= f1) { ctx.strokeStyle = c.ok; ctx.beginPath(); ctx.moveTo(X(lfc), T); ctx.lineTo(X(lfc), T + ph); ctx.stroke(); }
      ctx.setLineDash([]);
      ctx.strokeStyle = c.acc; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let i = 0; i <= pw; i += 2) { const lf = f0 + (i / pw) * (f1 - f0), db = Math.max(dbMin, 20 * Math.log10(mag(Math.pow(10, lf), fc))); i ? ctx.lineTo(L + i, Y(db)) : ctx.moveTo(L + i, Y(db)); }
      ctx.stroke();
      if (lfc >= f0 && lfc <= f1) { ctx.fillStyle = c.ok; ctx.beginPath(); ctx.arc(X(lfc), Y(-3.01), 4.5, 0, 6.2832); ctx.fill(); ctx.fillText("fc", X(lfc) + 7, Y(-3.01) - 8); }
      if (hoverF != null) {
        const lf = Math.max(f0, Math.min(f1, hoverF)), fh = Math.pow(10, lf), db = 20 * Math.log10(mag(fh, fc));
        ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(lf), Y(Math.max(dbMin, db)), 4, 0, 6.2832); ctx.fill();
        const txt = si(fh, "Hz") + "  " + db.toFixed(1) + " dB", tx = Math.min(X(lf) + 10, w - 130);
        ctx.fillText(txt, tx, Math.max(T + 12, Y(Math.max(dbMin, db)) - 10));
      }
    }
    function drawStep(tau) {
      const f = fit(step); if (!f) return; const { ctx, w, h: ht } = f, c = colors();
      ctx.clearRect(0, 0, w, ht);
      const L = 44, Rr = 12, T = 12, B = 22, pw = w - L - Rr, ph = ht - T - B;
      const X = (u) => L + (u / 5) * pw, Y = (v) => T + (1 - v) * ph;
      ctx.font = "10.5px " + cssVar("--mono"); ctx.strokeStyle = c.grid; ctx.fillStyle = c.dim; ctx.lineWidth = 1; ctx.beginPath();
      for (let u = 0; u <= 5; u++) { const x = Math.round(X(u)) + .5; ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.fillText(u + "τ", x - 6, ht - 6); }
      for (const v of [0, .5, 1]) { const y = Math.round(Y(v)) + .5; ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.fillText(v + " V", 6, y + 4); }
      ctx.stroke();
      const val = (u) => (low ? 1 - Math.exp(-u) : Math.exp(-u));
      ctx.strokeStyle = c.acc; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let i = 0; i <= pw; i += 2) { const u = (i / pw) * 5; i ? ctx.lineTo(L + i, Y(val(u))) : ctx.moveTo(L + i, Y(val(u))); }
      ctx.stroke();
      ctx.fillStyle = c.ok; ctx.beginPath(); ctx.arc(X(1), Y(val(1)), 4.5, 0, 6.2832); ctx.fill();
      ctx.fillText((low ? "63.2%" : "36.8%") + " at τ = " + si(tau, "s"), X(1) + 9, Y(val(1)) + (low ? 16 : -8));
    }
    const setMode = (l) => { low = l; lp.setAttribute("aria-pressed", String(l)); hp.setAttribute("aria-pressed", String(!l)); update(); };
    lp.addEventListener("click", () => setMode(true)); hp.addEventListener("click", () => setMode(false));
    rS.addEventListener("input", update); cS.addEventListener("input", update);
    bode.addEventListener("pointermove", (e) => { const r = bode.getBoundingClientRect(), L = 44, pw = r.width - L - 12; hoverF = ((e.clientX - r.left - L) / pw) * 7; update(); });
    bode.addEventListener("pointerleave", () => { hoverF = null; update(); });
    redraw.rc = update; update();
  };

  /* =================== 3. LED cube designer =================== */
  const cube = { frames: [new Array(27).fill(0)], idx: 0, playing: false, timer: 0, rot: .7, tilt: .5, drag: null, raf: 0, active: false, ex: 0, exT: 0 };
  const idxOf = (l, r, c) => l * 9 + r * 3 + c;
  function cubeText() {
    const rows = cube.frames.map((fr) => "  {" + [0, 1, 2].map((l) => { let v = 0; for (let b = 0; b < 9; b++) if (fr[l * 9 + b]) v |= 1 << b; return "0x" + v.toString(16).toUpperCase().padStart(3, "0"); }).join(", ") + "},").join("\n");
    return "// 3x3x3 LED cube, " + cube.frames.length + " frame" + (cube.frames.length === 1 ? "" : "s") + ".\n// One value per layer (layer 0 is the bottom). Bit n = row * 3 + column.\nconst uint16_t FRAMES[" + cube.frames.length + "][3] = {\n" + rows + "\n};";
  }
  function cubeUI() {
    const layers = $("#cube-layers"), fr = cube.frames[cube.idx];
    layers.replaceChildren(...[2, 1, 0].map((l) => h("div", { class: "layer" }, h("h4", {}, "Layer " + (l + 1) + (l === 0 ? " · bottom" : l === 2 ? " · top" : "")),
      h("div", { class: "led-grid" }, [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => {
        const i = idxOf(l, r, c);
        return h("button", { class: "led", type: "button", "aria-pressed": String(!!fr[i]), "aria-label": "Layer " + (l + 1) + " row " + (r + 1) + " column " + (c + 1), onclick: () => { fr[i] ^= 1; cubeUI(); } });
      }))))));
    $("#cube-frames").replaceChildren(...cube.frames.map((_, i) => h("button", { type: "button", role: "option", "aria-selected": String(i === cube.idx), onclick: () => { cube.idx = i; cubeUI(); } }, String(i + 1))));
    $("#cube-out").textContent = cubeText();
    cubeDraw();
  }
  function cubeDraw() {
    const cv = $("#cube-cv"), f = fit(cv); if (!f) return; const { ctx, w, h: ht } = f, c = colors();
    ctx.clearRect(0, 0, w, ht);
    const fr = cube.frames[cube.idx], sc = Math.min(w, ht) * .2, ca = Math.cos(cube.rot), sa = Math.sin(cube.rot), ct = Math.cos(cube.tilt), st = Math.sin(cube.tilt);
    const pts = [];
    for (let l = 0; l < 3; l++) for (let r = 0; r < 3; r++) for (let cc = 0; cc < 3; cc++) {
      const x = cc - 1, y = (l - 1) * (1 + cube.ex * 1.15), z = r - 1;
      const x1 = x * ca - z * sa, z1 = x * sa + z * ca, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      const persp = 1 / (1 - z2 * .12);
      pts.push({ px: w / 2 + x1 * sc * persp, py: ht / 2 - y1 * sc * persp, d: z2, on: fr[idxOf(l, r, cc)], k: persp });
    }
    // wire frame of the cube
    const corner = (x, y, z) => { const x1 = x * ca - z * sa, z1 = x * sa + z * ca, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct, p = 1 / (1 - z2 * .12); return [w / 2 + x1 * sc * p, ht / 2 - y1 * sc * p]; };
    ctx.strokeStyle = c.grid; ctx.lineWidth = 1.2; ctx.beginPath();
    const s = 1.35;
    if (cube.ex > 0.05) { for (const lv of [-1, 0, 1]) { const yy = lv * (1 + cube.ex * 1.15), cs = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => corner(a, yy, b)); cs.forEach((p, i) => { const q = cs[(i + 1) % 4]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }); } ctx.stroke(); ctx.beginPath(); } else {
    for (const [a, b] of [[-s, -s], [s, -s], [s, s], [-s, s]]) { /* verticals */ const p = corner(a, -s, b), q = corner(a, s, b); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
    for (const y of [-s, s]) { const cs = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => corner(a, y, b)); cs.forEach((p, i) => { const q = cs[(i + 1) % 4]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }); }
    }
    ctx.stroke();
    pts.sort((a, b) => a.d - b.d);
    for (const p of pts) {
      const rad = (p.on ? 7 : 4) * p.k;
      if (p.on) { ctx.shadowColor = c.acc; ctx.shadowBlur = 16; ctx.fillStyle = c.acc; } else { ctx.shadowBlur = 0; ctx.fillStyle = c.dim; ctx.globalAlpha = .55; }
      ctx.beginPath(); ctx.arc(p.px, p.py, rad, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }
    ctx.fillStyle = c.dim; ctx.font = "11px " + cssVar("--mono"); ctx.fillText("frame " + (cube.idx + 1) + " / " + cube.frames.length + "  ·  drag to rotate", 10, ht - 10);
  }
  function cubeSpin(t) {
    if (!cube.active) { cube.raf = 0; return; }
    cube.ex += (cube.exT - cube.ex) * .12;
    if (!cube.drag && !reduce) { cube.rot += .004; cubeDraw(); } else if (Math.abs(cube.exT - cube.ex) > .005) cubeDraw();
    cube.raf = requestAnimationFrame(cubeSpin);
  }
  function cubeRun(on) {
    cube.active = on && !document.hidden;
    if (cube.active && !cube.raf && !reduce) cube.raf = requestAnimationFrame(cubeSpin);
    if (!on && cube.playing) cubePlay(false);
  }
  document.addEventListener("visibilitychange", () => cubeRun(current() === "cube"));
  function cubePlay(on) {
    cube.playing = on; clearInterval(cube.timer); $("#cube-play").textContent = on ? "Stop" : "Play";
    if (on) { const period = () => 1100 - $("#cube-speed").value * 100; const tick = () => { cube.idx = (cube.idx + 1) % cube.frames.length; cubeUI(); cube.timer = setTimeout(tick, period()); }; cube.timer = setTimeout(tick, period()); }
  }
  init.cube = () => {
    $("#cube-add").addEventListener("click", () => { if (cube.frames.length >= 16) return window.AA.toast("16 frames is the limit here"); cube.frames.splice(cube.idx + 1, 0, new Array(27).fill(0)); cube.idx++; cubeUI(); });
    $("#cube-dup").addEventListener("click", () => { if (cube.frames.length >= 16) return window.AA.toast("16 frames is the limit here"); cube.frames.splice(cube.idx + 1, 0, cube.frames[cube.idx].slice()); cube.idx++; cubeUI(); });
    $("#cube-del").addEventListener("click", () => { if (cube.frames.length > 1) { cube.frames.splice(cube.idx, 1); cube.idx = Math.min(cube.idx, cube.frames.length - 1); cubeUI(); } });
    $("#cube-clear").addEventListener("click", () => { cube.frames[cube.idx].fill(0); cubeUI(); });
    $("#cube-play").addEventListener("click", () => cubePlay(!cube.playing));
    $("#cube-explode").addEventListener("click", (e) => { cube.exT = cube.exT ? 0 : 1; e.currentTarget.setAttribute("aria-pressed", String(!!cube.exT)); if (reduce) { cube.ex = cube.exT; cubeDraw(); } });
    $("#cube-copy").addEventListener("click", () => window.AA.copy(cubeText(), "C array copied"));
    const cv = $("#cube-cv");
    cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); cube.drag = { x: e.clientX, y: e.clientY }; });
    cv.addEventListener("pointermove", (e) => { if (!cube.drag) return; cube.rot += (e.clientX - cube.drag.x) * .01; cube.raw = (cube.raw === undefined ? cube.tilt : cube.raw) + (e.clientY - cube.drag.y) * .01; cube.tilt = cube.raw > 1.2 ? 1.2 + (cube.raw - 1.2) * .28 : cube.raw < -1.2 ? -1.2 + (cube.raw + 1.2) * .28 : cube.raw; cube.drag = { x: e.clientX, y: e.clientY }; cubeDraw(); });
    const end = () => {
      cube.drag = null; const lim = Math.max(-1.2, Math.min(1.2, cube.tilt));
      if (Math.abs(cube.tilt - lim) > .002 && !reduce) { const t0 = cube.tilt, st = performance.now(); const back = (now) => { const k = Math.min(1, (now - st) / 520), s = 1 - Math.pow(1 - k, 3) * Math.cos(k * 7) ; cube.tilt = t0 + (lim - t0) * (1 - (1 - k) * (1 - k) * Math.cos(k * 9)); cube.raw = cube.tilt; cubeDraw(); if (k < 1) requestAnimationFrame(back); else { cube.tilt = lim; cube.raw = lim; cubeDraw(); } }; requestAnimationFrame(back); } else { cube.tilt = lim; cube.raw = lim; }
    }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    // a small starter pattern so it isn't empty: the four vertical edges lit
    for (const l of [0, 1, 2]) for (const [r, c] of [[0, 0], [0, 2], [2, 0], [2, 2]]) cube.frames[0][idxOf(l, r, c)] = 1;
    redraw.cube = () => { cubeDraw(); }; cubeUI();
  };

  let first = "spice"; try { const sv = localStorage.getItem("aa-lab-tab"); if (sv && panes[sv]) first = sv; } catch (e) {}
  openTab(first);
})();
