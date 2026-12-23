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
  add("contribution", "My contribution", [c && c.mine && c.mine.length ? h("div", { class: "contrib" }, h("div", {}, h("h3", { class: "mono" }, "Mine"), h("ul", {}, c.mine.map((t) => h("li", {}, t)))), c.team && c.team.length ? h("div", {}, h("h3", { class: "mono" }, c.teamLabel || "Team"), h("ul", {}, c.team.map((t) => h("li", {}, t)))) : null) : null]);
  add("results", "Testing and results", [(p.results || []).length ? h("div", { class: "stats2" }, p.results.map((r) => h("div", {}, h("b", {}, r.v), h("span", {}, r.l)))) : null, secs.results.map(block), figsAfter("results")]);
  add("limits", "Limitations and next steps", [secs.limits.map(block), figsAfter("limits")]);
  if ((p.todo || []).length) add("todo", "Still to document", [h("p", { class: "note" }, p.stub ? "This write-up is still being put together. Here is what the finished page will cover." : "Details I still need to add to this page."), h("ul", { class: "todo-list" }, p.todo.map((t) => h("li", {}, t)))]);

  const meta = [["Category", p.type === "hardware" ? "Hardware" : "Software"], p.role ? ["Role", p.role] : null, p.team ? ["Team", p.team] : null, ["Dates", p.dates || String(p.year || "")], ["Status", p.status]].filter((m) => m && m[1]);
  const header = h("header", { class: "pghead" },
    window.MOTIFS && MOTIFS[p.slug] ? (() => { const d = document.createElement("div"); d.className = "motif"; d.setAttribute("aria-hidden", "true"); d.innerHTML = MOTIFS[p.slug]; return d; })() : null,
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

  document.querySelectorAll(".fig img").forEach((im) => { im.classList.add("ld"); const done = () => im.classList.add("in"); im.complete && im.naturalWidth ? done() : (im.addEventListener("load", done), im.addEventListener("error", done)); });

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
