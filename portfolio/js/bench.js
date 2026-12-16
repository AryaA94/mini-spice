// The workbench around the fixture plate: the vise that holds it, the PCB
// magazine and parts feeder the pick-and-place works from, and my gear. Three
// things on the bench open projects: the scope (mini-spice), the e-paper
// display and the LED cube.
//
// Units are mm, like the rest of the scene. Nothing here knows about the
// page; board.js passes in what it needs and calls update() every frame.

import * as THREE from "./three.module.min.js";
import { RoundedBoxGeometry } from "./RoundedBoxGeometry.js";
import { toonMat, outlineChildren } from "./toon.js";

const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
// a box with softened edges: looks manufactured instead of blocky, for almost no cost
let RSEG = 3;
const rbox = (w, h, d, r, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, RSEG, Math.min(r, w / 2, h / 2, d / 2)), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const cyl = (r, h, mat, x = 0, y = 0, z = 0, seg = 32) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

const INKC = "#1c1626";

// flat orange planks with a few chunky grain strokes and simple knots
function woodTexture() {
  const r = rng(5), W = 1024, H = 512;
  const t = canvasTex(W, H, (x) => {
    const planks = 4, tones = ["#171521", "#1b1927", "#14121d", "#1e1c2b"];
    for (let p = 0; p < planks; p++) {
      const y0 = (p * H) / planks, ph = H / planks;
      x.fillStyle = tones[p % tones.length]; x.fillRect(0, y0, W, ph);
      x.lineCap = "round";
      for (let k = 0; k < 16; k++) {
        const y = y0 + 8 + r() * (ph - 16), x0 = r() * W, len = 120 + r() * 360, amp = 2 + r() * 5;
        x.strokeStyle = r() < 0.7 ? "rgba(0,0,0,.45)" : "rgba(167,139,250,.07)";
        x.lineWidth = 2 + r() * 3;
        x.beginPath();
        for (let X = 0; X <= len; X += 20) { const Y = y + Math.sin((X + x0) * 0.02) * amp; X ? x.lineTo(x0 + X, Y) : x.moveTo(x0, Y); }
        x.stroke();
      }
      if (p % 2 === 0) {
        const cx = 120 + r() * (W - 240), cy = y0 + ph * 0.5, rx = 16 + r() * 10;
        x.strokeStyle = "rgba(0,0,0,0)"; x.lineWidth = 0;
        for (let k = 3; k > 0; k--) { x.beginPath(); x.ellipse(cx, cy, rx * k * 0.55, rx * k * 0.25, 0, 0, 7); x.stroke(); }
      }
      x.fillStyle = "#08070d"; x.fillRect(0, y0, W, 4);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.6, 1.6);
  return t;
}

// pegboard on the wall behind the bench, with outlined tools hanging on it
function pegboardTexture() {
  const W = 1024, H = Math.round(W * 0.42), s = W / 2048;
  return canvasTex(W, H, (x) => {
    x.fillStyle = "#0e0c16"; x.fillRect(0, 0, W, H);
    for (let Y = 18 * s; Y < H; Y += 36 * s) for (let X = 18 * s; X < W; X += 36 * s) {
      x.fillStyle = "#05040a"; x.beginPath(); x.arc(X, Y, 4.5 * s, 0, 7); x.fill();
    }
    x.lineJoin = "round";
    // every shape: crisp offset shadow, fill, outline
    const shape = (fill, draw) => {
      x.save(); x.translate(7 * s, 9 * s); x.fillStyle = "rgba(0,0,0,.55)"; draw(); x.fill(); x.restore();
      x.fillStyle = fill; draw(); x.fill();
      x.strokeStyle = "rgba(167,139,250,.35)"; x.lineWidth = 2.5 * s; draw(); x.stroke();
    };
    const rect = (X, Y, w, h, r = 0) => () => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
    const circ = (X, Y, rad) => () => { x.beginPath(); x.arc(X, Y, rad, 0, 7); };
    const screwdriver = (X, Y, col, len) => { shape("#8b8aa0", rect(X - 4 * s, Y + 95 * s, 8 * s, len * s)); shape(col, rect(X - 15 * s, Y, 30 * s, 100 * s, 12 * s)); };
    const pliers = (X, Y, col) => { shape("#8b8aa0", rect(X - 11 * s, Y - 70 * s, 22 * s, 75 * s, 4 * s)); shape(col, rect(X - 15 * s, Y, 13 * s, 200 * s, 6 * s)); shape(col, rect(X + 3 * s, Y, 13 * s, 200 * s, 6 * s)); };
    const spool = (X, Y, col) => { shape("#1c1830", circ(X, Y, 58 * s)); shape(col, circ(X, Y, 44 * s)); shape("#1c1830", circ(X, Y, 13 * s)); };
    shape("#6b6a80", rect(160 * s, 90 * s, 46 * s, 520 * s, 4 * s));
    x.fillStyle = INKC; for (let k = 0; k < 40; k++) x.fillRect(160 * s, (104 + k * 12) * s, (k % 5 ? 12 : 22) * s, 3 * s);
    [["#6d3fc4"], ["#a78bfa"], ["#8a8aa3"], ["#5b4a8f"]].forEach(([c], k) => screwdriver((300 + k * 62) * s, 110 * s, c, 120 + k * 20));
    pliers(640 * s, 170 * s, "#a78bfa");
    pliers(780 * s, 160 * s, "#6d3fc4");
    spool(1300 * s, 200 * s, "#a78bfa"); spool(1440 * s, 200 * s, "#8a8aa3"); spool(1580 * s, 200 * s, "#5b4a8f");
    spool(1370 * s, 360 * s, "#6d3fc4"); spool(1510 * s, 360 * s, "#c4b0ff");
    ["#a78bfa", "#6d3fc4", "#8a8aa3", "#5b4a8f", "#c4b0ff"].forEach((c, k) => shape(c, rect((1700 + k * 62) * s, 520 * s, 54 * s, 70 * s, 8 * s)));
  });
}

function blobTexture() {
  return canvasTex(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  }, false);
}
function matTexture() {
  return canvasTex(512, 512, (x, W, H) => {
    x.fillStyle = "#150f26"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(167,139,250,.10)"; x.lineWidth = 1;
    for (let k = 0; k <= W; k += 16) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, H); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(W, k); x.stroke(); }
    x.strokeStyle = "rgba(167,139,250,.22)"; x.lineWidth = 2;
    for (let k = 0; k <= W; k += 80) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, H); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(W, k); x.stroke(); }
  });
}

/**
 * Build the bench. `o` gives:
 *   stock      the plate's extents (scene: x = X, z = -Y)
 *   benchY     height of the bench top
 *   epaperTex  the e-paper "now playing" texture
 *   lite       true on phones: fewer details
 * Returns { group, magazine, feeder, clickables, update(now, powered) }.
 */
export function buildBench(o) {
  const g = new THREE.Group();
  const S = o.stock, Y = o.benchY;
  const backZ = -S.y[1], frontZ = -S.y[0], zc = (backZ + frontZ) / 2;
  const M = {
    steel: toonMat({ color: 0x6f6d85, metalness: 1, roughness: 0.35 }),
    dark: toonMat({ color: 0x2b2e33, metalness: 0.5, roughness: 0.5 }),
    black: toonMat({ color: 0x141416, roughness: 0.6 }),
    vise: toonMat({ color: 0x2a2542, metalness: 0.35, roughness: 0.5 }),
    alu: toonMat({ color: 0x77758d, metalness: 1, roughness: 0.4 }),
    tray: toonMat({ color: 0x1d1f22, roughness: 0.8 }),
  };
  const blob = blobTexture();
  const shadow = (x, z, w, d, op = 1) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, opacity: op }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, Y + 0.3, z);
    g.add(m);
  };

  // --- bench top
  RSEG = o.lite ? 2 : 3;
  const woodMap = woodTexture();
  woodMap.anisotropy = o.lite ? 4 : 8;
  const top = new THREE.Mesh(new THREE.BoxGeometry(1600, 40, 1000), toonMat({ map: woodMap, roughness: 0.72 }));
  top.userData.noOutline = true;
  top.position.set(0, Y - 20, zc);
  top.receiveShadow = true;
  g.add(top);

  // --- the wall behind the bench: pegboard and tools
  {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(1700, 714), toonMat({ map: pegboardTexture(), roughness: 0.9 }));
    wall.position.set(0, Y + 357, backZ - 330);
    wall.receiveShadow = true;
    g.add(wall);
  }

  // --- a desk lamp: a warm pool of light on the plate
  let lamp = null;
  {
    const lm = toonMat({ color: 0x2a2c31, metalness: 0.6, roughness: 0.35 });
    const L = new THREE.Group();
    L.add(cyl(40, 10, lm));
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 260, 12), lm);
    arm1.position.set(0, 135, 0); arm1.rotation.z = -0.35;
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 220, 12), lm);
    arm2.position.set(-95, 290, 0); arm2.rotation.z = 1.15;
    const shade = new THREE.Mesh(new THREE.ConeGeometry(42, 70, 28, 1, true), toonMat({ color: 0x2a2c31, metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide }));
    shade.position.set(-185, 300, 0); shade.rotation.z = 0.55;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false }));
    bulb.position.set(-178, 288, 0);
    for (const m of [arm1, arm2, shade]) { m.castShadow = true; L.add(m); }
    L.add(bulb);
    L.position.set(470, Y, backZ - 40);
    L.rotation.y = -0.7;
    g.add(L);
    shadow(470, backZ - 40, 140, 140);
  }

  // --- cutting mat on the right
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(330, 300), toonMat({ map: matTexture(), roughness: 0.9 }));
  mat.rotation.x = -Math.PI / 2;
  mat.position.set(305, Y + 0.2, zc + 70);
  mat.receiveShadow = true;
  g.add(mat);

  // --- the vise holding the plate
  {
    const len = frontZ - backZ;
    g.add(rbox(150, S.z[0] - Y, len, 4, M.vise, 0, Y, zc));
    g.add(rbox(170, 12, 24, 2.5, M.vise, 0, S.z[0], backZ - 12)); // fixed jaw
    g.add(rbox(170, 12, 24, 2.5, M.vise, 0, S.z[0], frontZ + 12)); // moving jaw
    g.add(box(160, 10, 3, M.steel, 0, S.z[0] + 2, backZ - 1.5));
    g.add(box(160, 10, 3, M.steel, 0, S.z[0] + 2, frontZ + 1.5));
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 70, 24), M.steel);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(0, (Y + S.z[0]) / 2 - 8, frontZ + 34);
    g.add(screw);
    const crank = box(80, 6, 6, M.steel, 0, (Y + S.z[0]) / 2 - 11, frontZ + 66);
    g.add(crank);
    shadow(0, zc, 240, len + 80, 0.9);
  }

  // --- PCB magazine (boards) and parts feeder, behind the plate
  const magazine = new THREE.Vector3(-82, Y, backZ - 100);
  const feeder = new THREE.Vector3(96, Y, backZ - 100);
  {
    const m = new THREE.Group();
    m.add(box(176, 6, 116, M.alu));
    for (const sx of [-1, 1]) {
      m.add(box(6, 46, 116, M.alu, sx * 85, 6, 0));
      for (let k = 0; k < 4; k++) m.add(box(4, 1.5, 112, M.steel, sx * 80.5, 10 + k * 11, 0));
    }
    m.position.copy(magazine);
    g.add(m);
    shadow(magazine.x, magazine.z, 230, 170, 0.8);
    const f = new THREE.Group();
    f.add(rbox(124, 10, 124, 4, M.tray));
    for (let k = 1; k < 3; k++) { f.add(box(1.5, 4, 116, M.dark, -60 + k * 40, 10, 0)); f.add(box(116, 4, 1.5, M.dark, 0, 10, -60 + k * 40)); }
    const label = new THREE.Mesh(new THREE.PlaneGeometry(60, 9), new THREE.MeshBasicMaterial({ map: canvasTex(256, 40, (x) => { x.fillStyle = "#e3b25a"; x.font = '700 26px "JetBrains Mono", monospace'; x.fillText("FEEDER", 70, 29); }), transparent: true }));
    label.position.set(0, 7, 60.2);
    f.add(label);
    f.position.copy(feeder);
    g.add(f);
    shadow(feeder.x, feeder.z, 170, 170, 0.8);
  }
  // pick points in the feeder's 3x3 compartments
  const feederSlots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) feederSlots.push(new THREE.Vector3(feeder.x - 40 + c * 40, Y + 10, feeder.z - 40 + r * 40));

  const clickables = [];
  const clickable = (group, key, w, h, d) => {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    hit.position.y = h / 2;
    group.add(hit);
    clickables.push({ key, hit, group });
  };

  // --- oscilloscope (opens mini-spice: it plots the same kind of waveforms)
  const scope = (() => {
    const grp = new THREE.Group();
    grp.add(rbox(300, 150, 130, 10, M.dark));
    grp.add(rbox(306, 14, 136, 6, M.black, 0, -2, 0));
    grp.add(rbox(172, 112, 6, 4, M.black, -55, 24, 64)); // screen bezel
    const screenTex = canvasTex(512, 320, () => {});
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(160, 100), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
    screen.position.set(-55, 80, 65.3);
    grp.add(screen);
    for (let k = 0; k < 3; k++) for (let r = 0; r < 2; r++) {
      const kn = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 8, 20), M.black);
      kn.rotation.x = Math.PI / 2;
      kn.position.set(70 + k * 28, 105 - r * 40, 68);
      grp.add(kn);
    }
    for (let k = 0; k < 4; k++) grp.add(box(14, 7, 4, M.alu, 70 + k * 20, 28, 66));
    grp.position.set(-305, Y, zc - 70);
    grp.rotation.y = 0.5;
    g.add(grp);
    shadow(-305, zc - 70, 380, 260);
    clickable(grp, "mini-spice", 300, 150, 130);
    let last = -1;
    return {
      draw(now, on) {
        if (now - last < 66) return;
        last = now;
        const c = screenTex.image, x = c.getContext("2d"), W = c.width, H = c.height;
        x.fillStyle = "#06120f"; x.fillRect(0, 0, W, H);
        x.strokeStyle = "rgba(120,200,180,.18)"; x.lineWidth = 1;
        for (let k = 0; k <= 10; k++) { x.beginPath(); x.moveTo((k * W) / 10, 0); x.lineTo((k * W) / 10, H); x.stroke(); }
        for (let k = 0; k <= 8; k++) { x.beginPath(); x.moveTo(0, (k * H) / 8); x.lineTo(W, (k * H) / 8); x.stroke(); }
        x.font = '600 18px "JetBrains Mono", monospace'; x.fillStyle = "#e3b25a";
        x.fillText("mini-spice · RLC step", 14, 26);
        if (on) {
          // an underdamped step response, sweeping across like a live capture
          const t = (now / 1000) % 4, sweep = Math.min(1, t / 2.2);
          x.strokeStyle = "#ffd65a"; x.lineWidth = 3; x.shadowColor = "#ffd65a"; x.shadowBlur = 8;
          x.beginPath();
          for (let X = 0; X <= W * sweep; X += 3) {
            const u = X / W * 10;
            const v = u < 1 ? 0 : 1 - Math.exp(-(u - 1) * 0.55) * Math.cos((u - 1) * 3.4);
            const Yp = H * 0.78 - v * H * 0.42;
            X ? x.lineTo(X, Yp) : x.moveTo(X, Yp);
          }
          x.stroke();
          x.shadowBlur = 0;
        }
        screenTex.needsUpdate = true;
      },
    };
  })();

  // --- soldering station and iron
  {
    const st = new THREE.Group();
    st.add(rbox(110, 90, 140, 10, M.dark));
    const disp = new THREE.Mesh(new THREE.PlaneGeometry(56, 26), new THREE.MeshBasicMaterial({ map: canvasTex(224, 104, (x) => { x.fillStyle = "#1b0d06"; x.fillRect(0, 0, 224, 104); x.fillStyle = "#ff7a2f"; x.font = '700 44px "JetBrains Mono", monospace'; x.fillText("IRON", 50, 68); }), toneMapped: false }));
    disp.position.set(0, 60, 70.2);
    st.add(disp);
    const kn = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 10, 24), M.black);
    kn.rotation.x = Math.PI / 2; kn.position.set(0, 25, 72);
    st.add(kn);
    st.position.set(300, Y, backZ - 60);
    st.rotation.y = -0.45;
    g.add(st);
    shadow(300, backZ - 60, 200, 200);
    // iron in its coil holder
    const holder = new THREE.Group();
    holder.add(cyl(32, 10, M.black));
    const helix = new THREE.Curve();
    helix.getPoint = (t) => new THREE.Vector3(Math.cos(t * Math.PI * 12) * 13, 14 + t * 80 * Math.sin(0.9), Math.sin(t * Math.PI * 12) * 13 + t * 80 * Math.cos(0.9));
    const coil = new THREE.Mesh(new THREE.TubeGeometry(helix, 220, 1.4, 6, false), M.steel);
    coil.castShadow = true;
    holder.add(coil);
    const iron = new THREE.Group();
    iron.add(cyl(9, 70, toonMat({ color: 0x4f2683, roughness: 0.5 }), 0, 0, 0));
    iron.add(cyl(3, 50, M.steel, 0, 70, 0, 16));
    const tipc = new THREE.Mesh(new THREE.ConeGeometry(3, 14, 16), M.dark);
    tipc.position.y = 127; iron.add(tipc);
    iron.rotation.x = Math.PI / 2 - 0.9;
    iron.position.set(0, 18, -12);
    holder.add(iron);
    holder.add(cyl(14, 12, toonMat({ color: 0x8b7bb8, metalness: 0.8, roughness: 0.6 }), 26, 0, 22));
    holder.position.set(415, Y, backZ + 30);
    holder.rotation.y = Math.PI + 0.5;
    g.add(holder);
    shadow(415, backZ + 30, 120, 120);
  }

  // --- the e-paper desk display on its 15° dock (opens that project)
  {
    const dev = new THREE.Group();
    const caseMat = toonMat({ color: 0xc9c5dc, roughness: 0.65 });
    const body = new THREE.Group();
    body.add(rbox(135, 84, 31, 6, caseMat, 0, 0, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(92, 69), toonMat({ map: o.epaperTex, roughness: 0.9 }));
    scr.position.set(-8, 42, 15.7);
    body.add(scr);
    for (const yy of [10, 74]) body.add(box(118, 0.6, 0.8, toonMat({ color: 0xa7a3bd }), -8, yy, 15.6));
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 4, 24), M.dark);
    collar.rotation.z = Math.PI / 2; collar.position.set(69.5, 42, 0);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), M.black);
    knob.position.set(74, 42, 0);
    body.add(collar, knob);
    body.rotation.x = -0.26; // 15° back
    body.position.set(0, 10, 0);
    dev.add(body);
    dev.add(rbox(120, 10, 46, 4, caseMat, 0, 0, -8)); // dock
    dev.position.set(262, Y, zc + 40);
    dev.rotation.y = -0.4;
    g.add(dev);
    shadow(262, zc + 40, 200, 140);
    clickable(dev, "epaper-display", 150, 100, 60);
  }

  // --- the real LED cube (opens that project)
  const cubeLeds = [];
  {
    const cube = new THREE.Group();
    cube.add(box(64, 3, 64, toonMat({ color: 0x2a2838, roughness: 0.7 })));
    const lm = (i) => toonMat({ color: 0xb8d3ff, emissive: 0x3d7bff, emissiveIntensity: 0, roughness: 0.15, transparent: true, opacity: 0.85 });
    for (let l = 0; l < 3; l++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const mat = lm();
      const m = new THREE.Mesh(new THREE.SphereGeometry(3, 14, 10), mat);
      m.position.set((c - 1) * 18, 14 + l * 16, (r - 1) * 18);
      cube.add(m);
      if (o.glow) o.glow(m, mat, 22);
      cubeLeds.push({ mat, l, r, c });
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cube.add(cyl(0.5, 46, M.steel, (c - 1) * 18, 3, (r - 1) * 18, 6));
    cube.position.set(-250, Y, frontZ - 30);
    cube.rotation.y = 0.3;
    g.add(cube);
    shadow(-250, frontZ - 30, 110, 110);
    clickable(cube, "led-matrix", 70, 60, 70);
  }

  // --- multimeter with its leads
  {
    const mm = new THREE.Group();
    mm.add(rbox(88, 34, 170, 12, toonMat({ color: 0x3a2a63, roughness: 0.55 })));
    mm.add(rbox(74, 6, 150, 6, M.black, 0, 30, 0));
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(58, 28), new THREE.MeshBasicMaterial({ map: canvasTex(232, 112, (x) => { x.fillStyle = "#9fae94"; x.fillRect(0, 0, 232, 112); x.fillStyle = "#1d241a"; x.font = '700 64px "JetBrains Mono", monospace'; x.fillText("3.30", 40, 82); x.font = '600 22px "JetBrains Mono", monospace'; x.fillText("V", 196, 82); }) }));
    lcd.rotation.x = -Math.PI / 2; lcd.position.set(0, 38.2, -45);
    mm.add(lcd);
    const dial = cyl(22, 5, M.dark, 0, 38, 20);
    mm.add(dial);
    mm.position.set(-385, Y, frontZ - 10);
    mm.rotation.y = 0.35;
    g.add(mm);
    shadow(-385, frontZ - 10, 150, 230);
    for (const [col, dx] of [[0xa78bfa, -14], [0x1b1b1d, 14]]) {
      const pts = [new THREE.Vector3(dx, 38, 70), new THREE.Vector3(dx * 2, 30, 120), new THREE.Vector3(dx * 4 + 40, 4, 160), new THREE.Vector3(dx * 3 + 120, 4, 120)];
      const lead = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 2.2, 8, false), toonMat({ color: col, roughness: 0.5 }));
      lead.castShadow = true;
      mm.add(lead);
    }
  }

  // --- solder spool and a (Western purple) mug
  if (!o.lite) {
    const sp = new THREE.Group();
    sp.add(cyl(30, 4, M.dark), cyl(30, 4, M.dark, 0, 26), cyl(22, 22, M.alu, 0, 4));
    sp.position.set(180, Y, frontZ + 50);
    g.add(sp);
    shadow(180, frontZ + 50, 90, 90);
    const mug = new THREE.Group();
    const mugMat = toonMat({ color: 0x4f2683, roughness: 0.35 });
    mug.add(cyl(40, 95, mugMat));
    const handle = new THREE.Mesh(new THREE.TorusGeometry(24, 6, 12, 24, Math.PI), mugMat);
    handle.rotation.z = -Math.PI / 2; handle.position.set(40, 48, 0);
    mug.add(handle);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(36, 32), toonMat({ color: 0x2a160b, roughness: 0.2 }));
    coffee.rotation.x = -Math.PI / 2; coffee.position.y = 86;
    mug.add(coffee);
    mug.position.set(420, Y, frontZ + 30);
    g.add(mug);
    shadow(420, frontZ + 30, 120, 120);
  }

  outlineChildren(g);

  return {
    group: g,
    magazine,
    feederSlots,
    clickables,
    update(now, powered) {
      scope.draw(now, powered);
      const t = now / 1000, mode = Math.floor(t / 4) % 3;
      for (const L of cubeLeds) {
        let lit;
        if (mode === 0) lit = L.l === Math.floor(t * 3) % 3;
        else if (mode === 1) lit = (L.c + L.r + L.l) % 3 === Math.floor(t * 4) % 3;
        else lit = L.l * 9 + L.r * 3 + L.c === Math.floor(t * 9) % 27;
        L.mat.emissiveIntensity = powered && lit ? 3 : 0;
      }
    },
  };
}
