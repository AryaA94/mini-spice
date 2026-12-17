// Hero effect from the charles-hero-effects skill: a still grainy gradient in the brand's purple that blooms in behind
// the probe board. One effect, medium size, behind everything (the skill's rules 2 to 5). Still, not drifting, so the
// board stays the only thing that moves in the hero.
import { paper } from "./hero-kit/paper.js";
import { bloom, ease, animate, reducedMotion } from "./hero-kit/hero.js";
const el = document.getElementById("paint");
try {
  if (el && document.createElement("canvas").getContext("webgl2")) {
    await paper(el, "grain-gradient", {
      fit: "cover", colors: ["#07060b", "#1a0f36", "#3a1d78", "#6d3fc4"], colorBack: "#07060b",
      shape: "corners", softness: 1, intensity: 0.22, noise: 0.7, scale: 1.2, rotation: 160, offsetX: 0.25, offsetY: -0.1, speed: 0,
    });
    el.classList.add("ready");
    if (reducedMotion) bloom(el, 0.85, 0.1, 1, 900);
    else { bloom(el, 0.85, 0.1, 0, 900); setTimeout(() => animate(1.3, (p) => bloom(el, 0.85, 0.1, p, 900), ease.soft), 500); }
  }
} catch (e) { /* the page is already complete without it */ }
