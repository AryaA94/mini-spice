// 3D parallax: a photograph and its depth map (white = near) drawn in WebGL, each pixel moved by its own depth, so near
// parts travel further than far ones and the picture turns into a 3D scene (a "3D photo").
//
//   const photo = await depthLayer(el, { src: 'img/photo.webp', depth: 'img/photo-depth.png', position: [0.6, 0.5] });
//   photo.set({ shift: [-60, -20] });   // css px that a point at depth 1 moves; points at `focus` stay put
//   photo.set({ zoom: 0.18 });          // the near parts come forward (grow) about `anchor`, the far ones don't
//   photo.set({ lit: 0.7 });            // cross-fades to a second picture of the same scene (`lit`), in place
//
// The picture covers the layer like CSS `object-fit: cover`, with `position` as `object-position` (0..1), so a cut-out
// drawn with the same settings stays on its photograph at any size. Or give `rect` (fractions of the layer: x, y, w, h,
// or a function (w, h) => [...] for layouts that change with the width) to place a cut-out anywhere in a layer that
// covers the whole hero, with room around it to move and grow. edge: 'clamp' repeats the picture's edge pixels where the
// move reveals past them (a full photo); 'clear' leaves them transparent (a cut-out).
//
// Keep each step in the depth map wider than the largest shift in px, or the warp folds there and draws an edge twice
// (scripts/depth_prep.py does this).
const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_tex, u_litTex, u_depth;
uniform vec2 u_res, u_img, u_pos, u_shift, u_anchor, u_move;
uniform vec4 u_rect;                     // the picture's place in the layer (uv); w 0: cover the layer
uniform float u_focus, u_zoom, u_scale, u_lit, u_opacity, u_clamp;
in vec2 uv; out vec4 o;
vec2 fit(vec2 q) {                       // layer uv (y down) to picture uv: cover, at object-position u_pos
  if (u_rect.z > 0.) return (q - u_rect.xy) / u_rect.zw;
  float ia = u_img.x / u_img.y, ca = u_res.x / u_res.y;
  vec2 t = q;
  if (ca > ia) { float v = ia / ca; t.y = u_pos.y * (1. - v) + q.y * v; }
  else { float v = ca / ia; t.x = u_pos.x * (1. - v) + q.x * v; }
  return t;
}
void main() {
  vec2 q = vec2(uv.x, 1. - uv.y);
  vec2 p = (q - u_anchor - u_move / u_res) / u_scale + u_anchor;
  // backward mapping: find the point s drawn at p. A point at depth d is drawn at
  // anchor + (s - anchor) * (1 + zoom * (d - focus)) + shift * (d - focus); a smooth depth map converges in a few steps
  vec2 k = u_shift / u_res, s = p;
  for (int i = 0; i < 12; i++) {
    float d = texture(u_depth, fit(s)).r - u_focus;
    s = u_anchor + (p - k * d - u_anchor) / (1. + u_zoom * d);
  }
  vec2 t = fit(s);
  // no early return before sampling: a texture read in a branch only some pixels take gets no mip level it can trust,
  // and draws a grey line along the picture's edge
  float inside = u_clamp > .5 ? 1. : step(0., t.x) * step(t.x, 1.) * step(0., t.y) * step(t.y, 1.);
  t = clamp(t, vec2(0.0005), vec2(0.9995));
  vec4 c = mix(texture(u_tex, t), texture(u_litTex, t), u_lit);
  o = vec4(c.rgb * c.a, c.a) * u_opacity * inside;
}`;

function load(src) {
  if (src instanceof HTMLImageElement || src instanceof HTMLCanvasElement) return Promise.resolve(src);
  const im = new Image(); im.crossOrigin = 'anonymous'; im.src = src; return im.decode().then(() => im);
}

export async function depthLayer(el, { src, depth, lit = null, ...opts }) {
  const [im, dm, li] = await Promise.all([load(src), load(depth), lit ? load(lit) : null]);
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  el.append(canvas);
  // preserveDrawingBuffer: another canvas (a glass pane, a still) can copy what is drawn
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('depth.js needs WebGL2');
  const sh = (type, s) => { const x = gl.createShader(type); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = (unit, image, mips) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  tex(0, im, true); tex(1, li || im, true); tex(2, dm, false);
  const U = (n) => gl.getUniformLocation(prog, n);
  const st = { shift: [0, 0], focus: 0.1, zoom: 0, scale: 1, anchor: [0.5, 0.5], move: [0, 0], position: [0.5, 0.5],
    rect: null, lit: 0, opacity: 1, edge: 'clamp', ...opts };
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(el.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(el.clientHeight * dpr));
  };
  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(U('u_tex'), 0); gl.uniform1i(U('u_litTex'), 1); gl.uniform1i(U('u_depth'), 2);
    gl.uniform2f(U('u_res'), el.clientWidth, el.clientHeight);
    gl.uniform2f(U('u_img'), iw, ih);
    gl.uniform2f(U('u_pos'), ...st.position);
    const r = typeof st.rect === 'function' ? st.rect(el.clientWidth, el.clientHeight) : st.rect;
    gl.uniform4f(U('u_rect'), ...(r || [0, 0, 0, 0]));
    gl.uniform2f(U('u_shift'), ...st.shift);
    gl.uniform2f(U('u_anchor'), ...st.anchor);
    gl.uniform2f(U('u_move'), ...st.move);
    gl.uniform1f(U('u_focus'), st.focus);
    gl.uniform1f(U('u_zoom'), st.zoom);
    gl.uniform1f(U('u_scale'), st.scale);
    gl.uniform1f(U('u_lit'), lit ? st.lit : 0);
    gl.uniform1f(U('u_opacity'), st.opacity);
    gl.uniform1f(U('u_clamp'), st.edge === 'clamp' ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  resize(); draw();
  // resized a frame later: drawing inside the observer's own callback trips its loop warning in Safari
  new ResizeObserver(() => requestAnimationFrame(() => { resize(); draw(); })).observe(el);
  return { canvas, image: im, state: st, set(q) { Object.assign(st, q); draw(); }, draw };
}
