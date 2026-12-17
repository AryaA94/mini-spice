// Prism: Paper's fluted-glass shader (its "prism" distortion and grain) refracting LIVE layers.
//
// The shader refracts one image. Here that image is a canvas the page repaints with whatever lies under the pane (the
// backdrop, a shadow, a figure as it is drawn right now), so the ribs bend things that move. Paper's mount only takes an
// <img>: it is mounted with a still of the canvas, then its own texture is refilled from the canvas. Paper's code is
// unchanged.
//
//   const under = document.createElement('canvas');               // as big as the pane, at devicePixelRatio
//   const pane = await flutedGlass(paneEl, under, { size: 0.6, distortion: 0.78, distortionShape: 'prism', shape: 'lines' });
//   paint(under); pane.update();                                   // after every repaint of what's under it
//   paintFrom(under, photo.canvas, paneEl, photoEl); pane.update();  // from a live layer, every frame it moves
import { paper } from './paper.js';

export async function flutedGlass(el, source, params = {}) {
  const still = new Image();
  still.src = source.toDataURL('image/png');
  await still.decode();
  const fx = await paper(el, 'fluted-glass', { image: still, fit: 'cover', colorBack: '#00000000', ...params });
  const m = fx.mount, gl = m.gl;
  const update = () => {
    const tex = m.textures.get('u_image'), unit = m.textureUnitMap.get('u_image');
    if (!tex) return;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    m.render(performance.now());
  };
  return { ...fx, update };
}

// Where drawImage puts a picture so it covers a box the way CSS object-fit: cover does, at object-position pos (0..1):
//   const r = coverRect(img.naturalWidth, img.naturalHeight, heroW, heroH, [0.6, 0.5]);
//   ctx.drawImage(img, r.x - paneX, r.y - paneY, r.w, r.h);   // the part of the backdrop under a pane at paneX, paneY
export function coverRect(iw, ih, bw, bh, pos = [0.5, 0.5]) {
  const k = Math.max(bw / iw, bh / ih), w = iw * k, h = ih * k;
  return { x: (bw - w) * pos[0], y: (bh - h) * pos[1], w, h };
}

// What lies under the pane, copied from a live layer (a depthLayer's canvas, which keeps its drawing buffer) into the
// pane's source canvas. Under a 3D parallax or anything else that moves, call it every frame and then pane.update(), or
// the glass shows a still world while everything round it moves.
//   loop(() => { paintFrom(under, photo.canvas, paneEl, photoEl); pane.update(); });
export function paintFrom(under, layerCanvas, pane, layerEl) {
  const r = pane.getBoundingClientRect(), L = layerEl.getBoundingClientRect();
  const sx = layerCanvas.width / L.width, sy = layerCanvas.height / L.height;
  const c = under.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, under.width, under.height);
  c.drawImage(layerCanvas, (r.left - L.left) * sx, (r.top - L.top) * sy, r.width * sx, r.height * sy, 0, 0, under.width, under.height);
}

