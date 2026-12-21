/* Clothes, hats, shoes. Outfits: shoulders at y=-74, hips at -36. Hats: origin is the top of a 64-wide head. */
'use strict';
(() => {
  const { ink, lite, dark, rr, el, paint, box, ball, line, shine, heart, star, flower, dots, INK } = TH;
  TH.SKIN = ['#ffe3d1', '#fbd3b8', '#f2bf98', '#dda276', '#c2855a', '#9c6644', '#7b4c34', '#5b3728'];
  TH.HAIRC = ['#4a3230', '#7a4b32', '#a86b3c', '#e0a458', '#f6d98a', '#d96a4a', '#f29bbd', '#b59be8', '#7fc4e8', '#8fd6b4', '#2f2a3d', '#f4f0f4'];
  TH.CLOTHC = ['#f79ab8', '#ffb38a', '#ffd97a', '#a5dfb9', '#8fcdf0', '#b8a2ee', '#f3738a', '#fff3e2', '#7c8fd8'];
  TH.HAIR = ['bob', 'long', 'pigtails', 'pony', 'buns', 'curly', 'braids', 'pixie'];
  // 1 = in the closet from day one, 0 = found in a shop, on a trip or in a holiday box
  TH.OUTFIT = { tee: 1, dress: 1, overalls: 1, pjs: 1, hoodie: 1, berry: 0, tutu: 0, rain: 0, starry: 0, gown: 0, cozy: 0, bloom: 0, sporty: 0, snowsuit: 0, parka: 0, hanbok1: 0, hanbok2: 0, hanbok3: 0, hanbok4: 0 };
  TH.HAT = { none: 1, bow: 1, beanie: 1, sunhat: 1, wreath: 1, crown: 0, beret: 0, party: 0, frog: 0, catears: 0, straw: 0, pom: 0, muffs: 0, jobawi: 0, gat: 0 };
  TH.SHOES = { sneaker: 1, mary: 1, boots: 1, slipper: 0, rainboot: 0, sparkle: 0, sandal: 0, hearty: 0, wooly: 0, kkotsin: 0 };
  TH.HATC = { bow: '#f3738a', beanie: '#8fcdf0', sunhat: '#f6dca0', wreath: '#a5dfb9', crown: '#ffd45e', beret: '#e8607c', party: '#b8a2ee', frog: '#9ddc9a', catears: '#f9b3c8', straw: '#f6dca0', pom: '#f3738a', muffs: '#b8a2ee', jobawi: '#8f4a72', gat: '#4a4452' };
  TH.OUTC = { berry: '#f3738a', tutu: '#f7a8cc', rain: '#ffd45e', starry: '#7c8fd8', gown: '#a9d8f5', cozy: '#e8a27c', bloom: '#b4e3cf', sporty: '#8fcdf0', snowsuit: '#f3738a', parka: '#7c8fd8', hanbok1: '#f2809c', hanbok2: '#5f86d6', hanbok3: '#f6c453', hanbok4: '#6f9fd8' };
  // hanbok jackets: [jacket, cuffs, ribbon]; hanbok4 is trousers with a vest
  TH.HANBOK = { hanbok1: ['#ffe9a6', '#fffaf4', '#e8607c'], hanbok2: ['#ffd3de', '#e8607c', '#c9445f'], hanbok3: ['#9fdcc0', '#fffaf4', '#e0617f'], hanbok4: ['#fffaf0', '#fffaf4', '#f6c453'] };
  TH.SHOEC = { sneaker: '#f79ab8', mary: '#8a5a6b', boots: '#c08a5c', slipper: '#fff3e2', rainboot: '#7fc4e8', sparkle: '#ffd45e', sandal: '#e0a458', hearty: '#f3738a', wooly: '#c9a58c', kkotsin: '#e8607c' };

  TH.hat = (c, v) => {
    const col = TH.HATC[v]; if (!col) return; if (TH.HATX && TH.HATX[v]) return TH.HATX[v](c, col);
    if (v === 'bow') {
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(s * 10, -20, s * 30, -20, s * 27, -2); c.bezierCurveTo(s * 30, 13, s * 10, 13, 0, 1); c.closePath(); paint(c, col, -18, 12); line(c, [s * 6, -1, s * 13, -4, s * 18, -4], ink(col), 1.6); }
      box(c, -6, -8, 12, 14, 5, lite(col, .25));
    } else if (v === 'beanie') {
      c.beginPath(); c.moveTo(-31, 10); c.bezierCurveTo(-32, -28, 32, -28, 31, 10); c.closePath(); paint(c, col, -20, 12);
      c.save(); c.clip(); for (let i = -2; i < 3; i++) line(c, [i * 13, -22, i * 14, 10], lite(col, .5), 3); c.restore();
      box(c, -34, 4, 68, 13, 6, lite(col, .55)); ball(c, 0, -22, 9, 9, '#fff6ea');
    } else if (v === 'sunhat') {
      ball(c, 0, 8, 50, 11, col); c.beginPath(); c.moveTo(-27, 6); c.bezierCurveTo(-27, -26, 27, -26, 27, 6); c.quadraticCurveTo(0, 13, -27, 6); paint(c, col, -20, 10);
      c.beginPath(); c.moveTo(-27.5, -2); c.quadraticCurveTo(0, 6, 27.5, -2); c.lineTo(27, 6); c.quadraticCurveTo(0, 13, -27, 6); c.closePath(); c.fillStyle = '#f79ab8'; c.fill(); flower(c, 20, 1, 9, '#fff');
    } else if (v === 'wreath') {
      for (let i = 0; i < 11; i++) { const a = Math.PI * (1.02 + i / 10 * .96); el(c, Math.cos(a) * 31, 14 + Math.sin(a) * 15, 7, 4.2, a + 1.2 + (i % 2) * .8); paint(c, col, 0, 14, 1.6); }
      [['#f79ab8', -22, 5], ['#fff', -11, 0], ['#ffb38a', 1, -2], ['#fff', 13, 0], ['#b8a2ee', 23, 6]].forEach(([k, x, y]) => flower(c, x, y, 8, k));
    } else if (v === 'crown') {
      c.beginPath(); c.moveTo(-24, 8); c.lineTo(-28, -15); c.lineTo(-13, -5); c.lineTo(0, -23); c.lineTo(13, -5); c.lineTo(28, -15); c.lineTo(24, 8); c.quadraticCurveTo(0, 14, -24, 8); c.closePath(); paint(c, col, -22, 12);
      [[-28, -16], [0, -24], [28, -16]].forEach(p => ball(c, p[0], p[1], 4, 4, '#f79ab8', 1.8)); heart(c, 0, 1, 5); c.fillStyle = '#f3738a'; c.fill();
    } else if (v === 'beret') {
      c.beginPath(); c.moveTo(-28, 8); c.bezierCurveTo(-48, -10, -14, -26, 10, -21); c.bezierCurveTo(36, -17, 40, 2, 29, 8); c.quadraticCurveTo(0, 15, -28, 8); c.closePath(); paint(c, col, -22, 12); line(c, [3, -21, 5, -28, 9, -29], ink(col), 4); shine(c, -15, -8, 9, 4, -.4, .4);
    } else if (v === 'party') {
      c.beginPath(); c.moveTo(-20, 8); c.lineTo(0, -40); c.lineTo(20, 8); c.quadraticCurveTo(0, 14, -20, 8); c.closePath(); paint(c, col, -40, 10);
      c.save(); c.clip(); [['#ffd45e', -8, 1], ['#fff', 7, 3], ['#f79ab8', 1, -12], ['#fff', -3, -25]].forEach(([k, x, y]) => dots(c, [[x, y]], 4, k)); c.restore(); star(c, 0, -42, 10); paint(c, '#ffd45e', -52, -32, 2);
    } else if (v === 'catears') {
      line(c, [-30, 12, 0, -24, 30, 12], ink(col), 7); line(c, [-30, 12, 0, -24, 30, 12], col, 3.6); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 6, -6); c.quadraticCurveTo(s * 16, -28, s * 25, -28); c.quadraticCurveTo(s * 30, -12, s * 27, 4); c.closePath(); paint(c, col, -28, 4); c.beginPath(); c.moveTo(s * 13, -7); c.lineTo(s * 22, -20); c.lineTo(s * 23, -3); c.closePath(); c.fillStyle = '#fff3e2'; c.fill(); }
    } else if (v === 'straw') {
      ball(c, 0, 9, 46, 9, col); c.beginPath(); c.moveTo(-25, 7); c.quadraticCurveTo(-25, -18, -18, -20); c.lineTo(18, -20); c.quadraticCurveTo(25, -18, 25, 7); c.quadraticCurveTo(0, 12, -25, 7); c.closePath(); paint(c, col, -20, 10); line(c, [-25, 0, 0, 6, 25, 0], '#7c8fd8', 7);
    } else if (v === 'pom') {
      c.beginPath(); c.moveTo(-31, 10); c.bezierCurveTo(-30, -30, 30, -30, 31, 10); c.closePath(); paint(c, col, -22, 12); c.save(); c.clip(); for (let x = -28; x < 34; x += 14) { star(c, x, -5, 5, 6, .35); c.fillStyle = '#fff'; c.fill(); } c.restore(); box(c, -34, 4, 68, 12, 6, '#fffaf4'); for (const s of [-1, 1]) { line(c, [s * 31, 12, s * 34, 34], ink(col), 2.4); ball(c, s * 34, 38, 7, 7, '#fffaf4', 2); } ball(c, 0, -24, 10, 10, '#fffaf4');
    } else if (v === 'muffs') {
      line(c, [-32, 28, 0, -44, 32, 28], ink(col), 8); line(c, [-32, 28, 0, -44, 32, 28], col, 4.4); for (const s of [-1, 1]) { ball(c, s * 33, 28, 11, 13, '#fffaf4'); ball(c, s * 35, 28, 6, 8, col, 1.6); }
    } else if (v === 'jobawi') {   // a warm winter cap: covers the ears, beads along the edge
      c.beginPath(); c.moveTo(-32, 36); c.bezierCurveTo(-44, -4, -22, -22, 0, -20); c.bezierCurveTo(22, -22, 44, -4, 32, 36); c.quadraticCurveTo(30, 14, 12, 9); c.quadraticCurveTo(0, 18, -12, 9); c.quadraticCurveTo(-30, 14, -32, 36); c.closePath(); paint(c, col, -22, 36); line(c, [-26, 18, -16, 5, -1, 13], '#f6c453', 2); line(c, [26, 18, 16, 5, 1, 13], '#f6c453', 2); flower(c, 0, 0, 8, '#ffb9cd'); dots(c, [[-16, -6], [16, -6]], 2.4, '#9fdcc0'); ball(c, 0, -20, 5, 4, '#e8607c', 1.6); line(c, [0, -20, 10, -30], '#e8607c', 2.6);
    } else if (v === 'gat') {   // the wide see-through hat with a tall crown and a bead string
      el(c, 0, 6, 52, 9); c.fillStyle = 'rgba(74,68,82,.78)'; c.fill(); c.strokeStyle = '#3a3442'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(-21, 5); c.lineTo(-17, -32); c.quadraticCurveTo(0, -38, 17, -32); c.lineTo(21, 5); c.quadraticCurveTo(0, 10, -21, 5); c.closePath(); paint(c, '#5a5363', -36, 8, 2); line(c, [-21, 1, 0, 6, 21, 1], '#8f86a0', 3); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) dots(c, [[s * (30 - i * 1.5), 16 + i * 7]], 2, ['#f6c453', '#e8607c'][i % 2]);
    } else if (v === 'frog') {
      c.beginPath(); c.moveTo(-33, 14); c.bezierCurveTo(-36, -26, 36, -26, 33, 14); c.quadraticCurveTo(0, 2, -33, 14); c.closePath(); paint(c, col, -20, 12);
      for (const s of [-18, 18]) { ball(c, s, -16, 10, 10, col); dots(c, [[s, -16]], 5, '#fff'); dots(c, [[s, -15]], 3, INK); } line(c, [-8, -5, 0, 0, 8, -5], ink(col), 2);
    }
  };

  const torso = (c, col, b = -34, hw = 18) => { c.beginPath(); c.moveTo(-13, -76); c.quadraticCurveTo(-20, -74, -20, -64); c.lineTo(-hw, b); c.quadraticCurveTo(0, b + 5, hw, b); c.lineTo(20, -64); c.quadraticCurveTo(20, -74, 13, -76); c.quadraticCurveTo(0, -70, -13, -76); c.closePath(); paint(c, col, -76, b); };
  const skirt = (c, col, hw, b, n = 4) => { c.beginPath(); c.moveTo(-15, -54); c.quadraticCurveTo(-hw + 4, -44, -hw, b); const w = hw * 2 / n; for (let i = 0; i < n; i++) c.quadraticCurveTo(-hw + w * (i + .5), b + 8, -hw + w * (i + 1), b); c.quadraticCurveTo(hw - 4, -44, 15, -54); c.closePath(); paint(c, col, -54, b + 4); };
  TH.outfitLegs = (id, col) => ({ tee: '#7c9fd8', overalls: col, pjs: col, starry: '#fff3e2', sporty: '#7c8fd8', snowsuit: col, parka: '#fff3e2', hanbok4: col })[id] || null;
  // [colour, how far down the arm, extra width, cuff colour]
  TH.outfitSleeve = (id, col) => TH.HANBOK[id] ? [TH.HANBOK[id][0], .92, id === 'hanbok4' ? 3 : 4.5, TH.HANBOK[id][1]] : ({ tee: [col, .5], dress: [col, .42], overalls: ['#fff3e2', .5], pjs: [col, .9], hoodie: [col, .95], berry: [col, .42], tutu: [null, 0], rain: [col, .95], starry: [col, .95], gown: ['#ffffff', .4], cozy: [col, .95], bloom: ['#fffaf2', .42], sporty: ['#ffffff', .5], snowsuit: [col, .95], parka: [col, .95] })[id] || [null, 0];
  // short jacket: white collar strip crossing over, a long ribbon tied to one side
  const jeogori = (c, id, b = -52) => {
    const [j, , rib] = TH.HANBOK[id]; c.beginPath(); c.moveTo(-13, -76); c.quadraticCurveTo(-21, -74, -21, -64); c.lineTo(-19, b); c.quadraticCurveTo(0, b + 7, 19, b); c.lineTo(21, -64); c.quadraticCurveTo(21, -74, 13, -76); c.quadraticCurveTo(0, -70, -13, -76); c.closePath(); paint(c, j, -76, b + 4);
    line(c, [-12, -76, -1, -67, 4, -61], rib, 8); line(c, [13, -76, 4, -66, -6, -58], rib, 8); line(c, [-11, -76, -1, -68, 3, -63], '#ffffff', 3.4); line(c, [12, -76, 4, -67, -5, -60], '#ffffff', 3.4);
  };
  const ribbon = (c, id, x = -5, y = -58, l = 30) => { const r = TH.HANBOK[id][2]; line(c, [x, y, x - 3, y + l * .5, x - 2, y + l], ink(r), 6.4); line(c, [x + 2, y, x + 5, y + l * .4, x + 5, y + l * .8], ink(r), 6.4); line(c, [x, y, x - 3, y + l * .5, x - 2, y + l], r, 3.6); line(c, [x + 2, y, x + 5, y + l * .4, x + 5, y + l * .8], r, 3.6); el(c, x + 9, y + 1, 9, 4.2, .15); paint(c, r, y - 4, y + 5, 1.6); ball(c, x + 1, y, 3.4, 3.4, r, 1.5); };
  const chima = id => (c, col, low) => { const b = low ? -20 : -5, hw = low ? 33 : 40; c.beginPath(); c.moveTo(-17, -60); c.bezierCurveTo(-30, -48, -hw - 1, -28, -hw, b - 4); c.quadraticCurveTo(0, b + 8, hw, b - 4); c.bezierCurveTo(hw + 1, -28, 30, -48, 17, -60); c.closePath(); paint(c, col, -60, b + 4); c.save(); c.clip(); for (const x of [-26, -13, 0, 13, 26]) line(c, [x * .45, -58, x, -34, x * 1.35, b + 4], dark(col, .12), 1.8); c.restore(); line(c, [-hw + 1, b - 8, 0, b + 3, hw - 1, b - 8], lite(col, .55), 3); jeogori(c, id); ribbon(c, id, -5, -57, low ? 24 : 34); };
  const OUT = {
    hanbok1: chima('hanbok1'), hanbok2: chima('hanbok2'), hanbok3: chima('hanbok3'),
    hanbok4(c, col) { c.beginPath(); c.moveTo(-19, -50); c.bezierCurveTo(-28, -34, -26, -18, -14, -14); c.lineTo(-2, -15); c.lineTo(0, -30); c.lineTo(2, -15); c.lineTo(14, -14); c.bezierCurveTo(26, -18, 28, -34, 19, -50); c.closePath(); paint(c, col, -50, -12); jeogori(c, 'hanbok4', -42); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 13, -75); c.quadraticCurveTo(s * 21, -73, s * 21, -63); c.lineTo(s * 20, -38); c.lineTo(s * 8, -36); c.lineTo(s * 8, -62); c.closePath(); paint(c, '#e8607c', -75, -36, 2); } for (const y of [-54, -46]) ball(c, -1, y, 3, 3, '#f6c453', 1.3); },
    cozy(c, col) { skirt(c, col, 25, -24, 3); torso(c, col, -36, 19); box(c, -13, -80, 26, 10, 5, lite(col, .25), 1.8); c.save(); c.translate(0, -50); for (const x of [-10, 0, 10]) line(c, [x, -14, x - 3, -4, x + 3, 4, x, 14], lite(col, .5), 2); c.restore(); line(c, [-24, -26, 0, -19, 24, -26], lite(col, .5), 4); },
    bloom(c, col) { skirt(c, col, 33, -20, 5); torso(c, '#fffaf2', -52, 16); for (const [x, y, k] of [[-19, -30, '#f79ab8'], [-4, -38, '#fff'], [10, -28, '#ffd97a'], [21, -36, '#f79ab8'], [-8, -24, '#b8a2ee']]) flower(c, x, y, 7, k); line(c, [-15, -53, 0, -49, 15, -53], '#f79ab8', 4.5); heart(c, 0, -62, 4.5); c.fillStyle = '#f79ab8'; c.fill(); },
    sporty(c, col) { torso(c, '#ffffff'); c.beginPath(); c.moveTo(-9, -75); c.lineTo(-18, -34); c.lineTo(18, -34); c.lineTo(9, -75); c.quadraticCurveTo(0, -70, -9, -75); c.closePath(); c.fillStyle = col; c.fill(); star(c, 0, -54, 8); c.fillStyle = '#ffe08a'; c.fill(); },
    snowsuit(c, col) { c.beginPath(); c.moveTo(-14, -77); c.quadraticCurveTo(-25, -72, -24, -54); c.quadraticCurveTo(-26, -36, -19, -28); c.quadraticCurveTo(0, -22, 19, -28); c.quadraticCurveTo(26, -36, 24, -54); c.quadraticCurveTo(25, -72, 14, -77); c.closePath(); paint(c, col, -77, -26); for (const y of [-60, -44]) line(c, [-23, y, 0, y + 5, 23, y], dark(col, .18), 2); line(c, [0, -72, 0, -28], '#fff', 2.6); box(c, -17, -82, 34, 12, 6, '#fffaf4'); star(c, 12, -52, 5, 6, .35); c.fillStyle = '#fff'; c.fill(); },
    parka(c, col) { c.beginPath(); c.moveTo(-14, -77); c.quadraticCurveTo(-24, -72, -23, -56); c.lineTo(-27, -24); c.quadraticCurveTo(0, -16, 27, -24); c.lineTo(23, -56); c.quadraticCurveTo(24, -72, 14, -77); c.closePath(); paint(c, col, -77, -20); line(c, [-27, -23, 0, -15, 27, -23], '#fffaf4', 7); line(c, [0, -70, 0, -22], ink(col), 1.8); for (const y of [-60, -48, -36]) line(c, [-5, y, 5, y], '#d9a273', 4); box(c, -18, -83, 36, 13, 6, '#fffaf4'); for (const s of [-1, 1]) box(c, s * 14 - 5, -44, 10, 9, 3, lite(col, .25), 1.5); },
    tee(c, col) { torso(c, col); heart(c, 0, -56, 6.5); c.fillStyle = lite(col, .75); c.fill(); },
    dress(c, col) { skirt(c, col, 31, -24); torso(c, col, -52, 16); dots(c, [[-17, -32], [-6, -38], [6, -30], [17, -36], [-2, -26]], 2.6, lite(col, .7)); line(c, [-15, -53, 0, -49, 15, -53], '#ffffff', 4); for (const s of [-1, 1]) { el(c, s * 6, -73, 7, 4, s * .5); paint(c, '#ffffff', -78, -68, 1.5); } },
    overalls(c, col) { torso(c, '#fff3e2'); c.fillStyle = '#f3a0b4'; for (let y = -70; y < -55; y += 6) c.fillRect(-17, y, 34, 2); box(c, -13, -62, 26, 28, 5, col); line(c, [-11, -60, -13, -74], col, 5); line(c, [11, -60, 13, -74], col, 5); dots(c, [[-9, -58], [9, -58]], 2.4, '#ffe08a'); rr(c, -7, -53, 14, 10, 4); c.strokeStyle = lite(col, .5); c.lineWidth = 1.8; c.stroke(); },
    pjs(c, col) { torso(c, col); c.fillStyle = '#fff8dc'; for (const p of [[-9, -62], [8, -55], [-7, -45], [10, -42]]) { star(c, p[0], p[1], 4); c.fill(); } line(c, [0, -70, 0, -38], lite(col, .6), 2); dots(c, [[0, -62], [0, -52], [0, -43]], 1.8, '#fff'); },
    hoodie(c, col) { skirt(c, '#fff3e2', 26, -27, 5); torso(c, col, -42, 19); rr(c, -10, -56, 20, 11, 5); c.fillStyle = dark(col, .12); c.fill(); line(c, [-14, -75, 0, -63, 14, -75], lite(col, .45), 6); line(c, [-4, -67, -5, -58], '#fff', 1.8); line(c, [4, -67, 5, -58], '#fff', 1.8); },
    berry(c, col) { skirt(c, col, 33, -23, 5); torso(c, col, -52, 16); dots(c, [[-20, -31], [-9, -39], [0, -29], [10, -38], [21, -31], [-6, -60], [6, -60]], 1.7, '#ffe9a8', 2.6); for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 6 - 4, -75); c.lineTo(i * 7, -64); c.lineTo(i * 6 + 4, -75); c.closePath(); paint(c, '#8ed08a', -76, -64, 1.4); } },
    tutu(c, col) { skirt(c, lite(col, .5), 37, -32, 8); skirt(c, lite(col, .25), 33, -37, 7); torso(c, col, -50, 15); star(c, 0, -62, 6); c.fillStyle = '#fff8dc'; c.fill(); },
    rain(c, col) { c.beginPath(); c.moveTo(-13, -76); c.quadraticCurveTo(-20, -74, -21, -62); c.lineTo(-27, -27); c.quadraticCurveTo(0, -20, 27, -27); c.lineTo(21, -62); c.quadraticCurveTo(20, -74, 13, -76); c.quadraticCurveTo(0, -70, -13, -76); c.closePath(); paint(c, col, -76, -24); line(c, [0, -71, 0, -25], ink(col), 1.6); dots(c, [[5, -62], [5, -50], [5, -38]], 2.8, '#7fc4e8'); for (const s of [-15, 15]) { rr(c, s - 6, -42, 12, 9, 3); c.strokeStyle = ink(col); c.lineWidth = 1.6; c.stroke(); } },
    starry(c, col) { torso(c, col); star(c, 0, -55, 11); paint(c, '#ffd97a', -66, -44, 1.6); dots(c, [[-12, -42], [12, -44], [-11, -68], [12, -68]], 1.7, '#fff'); },
    gown(c, col) { skirt(c, lite(col, .3), 40, -14, 6); skirt(c, col, 35, -28, 5); torso(c, col, -52, 16); for (const p of [[-18, -34], [2, -38], [18, -32]]) { dots(c, [p], 5, '#fff', 3.4); dots(c, [[p[0] + 5, p[1] + 1]], 4, '#fff', 2.8); } line(c, [-15, -53, 0, -49, 15, -53], '#ffe08a', 4); }
  };
  TH.OUT = OUT; TH.cut = { torso, skirt };
  TH.outfit = (c, id, col, low) => OUT[id] && OUT[id](c, col, low);   // low = cut short, for friends
  TH.shoe = (c, v, x, y, s) => {  // x,y = ankle; s = side
    const o = TH.SHOEC[v] || '#f79ab8';
    if (v === 'boots' || v === 'rainboot' || v === 'wooly') box(c, x - 7.5, y - 12, 15, 16, 4, o, 2);
    c.beginPath(); c.moveTo(x - 8, y + 8); c.quadraticCurveTo(x - 10, y - 3, x, y - 3); c.quadraticCurveTo(x + 10, y - 3, x + 8 + (s > 0 ? 2 : 0), y + 8); c.lineTo(x - 8 - (s < 0 ? 2 : 0), y + 8); c.closePath(); paint(c, o, y - 4, y + 8, 2);
    if (v === 'sneaker') line(c, [x - 8, y + 7, x + 8, y + 7], '#fff', 3);
    if (v === 'mary') line(c, [x - 5, y + 1, x + 5, y + 1], '#fff', 1.6);
    if (v === 'slipper') for (const q of [-3, 3]) { el(c, x + q, y - 5, 2, 5, q * .08); paint(c, '#fff3e2', y - 10, y, 1.4); dots(c, [[x + q, y + 2]], 1.1, INK); }
    if (v === 'wooly') box(c, x - 9, y - 16, 18, 8, 4, '#fffaf4', 1.8);
    if (v === 'sandal') { line(c, [x - 6, y, x + 4, y + 5], '#fff3e2', 2.4); line(c, [x + 6, y, x - 4, y + 5], '#fff3e2', 2.4); }
    if (v === 'hearty') { heart(c, x, y + 2, 3.4); c.fillStyle = '#fff'; c.fill(); }
    if (v === 'kkotsin') { line(c, [x - 8, y + 7, x + 8, y + 7], '#fff', 2); line(c, [x + s * 6, y + 2, x + s * 11, y, x + s * 12, y - 4], o, 3.4); dots(c, [[x, y + 1]], 2, '#ffe08a'); }
    if (v === 'rainboot') dots(c, [[x, y - 4]], 2, '#fff');
    if (v === 'sparkle') { star(c, x, y + 3, 4); c.fillStyle = '#fff'; c.fill(); }
  };
})();
