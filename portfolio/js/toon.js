// Materials for the clean look: matte, softly shaded, no outlines. (The outline code below is
// kept only for the X-ray view, which draws part silhouettes in a thin cyan line.)
//
// Cheap on purpose. Toon materials skip the physically-based lighting and the
// environment map the old look needed, and each object's outline is one extra
// mesh (the shape pushed outward along its normals and drawn inside-out), merged
// per object so it costs one draw call, not one per part.

import * as THREE from "./three.module.min.js";
import { mergeVertices, mergeGeometries } from "./BufferGeometryUtils.js";

export const INK = 0x1c1626; // default outline colour (outlines only show in X-ray now)

export let LITE = false; // phones get the cheaper Lambert material
export const setLite = (v) => { LITE = !!v; };

/** Realistic materials: PBR with the shared environment map; Lambert on low-end devices. */
export function toonMat(p = {}) {
  const { roughness, metalness, clearcoat, clearcoatRoughness, envMapIntensity, keepDark, ...rest } = p;
  if (LITE) {
    const m = new THREE.MeshLambertMaterial(rest);
    if (m.color && !p.map && metalness > 0.5 && !(p.emissive && p.emissiveIntensity > 0)) { const hsl = {}; m.color.getHSL(hsl); m.color.setHSL(hsl.h, hsl.s * 0.6, hsl.l + (1 - hsl.l) * 0.12); }
    return m;
  }
  const props = { ...rest, roughness, metalness }; if (envMapIntensity !== undefined) props.envMapIntensity = envMapIntensity;
  if (clearcoat !== undefined) return new THREE.MeshPhysicalMaterial({ ...props, clearcoat, clearcoatRoughness });
  return new THREE.MeshStandardMaterial(props);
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
let visible = false;

function qualifies(m) {
  if (!m.isMesh || m.isInstancedMesh || m.userData.noOutline || m.userData.isOutline) return false;
  const mat = m.material;
  if (!mat || Array.isArray(mat) || !(mat.isMeshLambertMaterial || mat.isMeshStandardMaterial) || mat.transparent || !mat.colorWrite) return false;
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
