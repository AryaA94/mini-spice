// About portrait as a 3D photo: the skill's depthLayer moves each pixel by its depth (Depth Anything V2 Small, Apache-2.0),
// so the head and shoulders shift more than the room behind. A small, calm move that follows the pointer; on touch screens
// it sways slowly while on screen. The dither lens and the burst in fx.js / fx2.js sit above it.
import { depthLayer } from "./hero-kit/depth.js";
import { reducedMotion } from "./hero-kit/hero.js";
const box = document.getElementById("portrait"), img = box && box.querySelector("img");
try {
  if (img && document.createElement("canvas").getContext("webgl2")) {
    const holder = document.createElement("div"); holder.className = "pz"; box.prepend(holder);
    const layer = await depthLayer(holder, { src: img.getAttribute("src"), depth: "img/arya-depth.png", position: [0.5, 0.5], focus: 0.12 });
    img.style.visibility = "hidden";
    if (!reducedMotion) {
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0, hovering = false, run = false;
      const MAX = [22, 16];
      const frame = (now) => {
        if (!hovering && matchMedia("(pointer: coarse)").matches) { tx = Math.sin(now / 2600) * MAX[0] * .7; ty = Math.sin(now / 1300) * MAX[1] * .5; }
        x += (tx - x) * .08; y += (ty - y) * .08;
        layer.set({ shift: [x, y], zoom: 0.05 + Math.hypot(x / MAX[0], y / MAX[1]) * 0.02 });
        raf = run || Math.abs(tx - x) + Math.abs(ty - y) > .05 ? requestAnimationFrame(frame) : 0;
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
      box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); hovering = true; tx = -((e.clientX - r.left) / r.width - .5) * 2 * MAX[0]; ty = -((e.clientY - r.top) / r.height - .5) * 2 * MAX[1]; kick(); });
      box.addEventListener("pointerleave", () => { hovering = false; tx = 0; ty = 0; kick(); });
      if (matchMedia("(pointer: coarse)").matches && "IntersectionObserver" in window) new IntersectionObserver((es) => { run = es[0].isIntersecting; if (run) kick(); }).observe(box);
    }
  }
} catch (e) { /* the plain photo stays */ }
