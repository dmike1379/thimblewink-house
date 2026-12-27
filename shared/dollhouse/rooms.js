/* Backgrounds: sky, garden, the 5 rooms, the roof. Rooms are drawn once per size/day/night and cached.
   Room local coordinates: x 0..1140, y -360 (top of the ceiling slab) .. 0 (front edge of the floor). */
'use strict';
(() => {
  const { ink, lite, dark, mix, rr, el, paint, box, ball, line, shine, heart, star, flower, dots, face } = TH;
  TH.W = 1140; TH.FH = 360; TH.IN0 = 100; TH.IN1 = 1040; TH.BAND = 56;
  const L = 84, RT = 1056;

  const sky = (c, x, y, w, h, night) => { const g = c.createLinearGradient(0, y, 0, y + h); if (night) { g.addColorStop(0, '#4a4b8f'); g.addColorStop(1, '#8c7fc0'); } else { g.addColorStop(0, '#a6dcf7'); g.addColorStop(1, '#e9f8fb'); } c.fillStyle = g; c.fillRect(x, y, w, h); };
  const cloud = (c, x, y, s, col = '#fff') => { c.fillStyle = col; for (const [a, b, r] of [[-26, 0, 16], [-8, -9, 20], [14, -5, 17], [30, 2, 12]]) { el(c, x + a * s, y + b * s, r * s); c.fill(); } rr(c, x - 40 * s, y - 2 * s, 80 * s, 17 * s, 9 * s); c.fill(); };
  TH.cloud = cloud;
  const windowPane = (c, x, y, w, h, night, cur) => {
    box(c, x - w / 2 - 9, y - 9, w + 18, h + 18, 16, '#fff6ea'); c.save(); rr(c, x - w / 2, y, w, h, 10); c.clip(); sky(c, x - w / 2, y, w, h, night);
    if (night) { dots(c, [[x - w * .3, y + 16], [x + w * .1, y + 26], [x + w * .34, y + 14], [x - w * .1, y + 44]], 2, '#fff6c8'); ball(c, x + w * .22, y + 30, 11, 11, '#ffeeb0', 0); } else { cloud(c, x - w * .12, y + 30, .62); }
    el(c, x - w * .25, y + h + 8, w * .5, 26); c.fillStyle = night ? '#5f7f9c' : '#b5e5b0'; c.fill(); el(c, x + w * .35, y + h + 10, w * .45, 24); c.fillStyle = night ? '#54718f' : '#9ed9a4'; c.fill(); c.restore();
    rr(c, x - w / 2, y, w, h, 10); c.strokeStyle = ink('#fff6ea'); c.lineWidth = 2; c.stroke(); line(c, [x, y, x, y + h], '#fff6ea', 6); line(c, [x - w / 2, y + h / 2, x + w / 2, y + h / 2], '#fff6ea', 6);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * (w / 2 + 16), y - 12); c.lineTo(x + s * 8, y - 12); c.quadraticCurveTo(x + s * (w * .3), y + h * .4, x + s * (w / 2 + 2), y + h * .66); c.quadraticCurveTo(x + s * (w / 2 + 8), y + h * .9, x + s * (w / 2 + 12), y + h + 10); c.lineTo(x + s * (w / 2 + 22), y + h + 8); c.closePath(); paint(c, cur, y - 12, y + h + 10, 2); }
    box(c, x - w / 2 - 26, y - 20, w + 52, 12, 6, lite(cur, .3), 2);
  };
  // wallpaper patterns
  const PAT = TH.PAT = {   // wallpaper patterns; js/designs.js may add more
    stripe(c, a) { c.fillStyle = a; for (let x = L; x < RT; x += 52) c.fillRect(x, -342, 26, 300); },
    gingham(c, a) { c.fillStyle = a; c.save(); c.globalAlpha = .5; for (let x = L; x < RT; x += 44) c.fillRect(x, -342, 22, 300); for (let y = -342; y < -60; y += 44) c.fillRect(L, y, RT - L, 22); c.restore(); },
    star(c, a) { let k = 0; for (let y = -318; y < -70; y += 46) { k++; for (let x = L + 20 + (k % 2) * 34; x < RT; x += 68) { if ((x + y) % 3 < 1.5) { star(c, x, y, 7); } else el(c, x, y, 3); c.fillStyle = a; c.fill(); } } },
    cloud(c, a) { let k = 0; for (let y = -300; y < -80; y += 74) { k++; for (let x = L + 50 + (k % 2) * 80; x < RT; x += 160) cloud(c, x, y, .6, a); } },
    tile(c, a) { c.strokeStyle = a; c.lineWidth = 2; for (let y = -342; y < -56; y += 36) { c.beginPath(); c.moveTo(L, y); c.lineTo(RT, y); c.stroke(); } for (let x = L; x < RT; x += 36) { c.beginPath(); c.moveTo(x, -342); c.lineTo(x, -56); c.stroke(); } }
  };
  const ROOM = TH.ROOMS = [   // the 5 room looks, bottom floor first; js/designs.js may change them
    { wall: '#ffe9d0', pat: 'stripe', a: '#ffe1c0', base: '#fff8ee', fl: '#e9bd90', trim: '#f9b3c8' },
    { wall: '#e4f6ec', pat: 'gingham', a: '#d2efdf', base: '#fff8ee', fl: '#ffe3b8', trim: '#ffc9a6', check: '#ffd09a' },
    { wall: '#eae2fb', pat: 'star', a: '#fff6d8', base: '#fff8ee', fl: '#f0cba4', trim: '#c6b4f2' },
    { wall: '#d9f0fc', pat: 'cloud', a: '#ffffff', base: '#fff3c9', fl: '#bfe8cf', trim: '#ffdf8e', mat: 1 },
    { wall: '#fdeaf0', pat: 'tile', a: '#fbdbe5', base: '#d4f0ee', fl: '#cdeaf2', trim: '#9fe0d4', check: '#e9f8fb' }
  ];
  const floorArt = (c, r) => {
    c.save(); c.beginPath(); c.rect(L, -TH.BAND, RT - L, TH.BAND); c.clip(); const g = c.createLinearGradient(0, -56, 0, 0); g.addColorStop(0, dark(r.fl, .1)); g.addColorStop(.25, r.fl); g.addColorStop(1, lite(r.fl, .25)); c.fillStyle = g; c.fillRect(L, -56, RT - L, 56);
    const px = (x, y) => 570 + (x - 570) * (1 + (y + 56) / 56 * .14);
    if (r.check) { const ys = [-56, -43, -25, 0]; c.fillStyle = r.check; for (let j = 0; j < 3; j++) for (let i = -2; i < 24; i++) if ((i + j) % 2) { const a = L + i * 46, b = a + 46; c.beginPath(); c.moveTo(px(a, ys[j]), ys[j]); c.lineTo(px(b, ys[j]), ys[j]); c.lineTo(px(b, ys[j + 1]), ys[j + 1]); c.lineTo(px(a, ys[j + 1]), ys[j + 1]); c.fill(); } }
    else if (r.mat) { for (let i = -1; i < 14; i++) { const a = L + i * 78; c.beginPath(); c.moveTo(px(a, -56), -56); c.lineTo(px(a + 78, -56), -56); c.lineTo(px(a + 78, 0), 0); c.lineTo(px(a, 0), 0); c.closePath(); c.fillStyle = ['#bfe8cf', '#ffe9a8', '#fbc8d6', '#c4e4f8'][(i + 4) % 4]; c.fill(); c.strokeStyle = 'rgba(107,63,94,.18)'; c.lineWidth = 2; c.stroke(); } }
    else { c.strokeStyle = 'rgba(107,63,94,.17)'; c.lineWidth = 1.8; for (const y of [-43, -25]) { c.beginPath(); c.moveTo(L, y); c.lineTo(RT, y); c.stroke(); } const ys = [-56, -43, -25, 0]; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = L + i * 122 + j * 41; c.beginPath(); c.moveTo(px(x, ys[j]), ys[j]); c.lineTo(px(x, ys[j + 1]), ys[j + 1]); c.stroke(); } }
    c.restore();
  };
  const door = (c, x, night) => {
    rr(c, x - 50, -246, 100, 192, [48, 48, 4, 4]); paint(c, '#fff6ea', -246, -54); rr(c, x - 41, -237, 82, 183, [40, 40, 2, 2]); paint(c, '#f3849f', -237, -54);
    c.save(); el(c, x, -190, 22); c.clip(); sky(c, x - 24, -214, 48, 48, night); c.restore(); el(c, x, -190, 22); c.strokeStyle = '#fff6ea'; c.lineWidth = 5; c.stroke(); line(c, [x, -212, x, -168], '#fff6ea', 3.5); line(c, [x - 22, -190, x + 22, -190], '#fff6ea', 3.5);
    ball(c, x + 28, -126, 5.5, 5.5, '#ffdf8e', 2); box(c, x - 18, -104, 36, 10, 4, '#ffdf8e', 1.8); face(c, x, -138, 1.1); rr(c, x - 48, -58, 96, 14, 6); paint(c, '#9ad9a4', -58, -44, 2); heart(c, x, -51, 4); c.fillStyle = '#fff'; c.fill();
  };
  TH.DOOR = { x: 160, w: 100, y0: -246, y1: -44 };
  const room = (c, i, night) => {
    const r = ROOM[i];
    c.fillStyle = r.wall; c.fillRect(L, -342, RT - L, 342); c.save(); c.beginPath(); c.rect(L, -342, RT - L, 286); c.clip(); PAT[r.pat](c, r.a);
    const g = c.createLinearGradient(0, -342, 0, -280); g.addColorStop(0, 'rgba(107,63,94,.16)'); g.addColorStop(1, 'rgba(107,63,94,0)'); c.fillStyle = g; c.fillRect(L, -342, RT - L, 62); c.restore();
    if (i === 4) { c.fillStyle = r.base; c.fillRect(L, -150, RT - L, 94); line(c, [L, -150, RT, -150], r.trim, 6); for (let x = L + 30; x < RT; x += 58) { c.beginPath(); c.moveTo(x, -96); c.bezierCurveTo(x - 14, -108, x - 9, -124, x, -130); c.bezierCurveTo(x + 9, -124, x + 14, -108, x, -96); c.fillStyle = '#bfe6e6'; c.fill(); } }
    if (i === 3) for (const [x, y, k] of [[130, -120, '#ffc3d4'], [620, -290, '#fff3c9'], [1000, -270, '#e0d5fb']]) { star(c, x, y, 20); c.fillStyle = k; c.fill(); }
    floorArt(c, r); box(c, L, -68, RT - L, 13, 0, r.base, 0); line(c, [L, -55.5, RT, -55.5], ink(r.base), 1.8); line(c, [L, -68, RT, -68], ink(r.base), 1.4);
    if (i === 0) { door(c, 160, night); windowPane(c, 590, -300, 124, 118, night, '#f9b3c8'); }
    if (i === 1) windowPane(c, 345, -312, 130, 98, night, '#ffc9a6');
    if (i === 2) { windowPane(c, 470, -304, 120, 122, night, '#c6b4f2'); }
    if (i === 4) { windowPane(c, 300, -318, 110, 96, night, '#9fe0d4'); }
    // scalloped ceiling trim
    c.beginPath(); c.moveTo(L, -342); for (let x = L; x < RT; x += 27) c.quadraticCurveTo(x + 13.5, -322, x + 27, -336); c.lineTo(RT, -342); c.closePath(); paint(c, r.trim, -342, -326, 1.6);
    // slab above + outer walls
    box(c, L - 8, -360, RT - L + 16, 19, 5, '#fff3e2', 2.2); for (const x of [L, RT - 16]) { c.beginPath(); c.rect(x, -342, 16, 342); paint(c, '#ffdcc2', -342, 0, 2); for (let y = -330; y < 0; y += 30) line(c, [x + 2, y, x + 14, y], 'rgba(107,63,94,.15)', 1.5); }
  };
  const roof = (c, night) => {
    // light poles, chimney, back fence, deck
    for (const x of [190, 490, 650, 950]) { box(c, x - 4, -298, 8, 252, 4, '#f3e3d6', 2); ball(c, x, -300, 8, 8, '#ffdf8e', 2); }
    box(c, 936, -176, 60, 130, 4, '#f7b8a4'); for (let y = -160, k = 0; y < -50; y += 17, k++) { line(c, [938, y, 994, y], 'rgba(107,63,94,.2)', 1.6); for (let x = 950 + (k % 2) * 12; x < 992; x += 24) line(c, [x, y, x, y + 17], 'rgba(107,63,94,.2)', 1.6); } box(c, 928, -190, 76, 18, 6, '#fff3e2'); heart(c, 966, -120, 12); paint(c, '#fff3e2', -132, -108, 2);
    for (let x = L + 4; x < RT - 10; x += 30) { c.beginPath(); c.moveTo(x, -44); c.lineTo(x, -104); c.quadraticCurveTo(x + 11, -122, x + 22, -104); c.lineTo(x + 22, -44); c.closePath(); paint(c, '#fffaf2', -118, -44, 2); if (((x - L) / 30 | 0) % 2) { heart(c, x + 11, -92, 4.5); c.fillStyle = '#f9b3c8'; c.fill(); } } box(c, L, -82, RT - L, 10, 4, '#fff3e2', 1.8); box(c, L, -60, RT - L, 9, 4, '#fff3e2', 1.8);
    const g = c.createLinearGradient(0, -50, 0, 0); g.addColorStop(0, '#e8a3b4'); g.addColorStop(1, '#f9c2cc'); c.fillStyle = g; c.fillRect(L - 4, -50, RT - L + 8, 50); c.strokeStyle = 'rgba(107,63,94,.16)'; c.lineWidth = 1.8; for (const y of [-36, -19]) { c.beginPath(); c.moveTo(L, y); c.lineTo(RT, y); c.stroke(); } for (let i = 0; i < 26; i++) { const x = L + i * 39, j = i % 3; c.beginPath(); c.moveTo(x, [-50, -36, -19][j]); c.lineTo(x + (x - 570) * .03, [-36, -19, 0][j]); c.stroke(); } line(c, [L - 4, -50, RT + 4, -50], ink('#f9c2cc'), 2);
  };
  // shingles hanging over the top floor (drawn in front of its ceiling)
  const eave = c => { for (let j = 1; j >= 0; j--) for (let x = L - 22 + j * 14, k = 0; x < RT + 22 - j * 14; x += 28, k++) { c.beginPath(); c.moveTo(x, -2 + j * 13); c.lineTo(x + 28, -2 + j * 13); c.lineTo(x + 28, 8 + j * 13); c.quadraticCurveTo(x + 14, 26 + j * 13, x, 8 + j * 13); c.closePath(); paint(c, ['#f3849f', '#f9a5b8', '#f7b0a0'][(k + j) % 3], -4 + j * 13, 22 + j * 13, 1.8); } box(c, L - 26, -8, RT - L + 52, 10, 5, '#fff3e2', 2); };
  const garden = (c, night) => {   // y=0 is the ground line
    const G = night ? ['#6f9aa0', '#7fae9f', '#8fbfa0'] : ['#c5ebbd', '#aee0aa', '#9ad9a0'];
    c.fillStyle = G[0]; for (const [x, r] of [[-120, 190], [60, 120], [1130, 170], [1330, 200]]) { el(c, x, 20, r, r * .62); c.fill(); }
    for (const [x, s] of [[30, 1], [1112, 1.1], [-70, 1.2], [1230, .9]]) { box(c, x - 8 * s, -70 * s, 16 * s, 76 * s, 5, '#d9a273'); const t = night ? '#6fa08f' : '#8ed6a0'; ball(c, x - 20 * s, -84 * s, 28 * s, 26 * s, t); ball(c, x + 20 * s, -84 * s, 28 * s, 26 * s, t); ball(c, x, -112 * s, 34 * s, 32 * s, t); dots(c, [[x - 18 * s, -90 * s], [x + 16 * s, -80 * s], [x + 4 * s, -116 * s]], 4 * s, '#f9b3c8'); }
    c.fillStyle = G[1]; c.fillRect(-600, 0, 2400, 120); const g = c.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, G[2]); g.addColorStop(1, G[1]); c.fillStyle = g; c.fillRect(-600, 14, 2400, 110); box(c, L - 14, -2, RT - L + 28, 18, 6, '#e6cfc0', 2);
    c.beginPath(); c.moveTo(118, 16); c.lineTo(202, 16); c.lineTo(230, 130); c.lineTo(90, 130); c.closePath(); c.fillStyle = night ? '#b9a9b4' : '#ffe9cf'; c.fill(); for (const [x, y] of [[150, 34], [180, 46], [140, 62], [185, 78]]) { el(c, x, y, 12, 5); c.fillStyle = 'rgba(107,63,94,.1)'; c.fill(); }
    for (let i = 0; i < 26; i++) { const x = -240 + i * 63 + (i * 37) % 29; if (x > 84 && x < 236) continue; line(c, [x, 44 + (i * 13) % 24, x, 30 + (i * 13) % 24], '#7fc08a', 2.6); flower(c, x, 28 + (i * 13) % 24, 7, ['#fff', '#f79ab8', '#ffd97a', '#b8a2ee'][i % 4]); }
  };

  TH.skyFill = sky; TH.windowPane = windowPane;

  /* ---------- cache ---------- */
  const cache = new Map();
  TH.clearRooms = () => cache.clear();
  const part = (key, x, y, w, h, fn) => { let k = cache.get(key); if (!k) { const q = TH.bgRes; k = TH.canvas(w * q, h * q); const g = k.getContext('2d'); g.scale(q, q); g.translate(-x, -y); fn(g); cache.set(key, k); } return k; };
  const blit = (c, key, x, y, w, h, oy, fn) => c.drawImage(part(key, x, y, w, h, fn), x, y + oy, w, h);
  TH.bgRes = 1.5;
  TH.drawSky = (c, v, t, night) => {   // v = {x0,x1,y0,y1} in world units
    const g = c.createLinearGradient(0, -2300, 0, 60); if (night) { g.addColorStop(0, '#3d3f86'); g.addColorStop(.5, '#6a68b0'); g.addColorStop(1, '#a894cc'); } else { g.addColorStop(0, '#8fd0f5'); g.addColorStop(.5, '#bfe7f8'); g.addColorStop(1, '#fdf0e2'); } c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    const R = TH.rng(3); for (let i = 0; i < 46; i++) { const x = -260 + R() * 1660, y = -2300 + R() * 2200, s = .7 + R() * .8, ph = R() * 6; if (y < v.y0 - 60 || y > v.y1 + 60) continue; if (night) { star(c, x, y, 3 + s * 2.2 + Math.sin(t * 2 + ph)); c.fillStyle = '#fff3c4'; c.fill(); } else if (i % 3 === 0) cloud(c, ((x + t * 5 * s + 400) % 1900) - 400, y, s, 'rgba(255,255,255,.88)'); }
    const sx = 250, sy = -2105; if (sy > v.y0 - 80 && sy < v.y1 + 80) { for (let i = 3; i > 0; i--) { el(c, sx, sy, 36 + i * 13 + Math.sin(t * 2) * 2); c.fillStyle = night ? 'rgba(255,244,200,.09)' : 'rgba(255,240,170,.22)'; c.fill(); } ball(c, sx, sy, 36, 36, night ? '#fff0c0' : '#ffe07a'); if (night) dots(c, [[sx - 16, sy - 16], [sx + 18, sy + 14], [sx + 14, sy - 20]], 5, '#f1dca0'); face(c, sx, sy, 1.5, night ? 'sleep' : 'happy'); }
  };
  TH.SUN = { x: 250, y: -2105, r: 60 };
  TH.drawHouse = (c, v, night) => {
    const n = night ? 'n' : 'd';
    if (v.y1 > -190) blit(c, 'garden' + n, -330, -190, 1800, 320, 0, g => garden(g, night));
    for (let i = 0; i < 5; i++) { const y = -i * 360; if (y > v.y0 - 4 && y - 362 < v.y1) blit(c, 'room' + i + n, 70, -362, 1000, 364, y, g => room(g, i, night)); }
    if (v.y0 < -1760) blit(c, 'roof' + n, 50, -314, 1040, 358, -1800, g => { roof(g, night); eave(g); });
  };
  TH.blit = blit;
})();
