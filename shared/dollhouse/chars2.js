/* Characters, part 2: the girl, the tiny creatures, and the shared TH.kinds table. */
'use strict';
(() => {
  const { ink, lite, dark, rr, el, paint, ball, line, shine, heart, star, dots, INK, eyes, mouth, blush } = TH;

  /* ===== hair: drawn around a head at (0,-106) ===== */
  const hairBack = (c, v, h, sw) => {
    const p = () => paint(c, h, -140, -60);
    if (v === 'bob') { rr(c, -38, -139, 76, 66, [34, 34, 20, 20]); p(); }
    else if (v === 'long') { c.beginPath(); c.moveTo(-34, -112); c.bezierCurveTo(-42, -80, -40, -62, -34 + sw, -46); c.quadraticCurveTo(-18, -40, 0, -46); c.quadraticCurveTo(18, -40, 34 + sw, -46); c.bezierCurveTo(40, -62, 42, -80, 34, -112); c.closePath(); p(); }
    else if (v === 'pigtails') for (const s of [-1, 1]) { c.save(); c.translate(s * 31, -118); c.rotate(-s * .25 + sw * .03); c.beginPath(); c.moveTo(0, -5); c.bezierCurveTo(s * 26, -10, s * 28, 30, s * 9, 48); c.bezierCurveTo(s * 4, 34, -s * 4, 18, 0, -5); c.closePath(); paint(c, h, -8, 48); line(c, [s * 8, 4, s * 16, 18, s * 10, 36], lite(h, .3), 2); c.restore(); }
    else if (v === 'pony') { c.save(); c.translate(22, -132); c.rotate(sw * .03); c.beginPath(); c.moveTo(-4, 0); c.bezierCurveTo(22, -26, 48, 8, 30, 52); c.bezierCurveTo(24, 34, 10, 22, -4, 12); c.closePath(); paint(c, h, -14, 50); line(c, [10, -4, 28, 8, 27, 34], lite(h, .3), 2); c.restore(); }
    else if (v === 'buns') for (const s of [-1, 1]) { ball(c, s * 25, -137, 14, 13, h); c.beginPath(); c.arc(s * 25, -137, 7, .5, 4.2); c.strokeStyle = lite(h, .35); c.lineWidth = 2; c.stroke(); }
    else if (v === 'curly') { for (let i = 0; i < 13; i++) { const a = 2.5 + i / 12 * 4.4; ball(c, Math.cos(a) * 34, -106 + Math.sin(a) * 31, 13, 13, h, 2.4); } el(c, 0, -106, 34, 31); c.fillStyle = h; c.fill(); }
    else if (v === 'braids') for (const s of [-1, 1]) for (let i = 3; i >= 0; i--) { ball(c, s * (33 + i * 1.5) + sw * i * .5, -92 + i * 13, 9 - i * .8, 9, h, 2.2); if (i === 3) { el(c, s * 37 + sw * 1.6, -47, 5, 4); paint(c, '#f3738a', -51, -43, 1.6); } }
    else { rr(c, -35, -138, 70, 50, [34, 34, 16, 16]); p(); }
  };
  const hairFront = (c, v, h) => {
    c.beginPath(); c.moveTo(-33, -98); c.bezierCurveTo(-40, -150, 40, -150, 33, -98); c.quadraticCurveTo(31, -110, 24, -117);
    if (v === 'pixie') { c.quadraticCurveTo(10, -112, -4, -122); c.quadraticCurveTo(-12, -112, -24, -112); }
    else if (v === 'pony' || v === 'braids' || v === 'buns') { c.quadraticCurveTo(10, -120, 1, -130); c.quadraticCurveTo(-8, -119, -24, -116); }
    else if (v === 'curly') { c.quadraticCurveTo(18, -109, 11, -117); c.quadraticCurveTo(5, -108, -2, -117); c.quadraticCurveTo(-9, -109, -15, -117); c.quadraticCurveTo(-21, -109, -26, -113); }
    else { c.quadraticCurveTo(16, -113, 9, -113); c.quadraticCurveTo(0, -112, -9, -113); c.quadraticCurveTo(-17, -113, -24, -117); }
    c.quadraticCurveTo(-31, -109, -33, -98); c.closePath(); paint(c, h, -138, -100);
    c.save(); c.beginPath(); c.arc(0, -105, 27, 3.7, 4.5); c.strokeStyle = lite(h, .45); c.globalAlpha = .7; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); c.restore();
    if (v === 'pigtails') for (const s of [-1, 1]) ball(c, s * 31, -118, 5, 6, '#ffd97a', 2);
    if (v === 'pony') ball(c, 23, -130, 5, 6, '#ffd97a', 2);
  };

  /* ===== the girl ===== */
  const sitY = r => r.pose === 'sit' ? 23 : 0;
  const girlHand = (it, s) => { const r = it.r, held = r.hold && r.hold[s < 0 ? 0 : 1], u = r.up || 0, x = (held ? 37 : 32) + u * 2, y = (held ? -56 : -46) - u * 46; return { x: s * x, y: y + sitY(r) }; };
  TH.girl = (c, st, r, t) => {
    const sit = r.pose === 'sit', sw = Math.sin(t * 1.6) * 1.2 + (r.flop || 0) * 8, br = Math.sin(t * 2.2) * .7;
    c.save(); c.translate(0, sitY(r));
    c.save(); c.translate(0, br); hairBack(c, st.hair, st.hairC, sw); c.restore();
    const lc = TH.outfitLegs(st.outfit, st.outC), kick = r.pose === 'drag' || r.pose === 'bounce' ? Math.sin(t * 9) * 4 : 0, ly = sit ? -14 : -8;
    for (const s of [-1, 1]) {
      const fx = s * 9 - s * kick;
      line(c, [s * 8, -40, fx, ly], ink(st.skin), 14.5); line(c, [s * 8, -40, fx, ly], st.skin, 10);
      if (lc) { line(c, [s * 8.5, -40, fx, ly - 5], ink(lc), 17); line(c, [s * 8.5, -40, fx, ly - 5], lc, 12.5); }
      TH.shoe(c, st.shoes, fx, ly, s);
    }
    c.translate(0, br); line(c, [0, -84, 0, -72], dark(st.skin, .12), 11);
    TH.outfit(c, st.outfit, st.outC);
    const sl = TH.outfitSleeve(st.outfit, st.outC);
    for (const s of [-1, 1]) {
      const h = girlHand({ r }, s), hx = h.x, hy = h.y - sitY(r), ax = s * 16, ay = -69, mx = (ax + hx) / 2 + s * 5, my = (ay + hy) / 2;
      const seg = (k, col, w) => { const n = 1 - k; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + (mx - ax) * k, ay + (my - ay) * k, n * n * ax + 2 * n * k * mx + k * k * hx, n * n * ay + 2 * n * k * my + k * k * hy); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
      seg(1, ink(st.skin), 12.5); seg(1, st.skin, 8.2);
      if (sl[0]) { const wd = sl[2] || 0, cut = sl[3] ? .12 : 0; if (cut) { seg(sl[1], ink(sl[3]), 15.5 + wd); seg(sl[1], sl[3], 11.2 + wd); } seg(sl[1] - cut, cut ? sl[0] : ink(sl[0]), cut ? 11.2 + wd : 15.5); seg(sl[1] - cut, sl[0], 11.2 + wd); }
    }
    for (const s of [-1, 1]) ball(c, s * 31, -101, 6, 7, st.skin);
    c.beginPath(); c.moveTo(-31, -110); c.bezierCurveTo(-32, -142, 32, -142, 31, -110); c.bezierCurveTo(33, -86, 17, -76, 0, -76); c.bezierCurveTo(-17, -76, -33, -86, -31, -110); c.closePath(); paint(c, st.skin, -136, -74);
    blush(c, 20, -93); if (TH.SKIN.indexOf(st.skin) > 4 && !r.blink && !r.happy && r.pose !== 'lie') dots(c, [[-13, -101], [13, -101]], 6.4, '#fff6ee', 7.4); eyes(c, r, 13, -101, 1.06); mouth(c, r, 0, -90, .95, t);
    if (st.glasses) { for (const q of [-13, 13]) { el(c, q, -101, 10.5, 9.5); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); c.strokeStyle = '#d9667f'; c.lineWidth = 2.4; c.stroke(); } line(c, [-3, -102, 3, -102], '#d9667f', 2.4); }
    hairFront(c, st.hair, st.hairC);
    if (st.hat && st.hat !== 'none') { c.save(); if (st.hat === 'bow') { c.translate(17, -131); c.rotate(.3); c.scale(.72, .72); } else c.translate(0, -131); TH.hat(c, st.hat); c.restore(); }
    c.restore();
  };

  /* ===== tiny creatures ===== */
  TH.CRIT = { body: 6, ears: 8, eyes: 6, wings: 6, tail: 6, pat: 7 };
  TH.CRITC = ['#ffa9c6', '#ffc09a', '#ffe08a', '#b5e5a4', '#9fe0d4', '#9fd3f7', '#bda8f2', '#f0a3ea', '#fffaf2', '#c9a58c'];
  TH.POWERS = ['sparkles', 'bubbles', 'rainbows', 'hearts', 'snow', 'music'];
  const critBody = (c, b) => {
    c.beginPath();
    if (b === 0) c.ellipse(0, -25, 25, 24, 0, 0, 6.3);
    else if (b === 1) { c.moveTo(0, -60); c.bezierCurveTo(8, -46, 27, -38, 26, -20); c.bezierCurveTo(25, 4, -25, 4, -26, -20); c.bezierCurveTo(-27, -38, -8, -46, 0, -60); }
    else if (b === 2) { c.moveTo(-22, -42); c.bezierCurveTo(-8, -52, 8, -40, 20, -44); c.bezierCurveTo(38, -42, 36, 0, 16, -1); c.bezierCurveTo(4, -2, -4, -2, -16, -1); c.bezierCurveTo(-36, 0, -36, -34, -22, -42); }
    else if (b === 3) for (let i = 0; i < 5; i++) { const a = -1.571 + i * 1.2566, n = a + 1.2566, m = (a + n) / 2, P = (z, q) => [Math.cos(z) * q, -26 + Math.sin(z) * q]; if (!i) c.moveTo(...P(a - .28, 27)); c.quadraticCurveTo(...P(a, 36), ...P(a + .28, 27)); c.quadraticCurveTo(...P(m, 17), ...P(n - .28, 27)); }
    else if (b === 4) { c.moveTo(-20, -2); c.bezierCurveTo(-40, -4, -36, -28, -23, -27); c.bezierCurveTo(-26, -48, -4, -56, 4, -44); c.bezierCurveTo(18, -52, 30, -38, 24, -27); c.bezierCurveTo(38, -24, 36, -2, 20, -2); }
    else { c.moveTo(-18, -1); c.bezierCurveTo(-24, -16, -22, -56, 0, -56); c.bezierCurveTo(22, -56, 24, -16, 18, -1); c.quadraticCurveTo(0, 3, -18, -1); }
    c.closePath();
  };
  const topY = [-49, -58, -45, -54, -48, -56];
  const critTail = (c, s, c1, c2) => {
    if (s.tail === 1) { c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(20, 8, 26, -14, 14, -14); c.bezierCurveTo(7, -13, 10, -4, 15, -6); c.lineCap = 'round'; c.strokeStyle = ink(c1); c.lineWidth = 9; c.stroke(); c.strokeStyle = c1; c.lineWidth = 5; c.stroke(); }
    else if (s.tail === 2) ball(c, 10, 0, 10, 10, c2);
    else if (s.tail === 3) { line(c, [0, 3, 10, 2, 15, -6], ink(c1), 4); star(c, 18, -11, 10); paint(c, '#ffe08a', -20, -2, 2); }
    else if (s.tail === 4) { c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(16, 10, 28, -4, 20, -24); c.bezierCurveTo(12, -12, 2, -12, 0, 0); c.closePath(); paint(c, c2, -22, 8); }
    else { c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(10, -16, 28, -14); c.quadraticCurveTo(24, 6, 0, 4); c.closePath(); paint(c, '#a5dfb9', -14, 6); line(c, [3, 2, 20, -9], ink('#a5dfb9'), 1.5); }
  };
  const critWing = (c, w, c2) => {
    if (w === 1) { ball(c, 14, -10, 14, 12, c2, 2, -.5); ball(c, 11, 8, 9, 8, lite(c2, .3), 2, .4); dots(c, [[15, -11]], 5, 'rgba(255,255,255,.6)', 4); }
    else if (w === 2) { c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(6, -22, 28, -22, 31, -14); c.quadraticCurveTo(29, -6, 24, -5); c.quadraticCurveTo(23, 2, 17, 3); c.quadraticCurveTo(12, 10, 0, 4); c.closePath(); paint(c, '#ffffff', -20, 8); }
    else if (w === 3) { c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(8, -24, 30, -20); c.quadraticCurveTo(28, 4, 0, 2); c.closePath(); paint(c, '#a5dfb9', -20, 4); line(c, [3, 0, 23, -15], ink('#a5dfb9'), 1.5); }
    else if (w === 4) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(8, -22, 28, -20); c.quadraticCurveTo(23, -12, 25, -3); c.quadraticCurveTo(18, -8, 14, 2); c.quadraticCurveTo(9, -4, 0, 4); c.closePath(); paint(c, c2, -20, 4); }
    else for (const [x, y, k] of [[12, -10, 11], [12, 7, 7]]) { el(c, x, y, k + 3, k); c.fillStyle = 'rgba(190,235,255,.65)'; c.fill(); c.strokeStyle = '#8fb9d8'; c.lineWidth = 1.8; c.stroke(); shine(c, x - 3, y - k * .4, 3, 2); }
  };
  const critEar = (c, e, q, c1, c2) => {
    if (e === 1) { c.beginPath(); c.moveTo(-9, 4); c.quadraticCurveTo(0, -20, 7, -20); c.quadraticCurveTo(13, -6, 11, 10); c.closePath(); paint(c, c1, -20, 8); c.beginPath(); c.moveTo(-2, 1); c.quadraticCurveTo(4, -12, 6, -12); c.quadraticCurveTo(9, -4, 8, 4); c.closePath(); c.fillStyle = c2; c.fill(); }
    else if (e === 2) { ball(c, 2, -17, 7, 22, c1, 2.2, .14); el(c, 2, -16, 3.2, 15, .14); c.fillStyle = c2; c.fill(); }
    else if (e === 3) { ball(c, 4, -2, 10, 10, c1); dots(c, [[4, -2]], 5, c2); }
    else if (e === 4) { line(c, [-4, 2, -2, -12, 6, -17], ink(c1), 2.8); ball(c, 8, -20, 5.5, 5.5, c2, 2); }
    else if (e === 5 && q > 0) { c.translate(-13, -4); line(c, [0, 3, 0, -9], ink('#a5dfb9'), 3); for (const z of [-1, 1]) { c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(z * 5, -22, z * 19, -18); c.quadraticCurveTo(z * 15, -5, 0, -8); c.closePath(); paint(c, '#a5dfb9', -20, -6, 2); } }
    else if (e === 6 && q > 0) { c.translate(-13, -2); c.beginPath(); c.moveTo(-7, 4); c.lineTo(0, -24); c.lineTo(7, 4); c.closePath(); paint(c, '#ffe08a', -24, 4); line(c, [-5, -3, 4, -6], '#fff', 2); line(c, [-3, -11, 2, -13], '#fff', 2); }
    else if (e === 7) ball(c, 17, 13, 13, 7, c1, 2.2, .55);
  };
  const critEyes = (c, s, r, ey) => {
    if (r.pose === 'lie' || r.blink || r.happy) { if (s.eyes === 3) { c.beginPath(); c.arc(0, ey, 7, .3, 2.84); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); } else eyes(c, r, 10, ey, .85); return; }
    if (s.eyes === 0) for (const q of [-9, 9]) { dots(c, [[q, ey]], 3, INK, 3.8); dots(c, [[q + 1, ey - 1.4]], 1, '#fff'); }
    else if (s.eyes === 1) eyes(c, r, 10, ey, 1.25);
    else if (s.eyes === 2) for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 9, ey - 1, 4.4, .25, 2.9); c.strokeStyle = INK; c.lineWidth = 2.3; c.stroke(); line(c, [q * 13, ey + 1, q * 16, ey], INK, 1.8); }
    else if (s.eyes === 3) { el(c, 0, ey - 2, 10, 10.5); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); dots(c, [[0, ey - 1]], 5.6, INK, 6.4); dots(c, [[2, ey - 4]], 2.1, '#fff'); }
    else if (s.eyes === 4) for (const q of [-10, 10]) { dots(c, [[q, ey]], 6, INK, 6.6); star(c, q, ey, 4.4); c.fillStyle = '#ffe9a0'; c.fill(); }
    else for (const q of [-9, 9]) { el(c, q, ey, 7, 7.4); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); dots(c, [[q * .9, ey + .6]], 3.4, INK, 4); dots(c, [[q * .9 + 1.2, ey - 1.2]], 1.2, '#fff'); }
  };
  TH.critter = (c, s, r, t) => {
    if (r.w) c.translate(0, -20);   // dressed: the little round body sits on top of its outfit
    const c1 = TH.CRITC[s.c1], c2 = TH.CRITC[s.c2], ty = topY[s.body], fl = Math.sin(t * (s.wings ? 9 : 2)) * .18, f = r.flop || 0;
    if (s.tail) { c.save(); c.translate(20, -12); c.rotate(Math.sin(t * 3) * .12 - f); critTail(c, s, c1, c2); c.restore(); }
    if (s.wings) for (const q of [-1, 1]) { c.save(); c.translate(q * 19, -32); c.scale(q, 1); c.rotate(-fl); critWing(c, s.wings, c2); c.restore(); }
    if (s.ears) for (const q of [-1, 1]) { c.save(); c.translate(q * 13, ty + 8); c.scale(q, 1); c.rotate(-f * .8 + (r.pose === 'bounce' ? Math.sin(t * 10) * .1 : 0)); critEar(c, s.ears, q, c1, c2); c.restore(); }
    for (const q of [-1, 1]) ball(c, q * 10, r.w ? 15 : -3, 7, 4.5, c1, 2);
    if (r.w) { c.save(); c.translate(0, 33.5); c.scale(.74, .6); TH.outfit(c, r.w.v, r.w.c || TH.OUTC[r.w.v] || '#f79ab8', 1); c.restore(); }
    critBody(c, s.body); paint(c, c1, ty, 0);
    c.save(); critBody(c, s.body); c.clip(); c.fillStyle = c2;
    if (s.pat === 1) dots(c, [[-18, -40], [-21, -12], [0, -4], [19, -10], [17, -42], [2, -50]], 4.5, c2);
    else if (s.pat === 2) { c.strokeStyle = c2; c.lineWidth = 5; for (const y of [-58, -46, -8, 2]) { c.beginPath(); c.moveTo(-34, y); c.quadraticCurveTo(0, y + 9, 34, y); c.stroke(); } }
    else if (s.pat === 3) for (const p of [[-18, -42], [-19, -9], [18, -9], [17, -44], [0, -3]]) { heart(c, p[0], p[1], 5); c.fill(); }
    else if (s.pat === 4) for (const p of [[-18, -42], [-19, -9], [18, -9], [17, -44], [0, -4]]) { star(c, p[0], p[1], 6); c.fill(); }
    else if (s.pat === 5) { el(c, 0, -4, 17, 14); c.fill(); }
    else if (s.pat === 6) { el(c, -16, -40, 14, 12, .4); c.fill(); el(c, 21, -6, 12, 10); c.fill(); }
    c.restore(); shine(c, -13, ty + 12, 5, 2.8, -.6, .55);
    blush(c, 17, -19, .75); critEyes(c, s, r, -27); mouth(c, r, 0, -16, .62, t);
  };

  /* ===== the shared interface ===== */
  const sides = (x, y) => (it, s) => { const u = it.r.up || 0; return { x: s * (x + u * 2), y: y - u * 20 }; };
  const ph = it => TH.S.photo[it.cid] || { w: 80, h: 100, head: { x: 0, y: -98, s: .8 } };
  TH.photoImg = {}; const lift = it => it.r.w ? 20 : 0;
  TH.kinds = {
    girl: { w: 74, h: 142, head: it => ({ x: 0, y: -131 + sitY(it.r), s: 1 }), mouth: it => ({ x: 0, y: -90 + sitY(it.r) }), hand: girlHand, draw: (c, it, t) => TH.girl(c, TH.S.me.style, it.r, t) },
    choc: { name: 'Chocolate', w: 104, h: 108, head: () => ({ x: 0, y: -103, s: .84 }), mouth: () => ({ x: 0, y: -64 }), hand: sides(30, -34), draw: (c, it, t) => TH.choc(c, it.r, t) },
    bunny: { name: 'Snowpea', w: 88, h: 92, head: () => ({ x: -9, y: -67, s: .84 }), mouth: () => ({ x: -9, y: -33 }), hand: sides(32, -16), draw: (c, it, t) => TH.bunny(c, it.r, t) },
    crit: { w: 62, h: 62, head: it => ({ x: 0, y: topY[(TH.S.crit[it.cid] || { body: 0 }).body] + 3 - lift(it), s: .62 }), mouth: it => ({ x: 0, y: -14 - lift(it) }), hand: sides(27, -14), draw: (c, it, t) => { const s = TH.S.crit[it.cid]; if (s) TH.critter(c, s, it.r, t); } },
    photo: { w: 100, h: 110, size: it => [ph(it).w, ph(it).h], head: it => ph(it).head, mouth: it => ({ x: 0, y: -ph(it).h * .58 }), hand: (it, s) => ({ x: s * ph(it).w * .4, y: -ph(it).h * .36 - (it.r.up || 0) * 10 }),
      draw: (c, it, t) => { const p = ph(it), im = TH.photoImg[it.cid]; if (!im) { heart(c, 0, -p.h * .45, p.w * .36); paint(c, '#f9b3c8', -p.h, 0); TH.face(c, 0, -p.h * .5, 1.4, 'sleep'); return; } const m = it.r.munch ? Math.sin(t * 12) * .035 : 0; c.save(); c.transform(1 + m, 0, Math.sin(t * 2.1) * .02 + (it.r.flop || 0) * .25, 1 - m, 0, 0); c.drawImage(im, -p.w / 2, -p.h, p.w, p.h); if (it.r.w) { const sy = (p.h * .46 - 4) / 52; c.translate(0, -4 + 24 * sy); c.scale(Math.max(.7, p.w / 84), sy); TH.outfit(c, it.r.w.v, it.r.w.c || TH.OUTC[it.r.w.v] || '#f79ab8', 1); } c.restore(); } }
  };
  // where the feet are, for skates and skis
  TH.feet = it => ({ girl: [9, 1], choc: [16, 1], bunny: [13, 2], crit: [10, 0], photo: [ph(it).w * .18, -1] })[it.ck] || TH.kinds[it.ck].feet || [10, 0];
  TH.charName = it => it.ck === 'girl' ? TH.S.me.name : it.ck === 'crit' ? (TH.S.crit[it.cid] || {}).name : it.ck === 'photo' ? (TH.S.photo[it.cid] || {}).name : TH.kinds[it.ck].name || '';
})();
