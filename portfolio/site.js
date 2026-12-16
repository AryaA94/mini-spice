(() => {
  "use strict";
  const P = window.PROJECTS || [], F = window.PROFILE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const safe = (u) => (/^\s*(javascript|data|vbscript):/i.test(String(u || "")) ? "#" : String(u || "#"));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // tiny DOM builder: text always goes in as text, never as HTML
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "href" || k === "src") e.setAttribute(k, safe(v));
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
    if (e.tagName === "A" && /^https?:/i.test(e.getAttribute("href") || "")) { e.target = "_blank"; e.rel = "noopener noreferrer"; }
    return e;
  }
  window.AA = { $, $$, h, reduce, toast, copy };

  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1800);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg || "Copied"); }
    catch (e) { toast("Press Ctrl+C to copy"); }
  }

  const root = document.documentElement;
  const cssVar = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  AA.cssVar = cssVar;

  /* ---------- text from profile ---------- */
  $("#lede").textContent = F.intro || "";
  const now = (F.about && F.about.now) || [];
  $("#status").textContent = (now.find((t) => /open to/i.test(t)) || "").replace(/^./, (m) => m.toUpperCase());
  const lk = (n) => ((F.links || []).find((l) => l.label === n) || {}).href;
  for (const [id, n] of [["#gh", "GitHub"], ["#li", "LinkedIn"]]) { const a = $(id), u = lk(n); if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; } else a.remove(); }

  // lead may contain <em>…</em>; build it without innerHTML
  const lead = $("#about-lead");
  String((F.about && F.about.lead) || "").split(/(<em>.*?<\/em>)/g).forEach((s) => {
    const m = s.match(/^<em>(.*)<\/em>$/);
    lead.append(m ? h("em", {}, m[1]) : document.createTextNode(s.replace(/<[^>]+>/g, "")));
  });
  for (const t of (F.about && F.about.paragraphs) || []) $("#about-body").append(h("p", {}, t));
  // portrait slot: shows PROFILE.photo if set, otherwise a quiet placeholder
  $("#portrait").append(F.photo ? h("img", { src: F.photo, alt: "Portrait of " + (F.name || "me"), loading: "lazy" }) : h("div", { class: "pt-ph mono" }, h("b", {}, "AA"), h("span", {}, "[Add a photo: set PROFILE.photo in projects.js]")));
  const building = P.filter((p) => /in progress/i.test(p.status || "")).map((p) => p.title).join(", ");
  for (const [k, v] of [["Part", F.name], ["Package", F.role], ["Location", F.location], ["Focus", "Hardware, and the software around it"], ["Building", building], ["Status", ((F.about && F.about.now) || []).find((t) => /open to/i.test(t))]]) if (v) $("#sc-rows").append(h("div", {}, h("dt", { class: "mono" }, k), h("dd", {}, v)));
  for (const n of F.nowRunning || []) {
    const li = h(n.slug ? "button" : "div", { class: "proc" + (n.open ? " open" : ""), type: n.slug ? "button" : null }, h("span", { class: "led" }), h("span", { class: "pt" }, h("b", {}, n.label), h("small", {}, n.detail)), n.slug ? h("span", { class: "go" }, "→") : null);
    if (n.slug) li.addEventListener("click", () => go("p/" + n.slug));
    $("#now-list").append(h("li", {}, li));
  }

  const email = F.email || "";
  $("#email").textContent = email;
  const gmail = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(email);
  $("#contact-actions").append(
    h("a", { class: "btn primary", href: gmail }, "Open in Gmail"),
    ...(F.links || []).map((l) => h("a", { class: "btn ghost-btn", href: l.href }, l.label + " ↗"))
  );

  /* ---------- project cards ---------- */
  const grid = $("#grid");
  const ref = (i) => "P" + String(i + 1).padStart(2, "0");
  P.forEach((p, i) => {
    const specs = (p.specs || []).slice(0, 3);
    const card = h("button", { class: "pcard card", type: "button", "data-type": p.type, "data-slug": p.slug, "aria-label": "Open " + p.title },
      p.cover ? h("div", { class: "cover", style: "background-image:url('" + encodeURI(safe(p.cover)) + "')", role: "img", "aria-label": p.title }) : null,
      h("div", { class: "p-top mono" }, h("span", {}, ref(i) + " · " + (p.year || "")), h("span", { class: "p-type " + p.type }, p.type)),
      h("h3", {}, p.title),
      h("p", { class: "tag" }, p.tagline || ""),
      specs.length ? h("dl", { class: "p-specs" }, specs.map(([k, v]) => h("div", {}, h("dt", { class: "mono" }, k), h("dd", {}, v)))) : null,
      h("div", { class: "p-foot mono" }, h("span", {}, p.status || ""), h("span", { class: "p-open" }, "Open →"))
    );
    card.addEventListener("click", () => go("p/" + p.slug));
    card.addEventListener("pointermove", (e) => { const r = card.getBoundingClientRect(); card.style.setProperty("--mx", e.clientX - r.left + "px"); card.style.setProperty("--my", e.clientY - r.top + "px"); });
    grid.append(card);
  });
  // a featured (wide) first card only when the visible count is odd, so rows stay full
  function layout() {
    const vis = $$(".pcard").filter((c) => !c.hidden && !c.dataset.tagmiss);
    $$(".pcard").forEach((c) => c.classList.remove("is-first"));
    if (vis.length % 2 === 1) vis[0].classList.add("is-first");
  }
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-f]"); if (!b) return;
    $$("#filters button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $$(".pcard").forEach((c) => { c.hidden = b.dataset.f !== "all" && c.dataset.type !== b.dataset.f; });
    layout();
  });
  layout(); AA.layout = layout;

  /* ---------- detail drawer ---------- */
  const drawer = $("#drawer"), scrim = $("#scrim"), dbody = $("#d-body");
  let openIdx = -1, opener = null;
  function openProject(slug) {
    const i = P.findIndex((p) => p.slug === slug); if (i < 0) return closeProject(true);
    const p = P[i]; openIdx = i; let n = 0;
    const at = () => ({ style: "--i:" + n++ });
    dbody.replaceChildren(...[
      h("p", { class: "d-ref mono", ...at() }, ref(i) + " · " + p.type + " · " + (p.dates || p.year || "") + (p.status ? " · " + p.status : "")),
      h("h2", { id: "d-title", ...at() }, p.title),
      h("p", { class: "d-tag", ...at() }, p.tagline || ""),
      (p.tags || []).length ? h("div", { class: "chips", ...at() }, p.tags.map((t) => h("span", { class: "chip" }, t))) : null,
      p.cover ? h("img", { class: "d-cover", src: p.cover, alt: p.title + " photo", ...at() }) : null,
      h("p", { class: "d-summary", ...at() }, p.summary || ""),
      (p.specs || []).length ? h("dl", { class: "facts2", ...at() }, p.specs.map(([k, v]) => h("div", {}, h("dt", { class: "mono" }, k), h("dd", {}, v)))) : null,
      (p.sections || []).map((s) => h("div", { class: "d-sec", ...at() }, h("h3", {}, s.heading), h("p", {}, s.body))),
      (p.gallery || []).map((g) => h("div", { class: "ph", ...at() }, g.placeholder || "[Photo]")),
      (p.links || []).length ? h("div", { class: "row wrap", ...at() }, p.links.map((l, j) => h("a", { class: "btn" + (j === 0 ? " primary" : ""), href: l.href }, l.label + " ↗"))) : null,
      h("button", { type: "button", class: "next-proj", ...at(), onclick: () => go("p/" + P[(i + 1) % P.length].slug) }, h("small", { class: "mono" }, "Next project"), h("strong", {}, P[(i + 1) % P.length].title), h("span", {}, "→")),
      (p.todo || []).length ? h("div", { class: "todo", ...at() }, h("h3", {}, "Still to add"), h("ul", {}, p.todo.map((t) => h("li", {}, t)))) : null
    ].flat().filter(Boolean));
    if (drawer.hidden) {
      opener = document.activeElement; drawer.hidden = false; scrim.hidden = false;
      document.body.style.overflow = "hidden"; window.AA.lenis && window.AA.lenis.stop();
      requestAnimationFrame(() => { drawer.classList.add("on"); scrim.classList.add("on"); });
      setTimeout(() => $("#d-close").focus(), 60);
    }
    drawer.scrollTop = 0;
  }
  function closeProject(silent) {
    if (drawer.hidden) return;
    drawer.classList.remove("on"); scrim.classList.remove("on"); document.body.style.overflow = ""; window.AA.lenis && window.AA.lenis.start();
    setTimeout(() => { drawer.hidden = true; scrim.hidden = true; }, reduce ? 0 : 380);
    openIdx = -1; if (opener && opener.focus && !silent) opener.focus();
  }
  $("#d-close").addEventListener("click", () => go("projects"));
  scrim.addEventListener("click", () => go("projects"));
  $("#d-prev").addEventListener("click", () => go("p/" + P[(openIdx + P.length - 1) % P.length].slug));
  $("#d-next").addEventListener("click", () => go("p/" + P[(openIdx + 1) % P.length].slug));
  drawer.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = $$("a[href], button", drawer).filter((x) => !x.disabled && x.offsetParent !== null); if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* ---------- routing: #p/slug opens a project, other hashes are sections ---------- */
  function go(hash) { location.hash = hash; }
  function route() {
    const hsh = decodeURIComponent(location.hash.slice(1));
    const slug = hsh.startsWith("p/") ? hsh.slice(2) : P.some((p) => p.slug === hsh) ? hsh : null;
    if (slug) openProject(slug); else closeProject();
  }
  window.addEventListener("hashchange", route);

  /* ---------- active section in the rail, reveal on scroll ---------- */
  const links = $$("#rail-nav a");
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.dataset.s === e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
    $$("main section.block").forEach((s) => so.observe(s));
    const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } }), { threshold: .08 });
    $$(".block-head, .grid > *, .lab, .about > *, .contact").forEach((el) => { el.classList.add("rv"); ro.observe(el); });
  }

  /* ---------- command palette ---------- */
  const pal = $("#palette"), pq = $("#pal-q"), plist = $("#pal-list");
  let items = [], sel = 0, palOpener = null;
  const actions = () => [
    ...P.map((p, i) => ({ label: p.title, hint: "Project · " + p.type, run: () => go("p/" + p.slug) })),
    ...[["Projects", "projects"], ["Lab", "lab"], ["About", "about"], ["Contact", "contact"]].map(([l, id]) => ({ label: l, hint: "Section", run: () => { go(id); } })),
    { label: "Lab: Circuit solver", hint: "Lab", run: () => AA.openTab && AA.openTab("spice") },
    { label: "Lab: Toolpath viewer", hint: "Lab", run: () => AA.openTab && AA.openTab("path") },
    { label: "Lab: RC filter", hint: "Lab", run: () => AA.openTab && AA.openTab("rc") },
    { label: "Lab: LED cube designer", hint: "Lab", run: () => AA.openTab && AA.openTab("cube") },
    { label: "3D workbench", hint: "Page", run: () => { location.href = "board.html"; } },
    ...(F.links || []).map((l) => ({ label: l.label, hint: "Link", run: () => window.open(safe(l.href), "_blank", "noopener,noreferrer") })),
  ];
  function renderPal() {
    const q = pq.value.trim().toLowerCase();
    items = actions().filter((a) => !q || (a.label + " " + a.hint).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, items.length - 1));
    plist.replaceChildren(...items.map((a, i) => { const li = h("li", { role: "option", id: "pal-" + i, "aria-selected": String(i === sel) }, h("span", {}, a.label), h("small", {}, a.hint)); li.addEventListener("click", () => runPal(i)); li.addEventListener("pointermove", () => { if (sel !== i) { sel = i; mark(); } }); return li; }));
    if (!items.length) plist.append(h("li", {}, "Nothing matches"));
  }
  function mark() { $$("#pal-list li").forEach((li, i) => li.setAttribute("aria-selected", String(i === sel))); const c = $("#pal-" + sel); if (c) { c.scrollIntoView({ block: "nearest" }); pq.setAttribute("aria-activedescendant", c.id); } }
  function openPal() { if (!pal.hidden) return; palOpener = document.activeElement; pal.hidden = false; pq.value = ""; sel = 0; renderPal(); pq.focus(); }
  function closePal() { if (pal.hidden) return; pal.hidden = true; if (palOpener && palOpener.focus) palOpener.focus(); }
  function runPal(i) { const a = items[i]; if (!a) return; pal.hidden = true; a.run(); }
  $("#open-palette").addEventListener("click", openPal);
  pal.addEventListener("pointerdown", (e) => { if (e.target === pal) closePal(); });
  pq.addEventListener("input", () => { sel = 0; renderPal(); });
  pq.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === "Enter") { e.preventDefault(); runPal(sel); }
  });
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ""));
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === "/" && !typing && pal.hidden) { e.preventDefault(); openPal(); }
    else if (e.key === "Escape") { if (!pal.hidden) closePal(); else if (!drawer.hidden) go("projects"); }
  });

  route();
})();
