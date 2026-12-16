// Renders one project as an engineering case study from projects.js.
// A section only appears when the project has real content for it.
(() => {
  "use strict";
  const P = window.PROJECTS || [], F = window.PROFILE || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const safe = (u) => (/^\s*(javascript|data|vbscript):/i.test(String(u || "")) ? "#" : String(u || "#"));
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k === "class") e.className = v; else if (k === "href" || k === "src") e.setAttribute(k, safe(v)); else e.setAttribute(k, v === true ? "" : v); }
    for (const c of kids.flat(2)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
    if (e.tagName === "A" && /^https?:/i.test(e.getAttribute("href") || "")) { e.target = "_blank"; e.rel = "noopener noreferrer"; }
    return e;
  }
  const main = document.getElementById("main");
  const slug = new URLSearchParams(location.search).get("p") || decodeURIComponent(location.hash.replace(/^#\/?(p\/)?/, ""));
  const idx = P.findIndex((p) => p.slug === slug);
  if (idx < 0) { main.replaceChildren(h("p", {}, "That project was not found. "), h("a", { class: "textlink", href: "index.html#projects" }, "Back to all projects")); return; }
  const p = P[idx], next = P[(idx + 1) % P.length], pad = (n) => String(n).padStart(2, "0");
  try { const r = JSON.parse(localStorage.getItem("aa-recent") || "[]").filter((x) => x !== p.slug); r.unshift(p.slug); localStorage.setItem("aa-recent", JSON.stringify(r.slice(0, 6))); } catch (e) {}
  document.title = p.title + " · Arya Ananda";
  document.querySelector('meta[name="description"]').setAttribute("content", p.tagline || p.title);


  // a small animated drawing that fits each project's subject (static markup written here, never user data)
  const W = (d, extra = "") => '<path class="m-line ' + extra + '" d="' + d + '"/>';
  const sq = (y, n = 6) => { let d = "M0 " + y; for (let i = 0; i < n; i++) d += " h10 v-14 h10 v14"; return d; };
  const MOTIFS = {
    "mini-spice": '<svg viewBox="0 0 200 100">' + W("M10 88 C 60 86, 70 20, 190 14", 'draw') + '<path d="M10 90H190M10 10V90" class="m-axis"/></svg>',
    "cnc-tool-wear": '<svg viewBox="0 0 200 100"><g class="grow"><path class="m-line" d="M0 50 q8-34 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0"/></g><path d="M0 50H200" class="m-axis"/></svg>',
    "gcode-sim": '<svg viewBox="0 0 200 100"><path class="m-line draw slow" d="M20 20H140V80H20Z M110 50a18 18 0 1 0 36 0a18 18 0 1 0-36 0"/><circle class="m-dot tool" r="4"/></svg>',
    "led-matrix": '<svg viewBox="0 0 100 100">' + [0, 1, 2].map((r) => [0, 1, 2].map((c) => '<circle class="m-led" cx="' + (25 + c * 25) + '" cy="' + (25 + r * 25) + '" r="7" style="animation-delay:' + ((r * 3 + c) * 0.18) + 's"/>').join("")).join("") + '</svg>',
    "epaper-display": '<svg viewBox="0 0 200 100"><rect x="30" y="12" width="140" height="76" rx="6" class="m-axis"/>' + Array.from({ length: 28 }, (_, i) => '<rect class="m-px" x="' + (38 + (i % 7) * 18) + '" y="' + (20 + Math.floor(i / 7) * 16) + '" width="14" height="12" style="animation-delay:' + ((i * 37) % 11) * 0.12 + 's"/>').join("") + '</svg>',
    "spi-master-verif": '<svg viewBox="0 0 200 100"><g class="scroll"><path class="m-line" d="' + sq(30, 12) + '"/><path class="m-line alt" d="M0 80 h20 v-14 h30 v14 h20 v-14 h10 v14 h30 v-14 h20 v14 h30 v-14 h20 v14 h30 v-14 h20 v14 h40"/></g></svg>',
    "can-isotp-c": '<svg viewBox="0 0 200 100">' + [0, 1, 2, 3].map((i) => '<rect class="m-frame" x="' + (-40 + i * 52) + '" y="36" width="40" height="28" rx="4" style="animation-delay:' + i * 0.45 + 's"/>').join("") + '<path d="M0 50H200" class="m-axis"/></svg>',
    "rf-test-harness": '<svg viewBox="0 0 200 100">' + W("M10 70 C 50 70, 70 28, 100 26 S 150 30, 190 74", 'draw') + '<circle class="m-dot sweep" r="4"/></svg>',
    "power-systems-toolkit": '<svg viewBox="0 0 200 100"><g class="scroll slow"><path class="m-line" d="M0 50 q12-40 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0"/><path class="m-line alt" d="M-8 50 q12-40 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" transform="translate(8 0)"/><path class="m-line alt2" d="M-17 50 q12-40 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" transform="translate(17 0)"/></g></svg>',
    "asset-reliability-dashboard": '<svg viewBox="0 0 200 100">' + W("M10 88 C 80 86, 130 70, 190 12", 'draw') + '<path d="M10 90H190M10 10V90" class="m-axis"/></svg>',
    "model-opt-bench": '<svg viewBox="0 0 200 100"><rect class="m-bar" x="40" y="14" width="40" height="74" rx="3"/><rect class="m-bar small" x="120" y="14" width="40" height="74" rx="3"/><path d="M20 90H180" class="m-axis"/></svg>',
    "dxf-takeoff": '<svg viewBox="0 0 200 100"><path class="m-line" d="M30 70 L60 24 L130 18 L170 62 L100 84Z"/><path class="m-line draw slow alt" d="M30 92 H170"/><path d="M30 88v8M170 88v8" class="m-axis"/></svg>',
    "envi-daq": '<svg viewBox="0 0 200 100"><rect x="20" y="42" width="160" height="16" rx="8" class="m-axis"/><rect class="m-fill" x="20" y="42" width="160" height="16" rx="8"/></svg>',
    "noise-floor": '<svg viewBox="0 0 200 100"><path class="m-axis" d="M0 20 q25-8 50 0 t50 0 t50 0 t50 0"/><circle class="m-dot sink" cx="100" r="5"/><path d="M0 92 q25-6 50 0 t50 0 t50 0 t50 0" class="m-axis"/></svg>',
    "westerndle": '<svg viewBox="0 0 200 100"><circle class="m-ring" cx="100" cy="62" r="10"/><circle class="m-ring r2" cx="100" cy="62" r="10"/><path class="m-pin" d="M100 62 l-9-26 a14 14 0 1 1 18 0Z"/></svg>',
    "arcadia": '<svg viewBox="0 0 200 100">' + [0, 1, 2, 3].map((i) => '<rect class="m-tile" x="' + (28 + i * 36) + '" y="34" width="30" height="30" rx="6" style="animation-delay:' + i * 0.25 + 's"/>').join("") + '</svg>',
    "purple-plow": '<svg viewBox="0 0 200 100">' + Array.from({ length: 14 }, (_, i) => '<circle class="m-snow" cx="' + (10 + i * 14) + '" r="2.2" style="animation-delay:' + ((i * 53) % 9) * 0.25 + 's"/>').join("") + '<path d="M0 90H200" class="m-axis"/></svg>',
    "wfr-swan-mount": '<svg viewBox="0 0 100 100"><g class="spin"><circle cx="50" cy="50" r="22" class="m-axis"/>' + Array.from({ length: 8 }, (_, i) => '<rect x="46" y="22" width="8" height="12" class="m-gear" transform="rotate(' + i * 45 + ' 50 50)"/>').join("") + '<circle cx="50" cy="50" r="8" class="m-axis"/></g></svg>',
    "buck-converter": '<svg viewBox="0 0 200 100"><path class="m-line draw" d="M0 70 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40 h14 v-40 h14 v40"/></svg>',
    "line-follower": '<svg viewBox="0 0 200 100"><path class="m-axis" d="M10 70 C 50 70, 60 20, 100 30 S 150 90, 190 40"/><circle class="m-dot follow" r="5"/></svg>',
  };

  // sort the existing sections into the case-study headings by what they are about
  const kind = (s) => /^(why|why i built it|problem)/i.test(s.heading) ? "problem"
    : /valid|test|result/i.test(s.heading) ? "results"
    : /next|status|learned|limit|future/i.test(s.heading) ? "limits" : "approach";
  const secs = { problem: [], approach: [], results: [], limits: [] };
  (p.sections || []).forEach((s) => secs[kind(s)].push(s));
  const figs = (p.figures || []).filter((f) => !f.hero);
  const heroFig = (p.figures || []).find((f) => f.hero);
  const galleryPh = (p.gallery || []).map((g) => ({ type: "placeholder", caption: g.placeholder }));
  const figsAfter = (k) => [...figs.filter((f) => f.after === k), ...(k === "approach" ? galleryPh : [])].map(figure);

  function figure(f) {
    if (f.type === "image") return h("figure", { class: "fig" }, h("img", { src: f.src, alt: f.caption || p.title, loading: "lazy" }), f.caption ? h("figcaption", {}, h("b", { class: "mono" }, "Fig."), f.caption) : null);
    if (f.type === "flow") return h("figure", { class: "fig flow" }, h("ol", {}, f.steps.map(([a, b], i) => h("li", {}, h("span", { class: "n mono" }, pad(i + 1)), h("strong", {}, a), h("small", {}, b)))), f.caption ? h("figcaption", {}, h("b", { class: "mono" }, "Fig."), f.caption) : null);
    return h("figure", { class: "fig slot" }, h("div", { class: "mono" }, "Figure to add"), h("figcaption", {}, f.caption || ""));
  }
  const block = (s) => h("div", { class: "sub" }, h("h3", {}, s.heading), h("p", {}, s.body));

  // the sections, in case-study order; each is skipped when there is nothing real to put in it
  const out = [];
  const add = (id, title, nodes) => { const n = nodes.flat(2).filter(Boolean); if (n.length) out.push({ id, title, node: h("section", { class: "cs-sec", id }, h("h2", {}, h("span", { class: "mono" }, pad(out.length + 1)), title), n) }); };
  add("overview", "Overview", [p.summary ? h("p", { class: "big" }, p.summary) : null, figsAfter("overview")]);
  add("problem", "Problem", [secs.problem.map(block), figsAfter("problem")]);
  add("approach", "Design approach", [secs.approach.map(block), figsAfter("approach")]);
  add("specs", "Key specifications", [(p.specs || []).length ? h("dl", { class: "specs" }, p.specs.map(([k, v]) => h("div", {}, h("dt", { class: "mono" }, k), h("dd", {}, v)))) : null]);
  const c = p.contribution;
  add("contribution", "My contribution", [c && c.mine && c.mine.length ? h("div", { class: "contrib" }, h("div", {}, h("h3", { class: "mono" }, "Mine"), h("ul", {}, c.mine.map((t) => h("li", {}, t)))), c.team && c.team.length ? h("div", {}, h("h3", { class: "mono" }, "Team"), h("ul", {}, c.team.map((t) => h("li", {}, t)))) : null) : null]);
  add("results", "Testing and results", [(p.results || []).length ? h("div", { class: "stats2" }, p.results.map((r) => h("div", {}, h("b", {}, r.v), h("span", {}, r.l)))) : null, secs.results.map(block), figsAfter("results")]);
  add("limits", "Limitations and next steps", [secs.limits.map(block), figsAfter("limits")]);
  if ((p.todo || []).length) add("todo", "Still to document", [h("p", { class: "note" }, p.stub ? "This write-up is still being put together. Here is what the finished page will cover." : "Details I still need to add to this page."), h("ul", { class: "todo-list" }, p.todo.map((t) => h("li", {}, t)))]);

  const meta = [["Category", p.type === "hardware" ? "Hardware" : "Software"], p.role ? ["Role", p.role] : null, p.team ? ["Team", p.team] : null, ["Dates", p.dates || String(p.year || "")], ["Status", p.status]].filter((m) => m && m[1]);
  const header = h("header", { class: "pghead" },
    MOTIFS[p.slug] ? (() => { const d = document.createElement("div"); d.className = "motif"; d.setAttribute("aria-hidden", "true"); d.innerHTML = MOTIFS[p.slug]; return d; })() : null,
    h("a", { class: "back mono", href: "index.html#projects" }, "← All projects"),
    h("p", { class: "kicker mono" }, "Project " + pad(idx + 1) + " · Case study"),
    h("h1", {}, p.title), h("p", { class: "lead" }, p.tagline || ""),
    h("dl", { class: "meta" }, meta.map(([k, v]) => h("div", {}, h("dt", { class: "mono" }, k), h("dd", {}, v))), (p.tags || []).length ? h("div", { class: "tools" }, h("dt", { class: "mono" }, "Tools"), h("dd", {}, p.tags.map((t) => h("span", { class: "chip" }, t)))) : null),
    heroFig ? figure(heroFig) : null);

  const toc = h("nav", { class: "toc", "aria-label": "On this page" }, h("p", { class: "mono" }, "On this page"), out.map((s, i) => h("a", { href: "#" + s.id }, h("i", { class: "mono" }, pad(i + 1)), s.title)));
  const links = (p.links || []).length ? h("div", { class: "cs-links" }, p.links.map((l, i) => h("a", { class: "btn" + (i === 0 ? " primary" : ""), href: l.href }, l.label + " ↗"))) : null;
  const nav = h("a", { class: "next-proj", href: "project.html?p=" + next.slug }, h("small", { class: "mono" }, "Next project"), h("strong", {}, next.title), h("span", {}, "→"));

  main.replaceChildren(header, h("div", { class: "cs" }, toc, h("div", { class: "cs-body" }, out.map((s) => s.node), links, nav)));

  // sticky action bar: one primary action, and the way on to the next project
  const primary = (p.links || [])[0];
  const bar = h("div", { class: "actionbar", "aria-label": "Project actions" },
    h("span", { class: "ab-title" }, p.title),
    primary ? h("a", { class: "btn primary", href: primary.href }, primary.label + " ↗") : null,
    h("a", { class: "btn", href: "project.html?p=" + next.slug }, "Next: " + next.title + " →"));
  document.body.append(bar);
  const onScroll = () => bar.classList.toggle("on", scrollY > 520);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // contents rail highlights the section being read
  if ("IntersectionObserver" in window) {
    const links2 = [...toc.querySelectorAll("a")];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links2.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-30% 0px -60% 0px" });
    out.forEach((s) => io.observe(s.node));
  }
  const lenis = window.Lenis && !reduce ? new window.Lenis({ lerp: 0.09 }) : null;
  if (lenis) { const tick = (t) => { lenis.raf(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  toc.addEventListener("click", (e) => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); const t = document.querySelector(a.getAttribute("href")); if (t) lenis ? lenis.scrollTo(t, { offset: -24 }) : t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
})();
