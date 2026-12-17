// Print grain over the page: a tile of noise made once from a fixed seed and laid as a repeating background. Still on
// purpose: moving grain shimmers in a video encode and reads as noise, where still grain reads as paper or film.
//   grain(document.getElementById('grain'), { amount: 1, blend: 'soft-light', size: 320, scale: 1.5 });
export function grain(el, { size = 220, amount = 0.5, blend = 'soft-light', seed = 7, scale = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const im = ctx.createImageData(size, size);
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < size * size; i++) {
    // triangular around mid grey: most grains faint, a few strong, as in film
    const v = 128 + (rnd() + rnd() - 1) * 127 * amount;
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
  Object.assign(el.style, { backgroundImage: `url(${c.toDataURL('image/png')})`, backgroundSize: `${size * scale}px ${size * scale}px`,
    mixBlendMode: blend, pointerEvents: 'none' });
  return el;
}
