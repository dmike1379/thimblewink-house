/* The snow place: a warm lodge, a snowman to build, an ice rink, a hill with a chair lift.
   Skates, skis and sleds are borrowed (lend). Snow clothes and cocoa go home with her. */
'use strict';
(() => {
  const { ink, rr, el, paint, box, ball, line, shine, heart, star, flower, dots, face, clamp } = TH, D = TH.defs, items = TH.items;
  const W = 3300, WOOD = '#ecc295', WOOD2 = '#d9a273', ROSE = '#f3849f', SNOW = '#f4faff', LIL = '#c6b4f2', BUT = '#ffdf8e', MINT = '#b4e3cf', SKY = '#a9d8f5', CREAM = '#fff3e2';
  const RINK = { x: 1650, y: -36, rx: 325, ry: 30 }, H0 = 2130, H1 = 2860, TOP = -250;
  const hy = x => { const u = clamp((x - H0) / (H1 - H0), 0, 1); return TOP * u * u * (3 - 2 * u); }, slope = x => (hy(x + 4) - hy(x - 4)) / 8;
  const cable = x => -172 + (x - 2067) / (2960 - 2067) * -256;

  /* ---------- things ---------- */
  const F = (w, h, o) => Object.assign({ w, h, cat: 'furn' }, o);
  D.fire = F(200, 210, { fixed: 1, live: () => 1, surf: [{ x0: -84, x1: 84, y: -140, tol: 30 }], glow: it => ({ x: 0, y: -50, r: it.on ? 250 : 180, col: '255,180,90', a: .8 }), tap: it => { it.on = it.on ? 0 : 1; TH.audio.play('sizzle'); TH.fx('sparkles', it, 8); },
    draw(c, it, t) {
      box(c, -92, -128, 184, 128, 10, '#e7b2a0'); for (let y = -118, k = 0; y < -4; y += 19, k++) for (let x = -86 + (k % 2) * 17, j = 0; x < 64; x += 35, j++) { rr(c, x, y, 30, 14, 5); c.fillStyle = (k + j) % 3 ? '#f0c5b4' : '#dda08e'; c.fill(); }
      rr(c, -56, -96, 112, 96, [50, 50, 4, 4]); c.fillStyle = '#6b4a5c'; c.fill(); c.strokeStyle = ink('#e7b2a0'); c.lineWidth = 3; c.stroke();
      for (const [x, r] of [[-14, .12], [12, -.14]]) { c.save(); c.translate(x, -11); c.rotate(r); box(c, -32, -8, 64, 15, 7, '#b98257'); c.restore(); }
      const k = it.on ? 1.25 : .95; for (const [x, h, col, p] of [[-20, 44, '#ffb35a', 0], [20, 46, '#ffb35a', 2], [0, 62, '#ff9f5a', 1], [-8, 34, '#ffe08a', 3], [9, 30, '#ffe08a', 4]]) { const s = k * (1 + Math.sin(t * 7 + p * 2) * .12), q = Math.sin(t * 5 + p) * 4; c.beginPath(); c.moveTo(x - 14, -16); c.quadraticCurveTo(x - 15, -16 - h * s * .5, x + q, -16 - h * s); c.quadraticCurveTo(x + 15, -16 - h * s * .5, x + 14, -16); c.closePath(); c.fillStyle = col; c.fill(); }
      face(c, 0, -30, .8); box(c, -102, -142, 204, 16, 7, WOOD);
    } });
  D.bench = F(220, 100, { fixed: 1, surf: [{ x0: -78, x1: 78, y: -46, tol: 40, pose: 'sit' }], draw(c) { for (const x of [-84, 84]) box(c, x - 8, -30, 16, 30, 4, WOOD2); box(c, -104, -100, 208, 30, 14, WOOD); box(c, -104, -64, 208, 14, 7, WOOD); box(c, -100, -50, 200, 22, 11, '#e98fa4'); c.save(); rr(c, -100, -50, 200, 22, 11); c.clip(); for (let i = 0; i < 11; i++) { c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-96 + i * 20, -52, 8, 26); } c.restore(); heart(c, 0, -86, 7); c.fillStyle = CREAM; c.fill(); } });
  // gear drawn under somebody's feet, or lying as a pair
  const gearArt = (c, v, x, s) => {
    if (v === 'skates') { box(c, x - 8, -14, 16, 13, 5, '#ffffff', 2); line(c, [x - 5, -9, x + 4, -9], ROSE, 2); line(c, [x - 7, 0, x - 7, 3], '#9aa9c4', 2.4); line(c, [x + 6, 0, x + 6, 3], '#9aa9c4', 2.4); line(c, [x - 11, 4, x + 11, 4], '#9aa9c4', 3.4); }
    else { c.save(); c.translate(x, 2); c.rotate(-.1 * s); box(c, -8 - (s > 0 ? 6 : 26), -4, 46, 8, 4, s > 0 ? ROSE : SKY, 2); box(c, -8, -9, 14, 8, 3, '#7d7396', 1.6); c.restore(); }
  };
  D.gear = { w: 54, h: 34, cat: 'gear', pick: 1, live: it => it.k === 'feet', draw(c, it) {
    const P = it.k === 'feet' && items.get(it.p);
    if (P) { const [fx, y] = TH.feet(P); c.translate(0, y); for (const s of [-1, 1]) gearArt(c, it.v, s * fx, s); }
    else if (it.v === 'skis') for (const s of [-1, 1]) { c.save(); c.translate(s * 8, 0); c.rotate(s * .06); box(c, -4.5, -74, 9, 74, 4.5, s > 0 ? ROSE : SKY, 2); box(c, -6, -34, 12, 9, 3, '#7d7396', 1.5); c.restore(); }
    else { c.translate(0, -5); c.scale(1.15, 1.15); for (const s of [-1, 1]) gearArt(c, 'skates', s * 12, s); }
  } };
  D.sled = { w: 110, h: 44, cat: 'small', big: 1, surf: [{ x0: -26, x1: 26, y: -24, tol: 44, pose: 'sit' }], draw(c, it) { const k = it.v ? SKY : ROSE; for (const x of [-30, 26]) line(c, [x, -18, x, -5], '#a98350', 5); c.beginPath(); c.moveTo(50, -4); c.lineTo(-44, -4); c.quadraticCurveTo(-62, -6, -56, -22); c.strokeStyle = ink(BUT); c.lineWidth = 7.5; c.lineCap = 'round'; c.stroke(); c.strokeStyle = BUT; c.lineWidth = 4; c.stroke(); box(c, -50, -28, 100, 14, 7, k); star(c, 0, -21, 5); c.fillStyle = '#fff'; c.fill(); } };
  // the snowman grows with taps; parts stick where they are put
  D.snowman = F(150, 210, { fixed: 1, pins: 1, tap: it => { it.on = ((it.on || 0) + 1) % 3; TH.audio.play('pop'); it.r.sv = 4; TH.fx('puff', it, 10); },
    draw(c, it) { const k = it.on || 0; ball(c, 0, -44, 62, 48, SNOW); if (k > 0) ball(c, 0, -112, 46, 40, SNOW); if (k > 1) { ball(c, 0, -168, 36, 33, SNOW); shine(c, -14, -186, 8, 4); } el(c, 0, 0, 78, 10); c.fillStyle = '#fff'; c.fill(); } });
  const SP = TH.SNOWPARTS = {
    nose: [44, 22, c => { c.beginPath(); c.moveTo(-16, -18); c.lineTo(22, -8); c.lineTo(-16, -2); c.closePath(); paint(c, '#ffa866', -18, -2); line(c, [-8, -14, -6, -9], ink('#ffa866'), 1.5); }],
    eyes: [48, 20, c => { for (const s of [-14, 14]) { dots(c, [[s, -10]], 7, '#5c4a66'); dots(c, [[s + 2, -13]], 2, '#fff'); } }],
    smile: [48, 22, c => { for (let i = 0; i < 5; i++) { const a = .5 + i * .535; dots(c, [[Math.cos(a) * 20, -20 + Math.sin(a) * 16]], 3.6, '#5c4a66'); } }],
    buttons: [24, 60, c => { for (const [y, k] of [[-50, ROSE], [-30, BUT], [-10, SKY]]) { ball(c, 0, y, 7, 7, k, 1.8); dots(c, [[-2, y], [2, y]], 1.2, '#fff'); } }],
    arm: [80, 40, c => { line(c, [-34, -8, 30, -30], ink('#b98257'), 8); line(c, [-34, -8, 30, -30], '#c9956a', 4.5); line(c, [12, -24, 22, -38], '#b98257', 4.5); line(c, [16, -25, 34, -20], '#b98257', 4.5); }],
    scarf: [104, 54, c => { box(c, -48, -48, 96, 17, 8, ROSE); box(c, 14, -40, 18, 38, 5, ROSE); for (let x = -36; x < 44; x += 18) { c.fillStyle = CREAM; c.fillRect(x, -46, 6, 13); } for (const y of [-26, -16]) { c.fillStyle = CREAM; c.fillRect(15.5, y, 15, 4); } }],
    tophat: [74, 54, c => { box(c, -20, -50, 40, 44, 6, '#7d6aa8'); box(c, -36, -10, 72, 10, 5, '#7d6aa8'); c.fillStyle = ROSE; c.fillRect(-19, -20, 38, 8); flower(c, 12, -16, 8, '#fff'); }]
  };
  D.sp = { w: 48, h: 40, cat: 'small', size: it => SP[it.v] || [40, 40], draw(c, it) { if (SP[it.v]) SP[it.v][2](c); } };
  // the chair on the lift; step() moves it
  D.chair = F(120, 150, { fixed: 1, noshade: 1, live: () => 1, surf: [{ x0: -32, x1: 32, y: -40, tol: 70, pose: 'sit' }], tap: it => { it.r.ring = 1; TH.audio.play('beep'); }, draw(c) { line(c, [0, -150, 0, -118], '#9a8fb5', 6); for (const [k, w] of [[ink(BUT), 9], [BUT, 5]]) { line(c, [-50, -32, -52, -118], k, w); line(c, [-52, -118, 52, -118], k, w); line(c, [52, -118, 50, -32], k, w); } box(c, -54, -76, 108, 22, 9, SKY); box(c, -56, -42, 112, 15, 7, ROSE); } });
  D.penguin = F(62, 84, { fixed: 1, live: () => 1, tap: it => { it.r.spin = 1; TH.audio.play('squeak'); TH.fx('hearts', it, 4); }, draw(c, it, t) {
    for (const s of [-1, 1]) { ball(c, s * 12, -3, 10, 5, '#ffb35a', 2); c.save(); c.translate(s * 22, -44); c.rotate(-s * (.5 + Math.sin(t * 5) * .16)); ball(c, 0, 12, 7, 17, '#7c8fd8', 2); c.restore(); }
    c.beginPath(); c.moveTo(0, -82); c.bezierCurveTo(30, -82, 30, -50, 28, -28); c.bezierCurveTo(28, 2, -28, 2, -28, -28); c.bezierCurveTo(-30, -50, -30, -82, 0, -82); c.closePath(); paint(c, '#7c8fd8', -82, 0);
    c.fillStyle = '#fff'; el(c, 0, -28, 20, 25); c.fill(); for (const s of [-1, 1]) { el(c, s * 8, -58, 10, 11); c.fill(); } TH.eyes(c, { blink: t % 3.4 < .13, pose: 'stand' }, 8, -58, .8);
    c.beginPath(); c.moveTo(-6, -50); c.lineTo(6, -50); c.lineTo(0, -42); c.closePath(); paint(c, '#ffb35a', -50, -42, 1.6); TH.blush(c, 17, -48, .7); box(c, -22, -42, 44, 9, 4, ROSE, 1.8);
  } });

  /* ---------- background ---------- */
  const tree = TH.pine = (c, x, y, s) => {
    box(c, x - 7 * s, y - 24 * s, 14 * s, 24 * s, 3, '#b98257');
    for (const [h, w, u] of [[-18, 56, 62], [-58, 46, 54], [-94, 34, 48]]) {
      c.beginPath(); c.moveTo(x, y + (h - u) * s); c.quadraticCurveTo(x + w * .5 * s, y + (h - 14) * s, x + w * s, y + h * s); c.quadraticCurveTo(x, y + (h + 10) * s, x - w * s, y + h * s); c.quadraticCurveTo(x - w * .5 * s, y + (h - 14) * s, x, y + (h - u) * s); c.closePath(); paint(c, '#86c9a8', y + (h - u) * s, y + h * s, 2);
      c.beginPath(); c.moveTo(x, y + (h - u) * s); c.quadraticCurveTo(x + w * .3 * s, y + (h - 28) * s, x + w * .55 * s, y + (h - 15) * s); c.quadraticCurveTo(x, y + (h - 26) * s, x - w * .55 * s, y + (h - 15) * s); c.quadraticCurveTo(x - w * .3 * s, y + (h - 28) * s, x, y + (h - u) * s); c.fillStyle = '#fff'; c.fill();
    }
  };
  const sign = TH.signpost = (c, x, y, txt, pic) => { box(c, x - 5, y - 92, 10, 92, 3, WOOD2, 2); box(c, x - 52, y - 128, 104, 46, 12, WOOD); c.save(); c.translate(x - 30, y - 92); pic(c); c.restore(); c.fillStyle = TH.INK; c.font = '800 19px ' + TH.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + 17, y - 104); };

  const mountain = (c, x, w, h, night) => {
    c.beginPath(); c.moveTo(x - w / 2, -40); c.quadraticCurveTo(x - w * .16, -h * .7, x, -h); c.quadraticCurveTo(x + w * .18, -h * .66, x + w / 2, -40); c.closePath(); c.fillStyle = night ? '#8f9fd0' : '#bcd6f1'; c.fill();
    c.save(); c.clip(); c.beginPath(); c.moveTo(x - w * .3, -h * .6); for (let i = 0; i <= 6; i++) c.lineTo(x - w * .18 + i * w * .06, -h * (i % 2 ? .78 : .64)); c.lineTo(x + w * .3, -h - 20); c.lineTo(x - w * .3, -h - 20); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore();
  };
  const rink = c => {
    const R = RINK; el(c, R.x, R.y, R.rx + 46, R.ry + 19); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#b7cbe4'; c.lineWidth = 2.4; c.stroke();
    el(c, R.x, R.y, R.rx + 28, R.ry + 10); const q = c.createLinearGradient(0, R.y - 40, 0, R.y + 40); q.addColorStop(0, '#a9d8f3'); q.addColorStop(1, '#e3f6ff'); c.fillStyle = q; c.fill(); c.strokeStyle = '#8fbfe0'; c.lineWidth = 2; c.stroke();
    for (const [x, y, w] of [[-180, -10, 70], [-40, 12, 90], [120, -14, 60], [200, 8, 60], [30, -24, 40]]) line(c, [R.x + x, R.y + y, R.x + x + w / 2, R.y + y - 7, R.x + x + w, R.y + y + 2], 'rgba(255,255,255,.9)', 3);
    for (let i = 0; i < 9; i++) box(c, R.x - 364 + i * 90, -176, 8, 100, 3, WOOD2, 1.8);
    c.beginPath(); for (let i = 0; i < 8; i++) { const x = R.x - 360 + i * 90; c.moveTo(x, -172); c.quadraticCurveTo(x + 45, -142, x + 90, -172); } c.strokeStyle = '#a98aa8'; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 8; i++) for (let j = 1; j < 4; j++) { const u = j / 4, x = R.x - 360 + (i + u) * 90, y = -172 + 60 * u * (1 - u); el(c, x, y + 8, 11); c.fillStyle = 'rgba(255,240,170,.35)'; c.fill(); ball(c, x, y + 7, 5, 6.5, [ROSE, BUT, MINT, SKY, LIL][(i * 3 + j) % 5], 1.4); }
  };
  const hill = c => {
    for (const x of [2330, 2640]) { box(c, x - 6, cable(x) - 8, 12, hy(x) - cable(x) + 20, 4, '#c9b6e6', 2); box(c, x - 26, cable(x) - 12, 52, 10, 5, '#c9b6e6', 2); }
    c.beginPath(); c.moveTo(H0 - 60, 430); c.lineTo(H0 - 60, 6); for (let x = H0 - 60; x <= W + 20; x += 16) c.lineTo(x, hy(x) + (x < H0 ? 4 : 0)); c.lineTo(W + 20, 430); c.closePath(); const q = c.createLinearGradient(0, TOP, 0, 80); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#e9f3ff'); q.addColorStop(1, '#ffffff'); c.fillStyle = q; c.fill();
    c.beginPath(); for (let x = H0; x <= W + 20; x += 16) c.lineTo(x, hy(x)); c.strokeStyle = '#b7cbe4'; c.lineWidth = 2.6; c.stroke();
    for (const d of [22, 44]) { c.beginPath(); for (let x = H0 + 60; x < H1 + 20; x += 16) c.lineTo(x, hy(x) + d + 6); c.strokeStyle = 'rgba(150,185,225,.4)'; c.lineWidth = 3; c.setLineDash([26, 20]); c.stroke(); c.setLineDash([]); }
    for (const [x, d, s] of [[2480, 130, .7], [2720, 190, .8], [2960, 160, .75], [3110, 210, .8], [2590, 230, .6]]) tree(c, x, hy(x) + d, s);
    for (const [x, k] of [[2400, ROSE], [2560, SKY], [2740, BUT]]) { line(c, [x, hy(x) + 4, x, hy(x) - 44], '#a98350', 4); c.beginPath(); c.moveTo(x, hy(x) - 46); c.lineTo(x + 26, hy(x) - 37); c.lineTo(x, hy(x) - 26); c.closePath(); paint(c, k, hy(x) - 46, hy(x) - 26, 1.8); }
    box(c, 2058, -206, 18, 204, 5, '#c9b6e6'); ball(c, 2067, cable(2067), 22, 22, BUT); box(c, 2952, cable(2960) - 6, 18, TOP - cable(2960) + 12, 5, '#c9b6e6'); ball(c, 2960, cable(2960), 22, 22, BUT); line(c, [2067, cable(2067), 2960, cable(2960)], '#8f86b0', 3.4);
    sign(c, 3225, TOP + 150, 'Top!', g => { star(g, 4, -13, 11); paint(g, BUT, -24, -2, 1.8); });
  };
  // the lodge: we look inside
  const lodge = (c, night) => {
    const L = 40, R = 850; c.fillStyle = '#f3d3ad'; c.fillRect(L, -330, R - L, 260); for (let y = -330; y < -80; y += 32) { c.fillStyle = y % 64 ? '#efcaa0' : '#f6dab8'; c.fillRect(L, y, R - L, 30); line(c, [L, y + 31, R, y + 31], 'rgba(150,95,70,.28)', 2); }
    const f = c.createLinearGradient(0, -74, 0, 0); f.addColorStop(0, '#c98f64'); f.addColorStop(1, '#e8b98c'); c.fillStyle = f; c.fillRect(L, -74, R - L, 74); for (const y of [-50, -24]) line(c, [L, y, R, y], 'rgba(107,63,94,.18)', 1.8); line(c, [L, -74, R, -74], ink('#f3d3ad'), 2.4);
    box(c, 310, -292, 130, 112, 12, '#fff'); c.save(); rr(c, 320, -282, 110, 92, 8); c.clip(); TH.skyFill(c, 318, -284, 114, 96, night); mountain(c, 380, 130, 60, night); c.translate(0, -186); ball(c, 350, 0, 50, 22, '#fff', 0); ball(c, 410, 4, 50, 20, '#fff', 0); c.restore(); line(c, [375, -282, 375, -190], '#fff', 5); line(c, [320, -236, 430, -236], '#fff', 5); for (const x of [328, 356, 386, 416]) { el(c, x, -182, 20, 6); c.fillStyle = '#fff'; c.fill(); }
    for (const x of [500, 716]) box(c, x - 5, -300, 10, 228, 4, WOOD2, 2); line(c, [494, -292, 722, -292], ink(WOOD), 10); line(c, [494, -292, 722, -292], WOOD, 6); for (const y of [-186, -108]) box(c, 490, y, 236, 11, 5, WOOD, 2);
    box(c, 734, -112, 108, 112, 10, '#e98fa4'); for (let x = 744; x < 836; x += 20) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, -98, 8, 92); } box(c, 728, -120, 120, 14, 7, CREAM); heart(c, 788, -54, 14); paint(c, '#fff', -70, -38, 2);
    box(c, 742, -196, 92, 11, 5, WOOD, 2);
    for (const x of [L - 14, R]) for (let y = -330; y < 0; y += 24) ball(c, x + 7, y + 12, 12, 12, WOOD2, 2);
    c.beginPath(); c.moveTo(L - 60, -322); c.lineTo(445, -452); c.lineTo(R + 60, -322); c.lineTo(R + 40, -304); c.lineTo(L - 40, -304); c.closePath(); paint(c, WOOD2, -452, -304); c.beginPath(); c.moveTo(L + 30, -330); c.lineTo(445, -430); c.lineTo(R - 30, -330); c.closePath(); c.fillStyle = '#eec79c'; c.fill(); heart(c, 445, -366, 18); paint(c, ROSE, -390, -350);
    c.beginPath(); c.moveTo(L - 70, -324); c.quadraticCurveTo(200, -420, 445, -478); c.quadraticCurveTo(690, -420, R + 70, -324); c.quadraticCurveTo(R + 62, -306, R + 34, -322); c.quadraticCurveTo(R - 20, -316, R - 60, -352); c.quadraticCurveTo(600, -396, 445, -436); c.quadraticCurveTo(290, -396, L + 60, -352); c.quadraticCurveTo(L + 20, -316, L - 34, -322); c.quadraticCurveTo(L - 62, -306, L - 70, -324); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#b7cbe4'; c.lineWidth = 2.4; c.stroke();
  };
  const bg = night => (c, a, b) => {
    const on = (x0, x1, f) => { if (x1 > a - 20 && x0 < b + 20) f(); };
    for (const [x, w, h] of [[180, 420, 330], [760, 520, 400], [1300, 460, 320], [1820, 540, 430], [2480, 620, 470], [3120, 460, 390]]) on(x - w / 2, x + w / 2, () => mountain(c, x, w, h, night));
    for (let x = 900, i = 0; x < W; x += 92, i++) if (x < 2080 || x > 2960) on(x - 60, x + 100, () => tree(c, x + (i * 37) % 40, -66 - (i % 3) * 8, .66 + (i * 7 % 5) * .08));
    const g = c.createLinearGradient(0, -90, 0, 60); g.addColorStop(0, night ? '#b9c6e6' : '#d9eaf8'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.beginPath(); c.moveTo(a - 5, 420); for (let x = a - 5; x <= b + 25; x += 20) c.lineTo(x, -80 + Math.sin(x * .012) * 6); c.lineTo(b + 25, 420); c.closePath(); c.fill();
    c.fillStyle = 'rgba(160,190,225,.22)'; for (let x = Math.floor(a / 60) * 60 - 60; x < b + 60; x += 60) { el(c, x + (x * 7 % 30), 24 + (x * 3 % 50), 22, 5); c.fill(); }
    on(RINK.x - 400, RINK.x + 400, () => rink(c)); on(H0 - 90, W + 20, () => hill(c));
    on(1120, 1300, () => { sign(c, 1215, -100, 'Ice', q => { q.translate(2, -8); gearArt(q, 'skates', 2, 1); }); box(c, 1150, -62, 130, 12, 5, WOOD, 2); for (const x of [1162, 1268]) box(c, x - 4, -52, 8, 30, 3, WOOD2, 1.8); });
    on(1870, 2080, () => { sign(c, 1928, -120, 'Ski', q => { q.scale(.45, .45); D.gear.draw(q, { v: 'skis' }); }); box(c, 1876, -66, 104, 12, 5, WOOD, 2); for (const x of [1886, 1970]) box(c, x - 4, -56, 8, 34, 3, WOOD2, 1.8); });
    // shelf with the snowman parts
    on(900, 1020, () => { for (const x of [912, 1000]) box(c, x - 4, -198, 8, 198, 3, WOOD2, 2); for (const y of [-200, -146, -92, -38]) box(c, 900, y, 112, 10, 5, WOOD, 2); });
    on(-60, 930, () => lodge(c, night));
  };
  const FL = Array.from({ length: 46 }, (_, i) => [i * 71.3 % 1, i * .6180339 % 1, 2 + i % 4]);

  /* ---------- moving about ---------- */
  let track = null;   // the camera follows the last one to set off, until she touches the screen
  const go = it => { track = it; it.r.run = { v: 60, w: 0 }; if (TH.isChar(it)) TH.audio.play('giggle'); TH.audio.play('slide'); };
  const faster = it => it.t === 'sled' ? 1.1 : TH.kids(it).some(k => k.k === 'feet' && k.v === 'skis') ? 1.25 : .9;
  const ride = (it, dt) => {
    const r = it.r, u = r.run; if (u.w > 0) { u.w -= dt; it.y = hy(it.x) - 2; if (u.w <= 0) go(it); return; }
    u.v = Math.min(560, u.v + (Math.abs(slope(it.x)) * 900 * faster(it) - u.v * (it.x < H0 ? 2.2 : .5) + (it.x > H1 - 10 ? 120 : 0)) * dt); it.x -= u.v * dt; it.y = hy(it.x) - 2; r.lean = Math.atan(slope(it.x)) * .9; r.wind = Math.min(1, u.v / 330);
    if (it.x < 2470 && !u.j) { u.j = 1; r.hop = .5; TH.audio.play('boing'); } if (Math.random() < dt * 16 * r.wind) TH.fx('puff', { x: it.x + 18, y: it.y - 6 }, 1);
    if (it.x < 2010 || (u.v < 26 && it.x < H0 + 30)) { r.run = null; r.wind = 0; delete r.lean; r.rv = 2; for (const q of [it, ...TH.kids(it)]) if (TH.isChar(q)) { q.r.happyT = 2; TH.fx('hearts', q, 4); } TH.audio.play('yay'); it.y = -18 - (it.i * 7) % 24; }
  };
  const glide = (it, dt) => {
    const r = it.r, g = r.glide, sk = it.t === 'penguin' || TH.kids(it).some(k => k.k === 'feet' && k.v === 'skates'); g.a += dt * (sk ? .95 : .6); const e = Math.min(1, dt * 4); it.x += (RINK.x + Math.cos(g.a) * RINK.rx * g.k - it.x) * e; it.y += (RINK.y + 4 + Math.sin(g.a) * RINK.ry * g.k - it.y) * e; r.lean = Math.sin(g.a) * -.13;
    g.n -= dt; if (g.n < 0) { g.n = sk ? 4 + Math.random() * 4 : 9; r.spin = 1; if (it.t !== 'penguin') TH.audio.play('skate'); }
    if (r.spin > 0) { r.spin = Math.max(0, r.spin - dt * .8); r.fx = r.spin ? Math.cos(r.spin * Math.PI * (sk ? 8 : 4)) : 1; if (TH.isChar(it)) { r.happyT = Math.max(r.happyT || 0, .4); if (Math.random() < dt * 8) TH.fx('snow', it, 1); } }
  };
  const step = (dt, t) => {
    if (track) { const V = TH.view; if (TH.ptr.size || !items.has(track.i) || !(track.r.run || (track.t === 'chair' && track.r.m === 1))) track = null; else V.cx += (track.x - V.cx) * Math.min(1, dt * 3.5); }
    for (const it of [...items.values()]) {
      if (it.s !== 'snow' || it.p) continue; const r = it.r; if (r.drag) { r.run = r.glide = null; r.wind = 0; r.fx = 1; delete r.lean; continue; }
      if (it.t === 'sled' && !r.run && it.x > H0 + 40 && TH.kids(it).some(TH.isChar)) r.run = { v: 0, w: .5 };
      if (r.run) ride(it, dt); else if (r.glide) glide(it, dt);
    }
    const pk = TH.find(i => i.t === 'penguin'); if (pk && !pk.r.glide) pk.r.glide = { a: 2, k: .55, n: 3 };
    // chair lift: waits, rides up with friends, comes back down
    const ch = TH.find(i => i.t === 'chair'); if (!ch) return; const r = ch.r, full = TH.kids(ch).some(k => !k.r.drag); r.u = r.u || 0; r.m = r.m || 0;
    if (r.m === 0) { r.w = full ? (r.w || 0) + dt : 0; if (r.w > 1 || r.ring) { r.m = 1; r.ring = 0; if (full) track = ch; TH.audio.play('tv'); } }
    else if (r.m === 1) { r.u = Math.min(1, r.u + dt / 4.2); if (r.u === 1) { r.m = 2; r.w = 0; let n = 0; for (const k of TH.kids(ch)) { TH.detach(k, { x: 2905 + n++ * 48, y: TOP - 2 }); if (TH.isChar(k)) { k.r.hop = .5; k.r.run = { v: 0, w: .9 + n * .6 }; } else TH.settle(k, 1); } } }
    else { r.w += dt; if (r.w > .8) r.u = Math.max(0, r.u - dt / 3); if (!r.u) { r.m = 0; r.w = 0; } }
    ch.x = 2100 + r.u * 800; ch.y = cable(ch.x) + 150;
  };
  // remember what is on the snowman for next time
  const keep = S => { const m = TH.find(i => i.t === 'snowman'); if (m) S.snow = { on: m.on || 0, parts: TH.kids(m).map(k => ({ t: k.t, v: k.v, x: Math.round(k.x), y: Math.round(k.y) })).slice(0, 24) }; };

  const st = [], S1 = (t, v, x, y, lend) => st.push({ t, v, x, y, lend });
  S1('cloth', 'snowsuit', 540, -204); S1('cloth', 'parka', 610, -204); S1('cloth', 'cozy', 682, -204);
  S1('hat', 'pom', 528, -108); S1('hat', 'muffs', 606, -108); S1('hat', 'beanie', 686, -108);
  S1('cocoa', undefined, 762, -120); S1('cocoa', undefined, 812, -120); S1('cookie', undefined, 764, -196); S1('shoes', 'wooly', 812, -196);
  S1('gear', 'skates', 1182, -62, 1); S1('gear', 'skates', 1250, -62, 1); S1('gear', 'skis', 1904, -66, 1); S1('gear', 'skis', 1952, -66, 1);
  [['eyes', 928, -146], ['nose', 986, -146], ['smile', 930, -92], ['buttons', 986, -92], ['scarf', 956, -38], ['arm', 945, 8], ['tophat', 956, -200]].forEach(([v, x, y]) => S1('sp', v, x, y, 1));
  TH.PLACES.snow = {
    w: W, vw: 1000, vh: 470, bottom: 52, x0: 30, x1: W - 20, poke: 'snow', stock: st, start: [[560, -16], [440, -26], [330, -16], [250, -26]],
    stops: [{ x: 440, label: 'Lodge', pic: [.17, c => D.fire.draw(c, { on: 1 }, 1)] }, { x: 1060, label: 'Snowman', pic: [.165, c => { D.snowman.draw(c, { on: 2 }); c.translate(0, -162); SP.eyes[2](c); c.translate(6, 10); SP.nose[2](c); }] }, { x: 1650, label: 'Ice rink', pic: [1.5, c => gearArt(c, 'skates', -1, 1), -4] }, { x: 2230, label: 'Ski lift', pic: [.22, c => D.chair.draw(c, {})] }, { x: 2860, label: 'Top of the hill', pic: [.32, c => { c.translate(4, -8); D.sled.draw(c, {}); }, -4] }],
    fixtures: [['fire', { x: 170, y: -62 }], ['bench', { x: 375, y: -44 }], ['snowman', { x: 1090, y: -24 }], ['penguin', { x: 1500, y: -40 }], ['chair', { x: 2100, y: -32 }]],
    open() {
      const m = TH.find(i => i.t === 'snowman'), s = TH.S.snow; m.on = s ? s.on : 2; for (const p of s ? s.parts : []) { const k = TH.add(p.t, { v: p.v, s: 'snow' }); k.prop = 1; TH.attach(k, m, 'pin', p.x, p.y); }
      for (const [v, x, y] of [[0, 3010, TOP - 2], [1, 3120, TOP - 4]]) { const k = TH.add('sled', { v, x, y, s: 'snow' }); k.prop = 1; }
    },
    keep, step,
    land(it) {
      if (it.x > H0 + 10) { it.x = Math.min(it.x, W - 50); it.y = hy(it.x) - 2; if (TH.isChar(it)) it.r.run = { v: 0, w: it.x > H1 ? 1.2 : .35 }; return true; }
      const q = Math.hypot((it.x - RINK.x) / RINK.rx, (clamp(it.y, -72, 0) - RINK.y) / (RINK.ry + 14)); if (TH.isChar(it) && q < 1.12) { it.y = clamp(it.y, RINK.y - 26, RINK.y + 28); it.r.glide = { a: Math.atan2((it.y - RINK.y) / RINK.ry, (it.x - RINK.x) / RINK.rx), k: clamp(q, .35, .9), n: 1.2 }; TH.audio.play('skate'); return true; }
    },
    grab(it, p) { if (it.t !== 'sp' && TH.def(it).cat !== 'hat') return; const m = TH.find(i => i.t === 'snowman'); if (!m || Math.abs(p.x - m.x) > 92 || p.y < m.y - 250 || p.y > m.y + 6) return; TH.attach(it, m, 'pin', it.x - m.x, it.y - m.y); if (it.good) { delete it.good; it.prop = 1; } return true; },
    tap(it) { if (it.r.glide) { it.r.spin = 1; it.r.happyT = 1.4; it.r.tagT = 1.6; TH.audio.play('skate'); TH.fx('sparkles', it, 8); return true; } if (!it.p && !it.r.run && it.x > H0 + 30 && (TH.isChar(it) || it.t === 'sled')) { go(it); return true; } },
    draw(c, v, night) { const g = c.createLinearGradient(0, -640, 0, 0); g.addColorStop(0, night ? '#4a4b8f' : '#9fd6f5'); g.addColorStop(1, night ? '#a39ad4' : '#eaf7fd'); c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); TH.tiles(c, 'snow' + (night ? 'n' : 'd'), v, W, -500, 190, bg(night)); if (v.y1 > 188) { c.fillStyle = '#fff'; c.fillRect(v.x0, 188, v.x1 - v.x0, v.y1 - 188); } },
    over(c, v, t) { const w = v.x1 - v.x0, h = v.y1 - v.y0; c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); for (const [a, b, r] of FL) { const x = ((a * w + Math.sin(t * .7 + b * 9) * 18 - v.x0 * .9) % w + w) % w + v.x0, y = (b * h + t * (16 + r * 8)) % h + v.y0; if (x > 30 && x < 862 && y > -340) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill(); }
  };
})();
