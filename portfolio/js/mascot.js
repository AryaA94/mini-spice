// A small cartoon chip that lives next to the name. Its eyes follow the cursor
// (or whatever you're hovering on the board), it bounces when you poke it, and
// its speech bubble says something about the thing you're pointing at.
//
// Pure DOM and CSS, so it costs next to nothing. To use your own drawing
// instead, set `mascot: "img/me.png"` in PROFILE (projects.js): it is shown in
// place of the chip and still bounces and talks (the eyes just don't move).

const LINES = [
  "Hi! Click any tag to open a project.",
  "I live on this board. Hover things, they react.",
  "No time for 3D? \"See all projects\" skips it.",
  "Tap the glowing tags. They're all real projects.",
];

export function initMascot({ root, bubble, image }) {
  if (!root) return { say() {}, focus() {}, release() {}, react() {} };
  if (image) {
    root.innerHTML = `<img class="mascot-img" src="${image.replace(/"/g, "")}" alt="">`;
    root.classList.add("custom");
  }
  const pupils = [...root.querySelectorAll(".pupil")];
  let target = null, raf = 0, px = 0, py = 0, hideT = 0, happyT = 0, line = 0;

  function aim(x, y) {
    if (!pupils.length) return;
    const r = root.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.4);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
    root.style.setProperty("--ex", `${((dx / d) * 5 * k).toFixed(2)}px`);
    root.style.setProperty("--ey", `${((dy / d) * 4 * k).toFixed(2)}px`);
  }
  addEventListener("pointermove", (e) => {
    px = e.clientX; py = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; aim(target ? target.x : px, target ? target.y : py); });
  }, { passive: true });

  function say(text, ms = 4500) {
    clearTimeout(hideT);
    if (!bubble) return;
    if (!text) { bubble.classList.remove("on"); return; }
    bubble.textContent = text;
    bubble.classList.remove("on");
    void bubble.offsetWidth; // restart the pop-in
    bubble.classList.add("on");
    if (ms) hideT = setTimeout(() => bubble.classList.remove("on"), ms);
  }
  function happy(ms = 1300) {
    root.classList.add("happy");
    clearTimeout(happyT);
    happyT = setTimeout(() => root.classList.remove("happy"), ms);
  }
  function react() {
    root.classList.remove("jump");
    void root.offsetWidth;
    root.classList.add("jump");
    happy();
  }
  root.addEventListener("pointerenter", () => happy(2500));
  root.addEventListener("pointerleave", () => { if (!root.classList.contains("jump")) root.classList.remove("happy"); });
  root.addEventListener("click", () => { react(); say(LINES[line++ % LINES.length], 5000); });
  root.addEventListener("animationend", () => root.classList.remove("jump"));

  return {
    say,
    react,
    /** look at a screen point and say something about what's there */
    focus(text, x, y) { target = { x, y }; aim(x, y); happy(1600); if (text) say(text, 0); },
    release() {
      target = null;
      aim(px, py);
      clearTimeout(hideT);
      hideT = setTimeout(() => bubble && bubble.classList.remove("on"), 900);
    },
  };
}
