// Interaction details: squash toggles, hold to confirm, magnetic headline letters, the dither burst on the portrait,
// a one-time tip pill in the Lab. Everything here responds to a press or the pointer; nothing loops on its own.
(() => {
  "use strict";
  const { $, $$, h, reduce } = window.AA;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- the top bar steps aside while you read down, and comes back when you scroll up ---------- */
  (function bar() { const b = $("#topbar"); if (!b) return; let last = scrollY;
    addEventListener("scroll", () => { const y = scrollY; b.classList.toggle("away", y > 300 && y > last + 4); if (y < last - 4 || y < 300) b.classList.remove("away"); last = y; }, { passive: true }); })();

  /* ---------- toggles squash instead of wiggling ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[aria-pressed], .seg button, .filters button, .tabs button"); if (!t || reduce) return;
    t.classList.remove("wig", "sq"); void t.offsetWidth; t.classList.add("sq"); t.addEventListener("animationend", () => t.classList.remove("sq"), { once: true });
  });

  /* ---------- hold to confirm: Clear and Delete throw work away, so they need a deliberate hold ---------- */
  for (const [sel, word] of [["#cube-clear", "clear"], ["#cube-del", "delete"]]) {
    const b = $(sel); if (!b) continue;
    const label = b.textContent; b.textContent = "Hold to " + word; b.title = "Press and hold to " + word + " this frame"; b.classList.add("hold");
    let timer = 0, armed = false;
    const start = () => { b.classList.add("holding"); timer = setTimeout(() => { armed = true; b.classList.remove("holding"); b.click(); armed = false; }, 650); };
    const stop = () => { clearTimeout(timer); b.classList.remove("holding"); };
    b.addEventListener("click", (ev) => { if (!armed) { ev.stopImmediatePropagation(); window.AA.toast("Keep holding to " + word); } }, true);
    b.addEventListener("pointerdown", start); for (const ev of ["pointerup", "pointerleave", "pointercancel", "blur"]) b.addEventListener(ev, stop);
    b.addEventListener("keydown", (ev) => { if ((ev.key === " " || ev.key === "Enter") && !ev.repeat) { ev.preventDefault(); start(); } });
    b.addEventListener("keyup", (ev) => { if (ev.key === " " || ev.key === "Enter") stop(); });
  }

  /* ---------- magnetic type: the letters of the name lean toward the pointer ---------- */
  (function magneticName() {
    const name = $(".name"); if (!name) return;
    name.setAttribute("aria-label", name.textContent.trim().replace(/\s+/g, " "));
    const letters = [];
    $$(":scope > span", name).forEach((w) => { const txt = w.textContent; w.textContent = ""; w.setAttribute("aria-hidden", "true"); [...txt].forEach((ch) => { const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; w.append(s); letters.push(s); }); });
    if (reduce || !matchMedia("(hover: hover)").matches) return;
    let raf = 0, px = 0, py = 0;
    const hero = $("#top");
    hero.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(() => { raf = 0; for (const s of letters) { const r = s.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy), R = 190; if (d < R) { const k = (1 - d / R) * 16; s.style.transform = "translate(" + (dx / (d || 1)) * k + "px," + (dy / (d || 1)) * k + "px)"; } else s.style.transform = ""; } }); }, { passive: true });
    hero.addEventListener("pointerleave", () => letters.forEach((s) => (s.style.transform = "")));
  })();

  /* ---------- dither burst: click the portrait and its pixels scatter, then settle back ---------- */
  (function burst() {
    const box = $("#portrait"); if (!box || reduce) return;
    box.addEventListener("click", () => {
      const lens = $(".lens", box); if (!lens) return;
      const lx = lens.getContext("2d"), d = lx.getImageData(0, 0, lens.width, lens.height).data, cell = box.clientWidth / lens.width;
      const parts = []; for (let i = 0; i < lens.width * lens.height; i += 3) if (d[i * 4] > 150 && Math.random() < .55) parts.push({ x: (i % lens.width) * cell, y: Math.floor(i / lens.width) * cell });
      const cv = document.createElement("canvas"); cv.className = "burst"; cv.width = box.clientWidth; cv.height = box.clientHeight; box.append(cv); const cx = cv.getContext("2d");
      const cxm = cv.width / 2, cym = cv.height * .4; parts.forEach((p) => { const a = Math.atan2(p.y - cym, p.x - cxm), v = 40 + Math.random() * 150; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; });
      box.classList.add("bursting"); const t0 = performance.now(), T = 1500;
      const tick = (now) => { const t = (now - t0) / T; cx.clearRect(0, 0, cv.width, cv.height); if (t >= 1) { cv.remove(); box.classList.remove("bursting"); return; }
        const out = t < .35 ? Math.sin((t / .35) * Math.PI / 2) : 1 - Math.pow((t - .35) / .65, 2.2) * 1; cx.fillStyle = "#d6c8ff";
        for (const p of parts) cx.fillRect(p.x + p.vx * out * .9, p.y + p.vy * out * .9, cell, cell);
        requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    });
  })();

  /* ---------- tap-pill tip in the Lab: says what to do next, once, and remembers you got it ---------- */
  (function labTip() {
    const lab = $(".lab"); if (!lab || store.get("aa-tip-done")) return;
    const TIPS = { spice: "Edit the netlist, then hover the plot to read values", path: "Press Play, or drag the slider along the path", rc: "Drag R and C, then hover the response curve", cube: "Click LEDs, add frames, then press Play" };
    const pill = h("div", { class: "tip", role: "note" }, h("span", {}), h("button", { type: "button", "aria-label": "Dismiss tip" }, "Got it")); lab.prepend(pill);
    const text = $("span", pill), setTip = () => { const sel = $('[role="tab"][aria-selected="true"]'); text.textContent = TIPS[sel ? sel.id.slice(4) : "spice"] || ""; };
    setTip(); $$('[role="tab"]').forEach((t) => t.addEventListener("click", () => setTimeout(setTip, 0)));
    const done = () => { store.set("aa-tip-done", "1"); pill.classList.add("gone"); setTimeout(() => pill.remove(), 500); };
    $("button", pill).addEventListener("click", done); lab.addEventListener("input", done, { once: true }); $$(".plot", lab).forEach((c) => c.addEventListener("pointermove", done, { once: true }));
  })();
})();
