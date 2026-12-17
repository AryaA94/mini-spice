// Motion and extras: eased scrolling, the name/3D wipe, glass highlights, wiggles,
// the git-style background log and the clickable bill of materials.
(() => {
  "use strict";
  const { $, $$, h, reduce } = window.AA;
  const P = window.PROJECTS || [], F = window.PROFILE || {};

  /* ---------- background log ---------- */
  const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return (x >>> 0).toString(16).padStart(8, "0").slice(0, 7); };
  const gl = $("#gitlog");
  (F.log || []).forEach((e) => {
    const ph = (t) => h("span", { class: /^\[/.test(t) ? "tbd" : "" }, t);
    gl.append(h("li", {}, h("span", { class: "gl-dot" }),
      h("p", { class: "gl-top mono" }, h("code", {}, hash(e.title + e.dates)), ph(e.dates)),
      h("h3", {}, e.title), e.org ? h("p", { class: "gl-org" }, ph(e.org)) : null, h("p", { class: "gl-body" }, e.body)));
  });

  /* ---------- bill of materials: skills, from the project tags ---------- */
  const tags = new Map();
  P.forEach((p) => (p.tags || []).forEach((t) => { if (!tags.has(t)) tags.set(t, []); tags.get(t).push(p); }));
  const rows = [...tags].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  let all = false, active = null;
  const bom = $("#bom"), bar = h("div", { class: "tagbar mono", hidden: true });
  $("#grid").before(bar);
  function renderBom() {
    bom.replaceChildren(...rows.slice(0, all ? rows.length : 8).map(([t, ps], i) => {
      const tr = h("tr", { class: active === t ? "on" : "", tabindex: "0", role: "button", "aria-pressed": String(active === t), "aria-label": "Show projects using " + t },
        h("td", { class: "mono" }, "T" + String(i + 1).padStart(2, "0")), h("td", {}, t), h("td", { class: "mono" }, ps.map((p) => p.title).join(" · ")));
      const go = () => setTag(active === t ? null : t);
      tr.addEventListener("click", go); tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      return tr;
    }));
    $("#bom-more").textContent = all ? "Show fewer" : "Show all " + rows.length;
  }
  function setTag(t) {
    active = t;
    $$(".pcard").forEach((c) => { const p = P.find((x) => x.slug === c.dataset.slug); if (t && !(p.tags || []).includes(t)) c.dataset.tagmiss = "1"; else delete c.dataset.tagmiss; });
    window.AA.layout();
    bar.hidden = !t; bar.replaceChildren(...(t ? [h("span", {}, "Projects using ", h("b", {}, t)), h("button", { type: "button", onclick: () => setTag(null) }, "Clear ✕")] : []));
    renderBom();
    if (t) glide($("#projects").getBoundingClientRect().top + scrollY - 24, 900);
  }
  $("#bom-more").addEventListener("click", () => { all = !all; renderBom(); });
  renderBom();

  /* ---------- eased scrolling ---------- */
  // Lenis does the smooth wheel/touch scrolling; if it failed to load, a small eased scroll takes over
  const lenis = window.Lenis && !reduce ? new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true }) : null;
  if (lenis) { const tick = (t) => { lenis.raf(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  window.AA.lenis = lenis;
  let raf = 0;
  function glide(y, dur = 1000) {
    if (lenis) return lenis.scrollTo(y, { duration: dur / 1000 * 1.15, easing: (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    cancelAnimationFrame(raf); const y0 = scrollY, d = y - y0;
    if (reduce || Math.abs(d) < 2) return scrollTo(0, y);
    const t0 = performance.now(), ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now) => { const t = Math.min(1, (now - t0) / dur); scrollTo(0, y0 + d * ease(t)); if (t < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  for (const ev of ["wheel", "touchstart", "keydown"]) addEventListener(ev, () => cancelAnimationFrame(raf), { passive: true });

  function heroIn() {
    const c = $(".hero-copy"); if (!c || reduce) return;
    [...c.children].forEach((el, i) => el.style.setProperty("--i", i));
    c.classList.remove("play"); void c.offsetWidth; c.classList.add("play"); window.AA.flap && window.AA.flap($(".eyebrow"));
  }
  heroIn();

  /* ---------- the wipe: a circle of purple opens from where you pressed ---------- */
  function wipe(x, y, mid, leave) {
    const w = $("#wipe");
    if (reduce) { mid && mid(); return; }
    w.style.display = "block";
    w.animate([{ clipPath: "circle(0px at " + x + "px " + y + "px)" }, { clipPath: "circle(150vmax at " + x + "px " + y + "px)" }], { duration: 700, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" }).finished.then(() => {
      mid && mid(); if (leave) return;
      return w.animate([{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }], { duration: 800, delay: 120, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" }).finished;
    }).then(() => { if (leave) return; w.getAnimations().forEach((a) => a.cancel()); w.style.display = "none"; });
  }
  const home = (e) => { e.preventDefault(); wipe(e.clientX, e.clientY, () => { lenis ? lenis.scrollTo(0, { immediate: true }) : scrollTo(0, 0); history.replaceState(null, "", location.pathname); heroIn(); }); };
  $(".name").addEventListener("click", home); $(".brand").addEventListener("click", home);
  $$('a[href="board.html"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); wipe(e.clientX, e.clientY, () => { location.href = "board.html"; }, true); }));
  addEventListener("pageshow", (e) => { if (e.persisted) { const w = $("#wipe"); w.getAnimations().forEach((a) => a.cancel()); w.style.display = "none"; } });

  /* ---------- anchors glide, and what you pressed wiggles ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && !a.matches(".brand") && a.getAttribute("href").length > 1 && !a.getAttribute("href").startsWith("#p/")) {
      const t = $(a.getAttribute("href"));
      if (t) {
        e.preventDefault(); glide(t.getBoundingClientRect().top + scrollY - (t.id === "top" ? 0 : 24), 1100);
        history.replaceState(null, "", a.getAttribute("href"));
        const hd = $(".block-head", t); if (hd && !reduce) { hd.classList.remove("arrive"); void hd.offsetWidth; hd.classList.add("arrive"); }
      }
    }
    const w = e.target.closest(".rail-nav a, .filters button, .tabs button, .seg button, .btn");
    if (w && !reduce) { w.classList.remove("wig"); void w.offsetWidth; w.classList.add("wig"); w.addEventListener("animationend", () => w.classList.remove("wig"), { once: true }); }
  });

  /* ---------- glass highlight follows the pointer ---------- */
  document.addEventListener("pointermove", (e) => {
    const g = e.target.closest && e.target.closest(".card, .btn, .enter3d, .kbd-btn, .status, .rail-nav a");
    if (!g) return; const r = g.getBoundingClientRect();
    g.style.setProperty("--gx", e.clientX - r.left + "px"); g.style.setProperty("--gy", e.clientY - r.top + "px");
  }, { passive: true });

  /* ---------- portrait: an "e-paper lens" turns the photo into a 1-bit dither under the pointer ---------- */
  (function portrait() {
    const box = $("#portrait"), img = box && $("img", box); if (!img || !matchMedia("(hover: hover)").matches) return;
    function build() {
      const w = box.clientWidth, hh = box.clientHeight, cell = 3, cw = Math.ceil(w / cell), ch = Math.ceil(hh / cell);
      const c = document.createElement("canvas"); c.width = cw; c.height = ch; c.className = "lens"; const x = c.getContext("2d");
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      x.drawImage(img, (cw - dw) / 2, (ch - dh) * 0.5, dw, dh);
      const d = x.getImageData(0, 0, cw, ch), g = new Float32Array(cw * ch);
      for (let i = 0; i < g.length; i++) g[i] = 0.299 * d.data[i * 4] + 0.587 * d.data[i * 4 + 1] + 0.114 * d.data[i * 4 + 2];
      for (let y = 0; y < ch; y++) for (let xx = 0; xx < cw; xx++) { // Floyd-Steinberg
        const i = y * cw + xx, old = g[i], nv = old > 118 ? 255 : 0, err = old - nv; g[i] = nv;
        if (xx + 1 < cw) g[i + 1] += err * 7 / 16; if (y + 1 < ch) { if (xx > 0) g[i + cw - 1] += err * 3 / 16; g[i + cw] += err * 5 / 16; if (xx + 1 < cw) g[i + cw + 1] += err * 1 / 16; }
      }
      for (let i = 0; i < g.length; i++) { const on = g[i] > 127; d.data[i * 4] = on ? 214 : 12; d.data[i * 4 + 1] = on ? 200 : 8; d.data[i * 4 + 2] = on ? 255 : 26; d.data[i * 4 + 3] = 255; }
      x.putImageData(d, 0, 0); box.querySelector(".lens") && box.querySelector(".lens").remove(); box.append(c);
    }
    const go = () => { build(); };
    img.complete && img.naturalWidth ? go() : img.addEventListener("load", go, { once: true });
    box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); box.style.setProperty("--px", e.clientX - r.left + "px"); box.style.setProperty("--py", e.clientY - r.top + "px"); box.classList.add("lensing"); });
    box.addEventListener("pointerleave", () => box.classList.remove("lensing"));
    addEventListener("resize", () => { if (img.naturalWidth) build(); });
  })();

  /* ---------- magnetic buttons: they lean toward the pointer when it is close ---------- */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    const mags = $$(".cta .btn.primary, .cta .btn, .enter3d, .more-btn, #contact-actions .btn.primary");
    document.addEventListener("pointermove", (e) => {
      for (const el of mags) {
        const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
        const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * .75 + 36;
        el.style.translate = near ? Math.max(-9, Math.min(9, dx * .22)) + "px " + Math.max(-7, Math.min(7, dy * .22)) + "px" : "";
      }
    }, { passive: true });
  }

  /* ---------- velocity tilt: cards lean with how fast the pointer moves across them ---------- */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    let lx = 0, ly = 0, lt = 0, timer = 0;
    $("#grid").addEventListener("pointermove", (e) => {
      const card = e.target.closest(".pcard"); if (!card) return; const now = performance.now(), dt = Math.max(8, now - lt);
      const vx = (e.clientX - lx) / dt, vy = (e.clientY - ly) / dt; lx = e.clientX; ly = e.clientY; lt = now;
      const cl = (v) => Math.max(-5, Math.min(5, v));
      card.style.setProperty("--ry", cl(vx * 3.2) + "deg"); card.style.setProperty("--rx", cl(-vy * 3.2) + "deg");
      clearTimeout(timer); timer = setTimeout(() => { card.style.setProperty("--ry", "0deg"); card.style.setProperty("--rx", "0deg"); }, 90);
    });
  }

  /* ---------- split-flap: the hero line flips into place ---------- */
  const flap = (el) => {
    if (!el || reduce) return; const text = el.dataset.full || (el.dataset.full = el.textContent); el.setAttribute("aria-label", text);
    const set = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; el.textContent = "";
    const spans = [...text].map((ch) => { const s = h("span", { "aria-hidden": "true" }, ch === " " ? " " : "·"); el.append(s); return [s, ch]; });
    spans.forEach(([s, ch], i) => {
      if (ch === " " || !/[A-Za-z]/.test(ch)) { s.textContent = ch === " " ? " " : ch; return; }
      let n = 0; const total = 5 + Math.floor(i / 2); const tick = () => { if (n++ >= total) { s.textContent = ch.toUpperCase(); s.classList.remove("flip"); return; } s.textContent = set[(Math.random() * 26) | 0]; s.classList.add("flip"); setTimeout(tick, 55); };
      setTimeout(tick, 180 + i * 22);
    });
  };
  window.AA.flap = flap; flap($(".eyebrow"));
})();
