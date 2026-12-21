/* Characters, part 1: Chocolate, the roof bunny, shared faces.
   Every kind shares one interface:
   TH.kinds[k] = { w, h, head(it), mouth(it), hand(it,side), draw(c,it,t) }  - origin is bottom centre, up is negative y.
   it.r is the live look: pose ('stand','sit','lie','drag','bounce'), blink, munch, happy, flop (ear angle), up (arms 0..1), foam. */
'use strict';
(() => {
  const { el, paint, ball, line } = TH;
  const INK = TH.INK = '#5c3a55';
  const dots = TH.dots = (c, ps, r, col, ry) => { c.fillStyle = col; for (const p of ps) { el(c, p[0], p[1], r, ry || r); c.fill(); } };
  const eyes = TH.eyes = (c, r, x, y, s = 1) => {
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 2.4 * s;
    for (const q of [-1, 1]) {
      if (r.pose === 'lie' || r.blink) { c.beginPath(); c.arc(q * x, y - s, 4.4 * s, .3, 2.84); c.stroke(); }
      else if (r.happy) { c.beginPath(); c.arc(q * x, y + 3 * s, 4.6 * s, 3.4, 6.02); c.stroke(); }
      else { dots(c, [[q * x, y]], 4.3 * s, INK, 5.6 * s); dots(c, [[q * x + 1.5 * s, y - 2 * s]], 1.7 * s, '#fff'); dots(c, [[q * x - 1.4 * s, y + 2.4 * s]], .9 * s, '#fff'); }
    }
  };
  const mouth = TH.mouth = (c, r, x, y, s = 1, t = 0) => {
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2 * s;
    if (r.munch) { el(c, x, y + 2 * s, 5 * s, (2.5 + 2.5 * Math.abs(Math.sin(t * 11))) * s); c.fillStyle = '#b5485f'; c.fill(); c.stroke(); }
    else if (r.happy || r.pose === 'bounce' || r.pose === 'drag') { c.beginPath(); c.moveTo(x - 6 * s, y - 1); c.quadraticCurveTo(x, y + 12 * s, x + 6 * s, y - 1); c.closePath(); c.fillStyle = '#c9566d'; c.fill(); c.stroke(); }
    else { c.beginPath(); c.arc(x, y - 2 * s, 5 * s, .5, 2.64); c.stroke(); }
  };
  const blush = TH.blush = (c, x, y, s = 1) => dots(c, [[-x, y], [x, y]], 6 * s, 'rgba(255,110,140,.34)', 3.8 * s);

  /* ===== sprites: expensive drawings rendered once ===== */
  const sprites = new Map();
  TH.spriteRes = 3;
  TH.clearSprites = () => sprites.clear();
  TH.sprite = (c, key, x, y, w, h, fn) => {
    let k = sprites.get(key); const q = TH.spriteRes;
    if (!k) { k = TH.canvas(w * q, h * q); const g = k.getContext('2d'); g.scale(q, q); g.translate(-x, -y); fn(g); sprites.set(key, k); }
    c.drawImage(k, x, y, w, h);
  };

  const foam = (c, t) => {
    for (const [x, y, q] of [[-17, -98, 9], [17, -98, 9], [-7, -105, 12], [9, -106, 11], [0, -117, 9], [4, -126, 5.5]]) {
      el(c, x, y + Math.sin(t * 3 + x) * .6, q); const g = c.createRadialGradient(x - 2, y - 3, 1, x, y, q); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dff1fb');
      c.fillStyle = g; c.fill(); c.strokeStyle = '#a9cfe6'; c.lineWidth = 1.5; c.stroke();
    }
  };

  /* ===== Chocolate: caramel, big floppy side ears, white paws with gold stitches, a few soft tufts for the fluff ===== */
  const CH = '#dea368', CL = '#f3cf9f';
  // a soft rounded lock of fluff, pointing up from (0,0)
  const tuft = (c, x, y, w, h, rot, col) => { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(-w, 2); c.bezierCurveTo(-w, -h * .6, -w * .3, -h, w * .25, -h); c.bezierCurveTo(w * .8, -h * .9, w * 1.1, -h * .3, w, 2); paint(c, col, -h, 2); c.restore(); };
  const bib = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 7, x + w, y); c.quadraticCurveTo(x + w * 1.05, y + h * .5, x + w * .55, y + h * .62); c.quadraticCurveTo(x + w * .4, y + h * .95, x, y + h); c.quadraticCurveTo(x - w * .4, y + h * .95, x - w * .55, y + h * .62); c.quadraticCurveTo(x - w * 1.05, y + h * .5, x - w, y); c.closePath(); c.fillStyle = CL; c.fill(); };
  TH.choc = (c, r, t) => {
    const f = r.flop || 0, up = r.up || 0, wig = Math.sin(t * 2) * .03;
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 21, -88); c.scale(s, 1); c.rotate(.16 + wig - f);
      c.beginPath(); c.moveTo(-4, -8); c.bezierCurveTo(14, -19, 46, -15, 54, 2); c.bezierCurveTo(58, 12, 51, 20, 42, 19); c.quadraticCurveTo(36, 26, 27, 21); c.quadraticCurveTo(19, 25, 13, 18); c.bezierCurveTo(4, 17, -4, 12, -6, 8); c.closePath(); paint(c, TH.dark(CH, .05), -18, 24);
      c.beginPath(); c.moveTo(12, -4); c.bezierCurveTo(24, -10, 42, -7, 46, 3); c.bezierCurveTo(47, 12, 24, 14, 14, 9); c.quadraticCurveTo(8, 4, 12, -4); c.closePath(); c.fillStyle = '#f4c3a6'; c.fill(); c.restore();
    }
    const paw = (x, y, rot) => { c.save(); c.translate(x, y); c.rotate(rot); ball(c, 0, 0, 10, 7.8, '#fffdf8'); for (const q of [-1, 0, 1]) line(c, [q * 4.6, 6.4, q * 5.4, 1.5, q * 3.2, -2], '#dba92f', 1.7); c.restore(); };
    const sit = r.pose === 'sit' || r.pose === 'bounce', kick = r.pose === 'drag' ? Math.sin(t * 9) * 2 : 0;
    for (const s of [-1, 1]) { ball(c, s * (sit ? 18 : 14) + s * kick, sit ? -13 : -14, 14, 12, CH); paw(s * (sit ? 22 : 16) + s * kick, -8, s * .1); }
    c.beginPath(); c.moveTo(-15, -62); c.bezierCurveTo(-32, -44, -31, -11, 0, -11); c.bezierCurveTo(31, -11, 32, -44, 15, -62); c.closePath(); paint(c, CH, -62, -10); bib(c, 0, -55, 13, 25);
    const wc = r.w && (r.w.c || TH.OUTC[r.w.v] || '#f79ab8'), slv = wc && TH.outfitSleeve(r.w.v, wc); if (wc) { c.save(); c.translate(0, 13); c.scale(1.24, 1); TH.outfit(c, r.w.v, wc, 1); c.restore(); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * 18, -52); c.rotate(-s * (.42 + up * 1.9 + (r.hold && r.hold[s < 0 ? 0 : 1] ? .5 : 0))); TH.rr(c, -9, -7, 18, 31, 9); paint(c, TH.lite(CH, .06), -7, 24); if (slv && slv[0]) { TH.rr(c, -10, -8, 20, slv[1] > .6 ? 25 : 16, 9); paint(c, slv[0], -8, 18); } paw(0, 24, 0); c.restore(); }
    for (const s of [-1, 1]) for (const [y, k] of [[-72, 1], [-64, .85]]) tuft(c, s * 25, y, 5.5 * k, 12 * k, s * (2 + (y + 72) * .05), CH);
    c.beginPath(); c.moveTo(-32, -84); c.bezierCurveTo(-32, -116, 32, -116, 32, -84); c.bezierCurveTo(33, -62, 18, -54, 0, -54); c.bezierCurveTo(-18, -54, -33, -62, -32, -84); c.closePath(); paint(c, CH, -110, -54);
    if (!r.foam) { tuft(c, -8, -104, 6, 11, -.55, CH); tuft(c, 8, -104, 6, 10, .6, CH); tuft(c, 0, -105, 7, 15, .08, TH.lite(CH, .12)); c.fillStyle = TH.lite(CH, .26); el(c, 0, -101, 12.5, 4); c.fill(); }
    TH.shine(c, -15, -98, 6, 3, -.5, .4);
    el(c, 0, -67, 14.5, 10.5); c.fillStyle = CL; c.fill();
    blush(c, 21, -71, .95); eyes(c, r, 13, -82, 1.05);
    el(c, 0, -73, 4.2, 3); c.fillStyle = '#8f5348'; c.fill(); TH.shine(c, -1.2, -74, 1.3, .8, 0, .7);
    if (r.munch || r.happy || r.pose === 'bounce' || r.pose === 'drag') mouth(c, r, 0, -67, .85, t);
    else { c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round'; for (const q of [-3.2, 3.2]) { c.beginPath(); c.arc(q, -68.5, 3.2, .15, 2.99); c.stroke(); } }
    if (r.foam) foam(c, t);
  };

  /* ===== roof bunny: round, white, big sparkly eyes. Ears droop softly at rest and shoot up for a jump (r.perk 0..1) ===== */
  TH.bunny = (c, r, t) => {
    const col = '#fffaf5', d = 1 - (r.perk || 0), f = (r.flop || 0) * 5, hx = -9;
    for (const [x, y, q] of [[38, -11, 8], [45, -17, 8], [38, -23, 8], [37, -17, 8]]) ball(c, x, y, q, q, '#ffffff', 2); el(c, 38, -17, 8, 8); c.fillStyle = '#fff'; c.fill();
    ball(c, 12, -22, 29, 22, col); ball(c, 25, -6, 12, 6.5, col, 2.2);
    if (r.w) { c.save(); c.translate(13, 20); c.rotate(-.06); c.scale(1.02, .8); TH.outfit(c, r.w.v, r.w.c || TH.OUTC[r.w.v] || '#f79ab8', 1); c.restore(); }
    for (const s of [-1, 1]) {
      const w = Math.sin(t * 1.3 + s) * 1.2, ear = (col2, lw) => { c.beginPath(); c.moveTo(hx + s * 11, -62); c.quadraticCurveTo(hx + s * (13 + 9 * d), -62 - 38 - f * .5 + 4 * d, hx + s * (14 + 25 * d), -108 + 38 * d - f + w); c.strokeStyle = col2; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); };
      ear(TH.ink(col), 20.5); ear(col, 15.8); ear('#ffc9d7', 6.5);
    }
    ball(c, hx, -45, 30, 25, col); c.fillStyle = col; el(c, hx, -60, 17, 6); c.fill();
    for (const s of [-1, 1]) ball(c, hx + s * 10, -6, 8, 5.5, col, 2.2);
    c.save(); c.translate(hx, -44); blush(c, 19, 7, .95); eyes(c, r, 12, 0, 1.2); dots(c, [[0, 5.5]], 3, '#f58fa8', 2.2); mouth(c, r, 0, 11, .7, t); c.restore();
  };
})();
