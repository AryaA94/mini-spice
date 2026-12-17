// 3D bend: a sheet on the page (a scroll, a poster, a label, a ticket) whose two ends roll away from you in perspective
// while its middle stays flat.
//
//   const bend = await bendSheet(document.querySelector('#sheet'), { picture: 'img/sheet.png', ends: 'x', angle: 80 });
//   bend.set(p);       // 0 flat, 1 rolled
//   bend.engine;       // 'roll', 'canvas-ui' or 'flat'
//
// Two engines:
// - 'roll' (default): the kit's own roll (roll.js) of a picture of the sheet (scripts/shots.mjs --element). The sheet's
//   outline bends, its top and bottom edges curve in perspective, and it runs in every browser with WebGL2. The HTML
//   stays underneath at opacity 0, for screen readers and search.
// - 'canvas-ui': Canvas UI's Bend (scripts/install-canvas-ui.sh; pass its path as canvasUi). It folds the sheet's LIVE
//   HTML over virtual edges, inside the sheet's outline, which stays square: it is made for content that scrolls. It
//   needs Chrome's HTML-in-Canvas API: desktop Chrome has it; Safari, Firefox and every Android browser don't, and there
//   anything inside a <canvas layoutsubtree> isn't drawn at all. So the sheet stays ordinary HTML unless the API is there,
//   and without it this falls back to the roll (with a picture) or leaves the sheet flat.
//
// `sheet` must be positioned (absolute or relative) with a size. ends 'x' rolls the left and right ends, 'y' the top and
// bottom. zone: how much of each end rolls (under 1: a fraction of the sheet's length). behind: the colour behind the
// sheet, which the turned-away parts fade toward.
import { lerp, ease } from './hero.js';
import { rollLayer } from './roll.js';

export function supportsHtmlInCanvas() {
  if (/Android/i.test(navigator.userAgent)) return false;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  return Boolean(x && typeof x.drawElementImage === 'function' && typeof c.requestPaint === 'function');
}

export async function bendSheet(sheet, opts = {}) {
  const o = { engine: 'roll', ends: 'x', angle: 80, zone: 0.22, perspective: 0.9, fade: 0.5, behind: '#000000', rounding: 240, blur: 0,
    canvasUi: null, picture: null, ...opts };
  if (o.engine === 'canvas-ui' && o.canvasUi && supportsHtmlInCanvas()) {
    try {
      const b = await canvasUiBend(sheet, o);
      if (b) return b;
    } catch (e) { console.warn('bend.js: Canvas UI Bend failed, falling back', e); }
  }
  if (o.picture) {
    const layer = document.createElement('div');
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    for (const c of sheet.children) c.style.opacity = '0';
    sheet.append(layer);
    const r = await rollLayer(layer, { source: o.picture, ends: o.ends, zone: o.zone, angle: o.angle, perspective: o.perspective,
      fade: o.fade, behind: o.behind });
    return { engine: 'roll', set: (p) => r.set(ease.snappy(p)), update: r.update, canvas: r.canvas };
  }
  return { engine: 'flat', set() {} };
}

async function canvasUiBend(sheet, o) {
  const { createBend } = await import(new URL(o.canvasUi, document.baseURI).href);
  const W = sheet.clientWidth, H = sheet.clientHeight, x = o.ends === 'x';
  // Bend folds the top and bottom of a scrolling box, and only while there is something left to scroll that way. So the
  // sheet sits pinned (sticky) in the middle of a long empty scroll; for ends 'x' the whole box is turned a quarter and
  // the sheet turned back upright inside it.
  const along = x ? W : H, across = x ? H : W, SCROLL = 1200;
  const zone = o.zone < 1 ? o.zone * along : o.zone, persp = o.perspective < 10 ? o.perspective * along : o.perspective;
  const host = document.createElement('div');
  host.style.cssText = `position:absolute;left:${x ? W : 0}px;top:0;width:${across}px;height:${along}px;transform-origin:0 0;` +
    `transform:${x ? 'rotate(90deg)' : 'none'};background-color:${o.behind}`;
  const source = document.createElement('canvas');
  source.setAttribute('layoutsubtree', '');
  source.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  const content = document.createElement('div');
  content.style.cssText = 'position:relative;width:100%;height:100%;overflow:auto;scrollbar-width:none;background:transparent';
  const stick = document.createElement('div');
  stick.style.cssText = `position:sticky;top:0;width:${across}px;height:${along}px;margin-bottom:-${along}px;pointer-events:none`;
  const up = document.createElement('div');
  up.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;` +
    (x ? `transform:translateY(${W}px) rotate(-90deg)` : '');
  const spacer = document.createElement('div');
  spacer.style.height = `${along + 2 * SCROLL}px`;
  const out = document.createElement('canvas');
  out.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const kids = [...sheet.childNodes];
  up.append(...kids);
  stick.append(up); content.append(stick, spacer); source.append(content); host.append(source, out); sheet.append(host);
  const bend = createBend({ source, content, output: out }, { direction: 'in', top: true, bottom: true, angle: 1, zone,
    rounding: o.rounding, perspective: persp, ease: 1, smoothing: 0, tumble: 0, tilt: 0, fade: 0, blur: 0, momentum: 0,
    interactionRotation: x ? 90 : 0 });
  if (!bend) { sheet.append(...kids); host.remove(); return null; }       // put the sheet back as it was
  // the box only takes a scroll position once it has been laid out and painted: pin it every frame
  const pin = () => {
    if (Math.abs(content.scrollTop - SCROLL) > 0.5) { content.scrollTop = SCROLL; content.dispatchEvent(new Event('scroll')); }
    requestAnimationFrame(pin);
  };
  pin();
  return {
    engine: 'canvas-ui', bend,
    set(p) {
      const e = ease.snappy(p);
      bend.setOptions({ angle: lerp(1, o.angle, e), fade: o.fade * e, blur: o.blur * e });
    },
  };
}
