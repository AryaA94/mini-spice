// Cartoon look: flat "cel" shading and black outlines, and little else.
//
// Cheap on purpose. Toon materials skip the physically-based lighting and the
// environment map the old look needed, and each object's outline is one extra
// mesh (the shape pushed outward along its normals and drawn inside-out), merged
// per object so it costs one draw call, not one per part.

import * as THREE from "./three.module.min.js";
import { mergeVertices, mergeGeometries } from "./BufferGeometryUtils.js";

export const INK = 0x1c1626; // outline colour: a very dark purple, softer than pure black

// three light steps: shadow, mid, lit
const steps = new Uint8Array([105, 175, 255]);
export const gradient = new THREE.DataTexture(steps, steps.length, 1, THREE.RedFormat);
gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
gradient.generateMipmaps = false;
gradient.needsUpdate = true;

/**
 * Drop-in for MeshStandardMaterial / MeshPhysicalMaterial: takes the same
 * properties and ignores the ones toon shading has no use for (roughness,
 * metalness, clearcoat). Metals read as lighter colours, dark colours are lifted
 * a little so their outlines still show, and colours are nudged more saturated.
 */
export function toonMat(p = {}) {
  const { roughness, metalness, clearcoat, clearcoatRoughness, envMapIntensity, ...rest } = p;
  const m = new THREE.MeshToonMaterial({ ...rest, gradientMap: gradient });
  if (m.color && !p.map) {
    const hsl = {};
    m.color.getHSL(hsl);
    let { h, s, l } = hsl;
    if (!(p.emissive && p.emissiveIntensity > 0)) {
      if (metalness > 0.5) { l = l + (1 - l) * 0.18; s *= 0.6; }
      if (l < 0.2 && !p.keepDark) l = 0.2 + l * 0.35;
      s = Math.min(1, s * 1.12 + (s > 0.05 ? 0.04 : 0));
    }
    m.color.setHSL(h, s, l);
  }
  return m;
}

/* ---------- outlines ---------- */

const hullMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, fog: false });
hullMat.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nattribute float aT;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normalize(normal) * aT;");
};
const OUTLINE_TYPES = new Set(["BoxGeometry", "RoundedBoxGeometry", "CylinderGeometry", "SphereGeometry", "ConeGeometry", "TorusGeometry"]);
const registry = [];
let visible = true;

function qualifies(m) {
  if (!m.isMesh || m.isInstancedMesh || m.userData.noOutline || m.userData.isOutline) return false;
  const mat = m.material;
  if (!mat || Array.isArray(mat) || !mat.isMeshToonMaterial || mat.transparent || !mat.colorWrite) return false;
  return OUTLINE_TYPES.has(m.geometry.type);
}
function relativeMatrix(m, root) {
  const mat = new THREE.Matrix4();
  for (let o = m; o && o !== root; o = o.parent) { o.updateMatrix(); mat.premultiply(o.matrix); }
  return mat;
}

/**
 * Add one merged outline mesh to `root` covering every qualifying mesh below it
 * (skipping sub-groups that already have their own outline). Returns the outline.
 * `scale` makes lines thicker or thinner overall.
 */
export function outlineGroup(root, scale = 0.7) {
  const parts = [];
  const walk = (o) => {
    for (const c of o.children) {
      if (c.userData.outlined || c.userData.isOutline) continue;
      if (qualifies(c)) {
        const g = c.geometry;
        const box = (g.boundingBox || (g.computeBoundingBox(), g.boundingBox)).clone();
        const size = box.getSize(new THREE.Vector3());
        const s = new THREE.Vector3().setFromMatrixScale(c.matrix);
        const dim = Math.max(size.x * s.x, size.y * s.y, size.z * s.z);
        if (dim >= 2) {
          const hull = new THREE.BufferGeometry();
          hull.setAttribute("position", g.attributes.position.clone());
          if (g.index) hull.setIndex(g.index.clone());
          const merged = mergeVertices(hull, 1e-3); // shared corners, so smooth normals
          merged.applyMatrix4(relativeMatrix(c, root));
          merged.computeVertexNormals();
          const t = Math.min(1.25, Math.max(0.42, dim * 0.022)) * scale * (g.type === "BoxGeometry" ? 1.45 : 1);
          merged.setAttribute("aT", new THREE.BufferAttribute(new Float32Array(merged.attributes.position.count).fill(t), 1));
          parts.push(merged);
        }
      }
      walk(c);
    }
  };
  walk(root);
  root.userData.outlined = true;
  if (!parts.length) return null;
  const geo = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  const mesh = new THREE.Mesh(geo, hullMat);
  mesh.userData.isOutline = true;
  mesh.visible = visible;
  mesh.frustumCulled = false;
  root.add(mesh);
  registry.push(mesh);
  return mesh;
}

/** Outline each child group of `root` on its own (so it can move alone), then
 *  whatever meshes sit directly under `root` together. */
export function outlineChildren(root, scale = 0.7) {
  for (const c of root.children) if (c.isGroup && !c.userData.outlined && !c.userData.isOutline) outlineGroup(c, scale);
  return outlineGroup(root, scale);
}

/** tint every outline (used by the X-ray view) */
export function setOutlineColor(hex) { hullMat.color.set(hex); }

export function setOutlinesVisible(v) {
  visible = v;
  for (const m of registry) m.visible = v;
}

/** An outline for one plain box (the machined plate, whose own mesh is a height map). */
export function outlineBox(w, h, d, thickness = 0.9) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.deleteAttribute("normal"); g.deleteAttribute("uv");
  const merged = mergeVertices(g, 1e-3);
  merged.computeVertexNormals();
  merged.setAttribute("aT", new THREE.BufferAttribute(new Float32Array(merged.attributes.position.count).fill(thickness * 1.45), 1));
  const mesh = new THREE.Mesh(merged, hullMat);
  mesh.userData.isOutline = true;
  mesh.visible = visible;
  registry.push(mesh);
  return mesh;
}
