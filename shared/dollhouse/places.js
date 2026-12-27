/* Places outside the house. Everything is free.
   A place: { w, vw, vh (what fits on screen), bottom, x0, x1 (walking limits), stops:[{x,label,pic}], start:[[x,y]..],
     stock:[{t,v,x,y,lend}] (a taken thing is replaced at once; lend = stays at the place), fixtures:[[type,{..}]], till (checkout first),
     draw(c,view,night,t), over(c,view,t), step(dt,t), land(it) (special ground), grab(it,centre), tap(it), spot(x,y), keep(save), open() } */
'use strict';
(() => {
  const S = TH.shop = { busy: false }, items = TH.items;
  const moveScene = (it, s) => { it.s = s; for (const k of TH.kids(it)) moveScene(k, s); };
  const stockUp = (q, born) => { const it = TH.add(q.t, { v: q.v, c: q.c, s: TH.scene, x: q.x, y: q.y }); it.stock = 1; it.slot = q; if (born) it.r.sv = 3; return it; };
  S.take = it => { const q = it.slot, sc = TH.scene; delete it.stock; delete it.slot; if (q.lend) it.prop = 1; else it.good = 1; setTimeout(() => { if (TH.scene === sc && items.size < 420) stockUp(q, 1); }, 350); };
  const furnish = (pl, name, go) => {
    TH.scene = name; go.forEach((it, n) => { TH.detach(it, { x: pl.start[n][0], y: pl.start[n][1] }); moveScene(it, name); it.r.happyT = 1.5; it.r.hop = .5; });
    for (const q of pl.stock || []) stockUp(q); for (const [t, o] of pl.fixtures || []) { const it = TH.add(t, Object.assign({ s: name }, o)); it.prop = 1; }
    if (pl.open) pl.open(); TH.ui.sceneUi(); TH.view.cx = pl.start[0][0]; TH.view.center();
  };
  S.enter = (name, friends) => { S.bagged = false; TH.S.bag = []; TH.clearRooms(); furnish(TH.PLACES[name], name, [TH.girlIt(), ...friends].filter(Boolean)); TH.audio.play('door'); TH.save(); };
  // straight on to the next place (the plane lands)
  S.next = name => { const go = out(); TH.clearRooms(); furnish(TH.PLACES[name], name, go); TH.save(); };
  const own = it => { if (['cloth', 'hat', 'shoes'].includes(it.t)) TH.S.owned[it.v] = 1; };
  // take everybody out of the place, with whatever they hold or wear; the rest of her finds go into the bag
  const out = () => {
    const pl = TH.place(), here = [...items.values()].filter(i => i.s === TH.scene); if (pl.keep) pl.keep(TH.S);
    for (const it of here) { if (TH.isChar(it) || it.prop || it.stock || it.k === 'mouth') continue; if (!TH.carrier(it)) { if (TH.S.bag.length < 60) TH.S.bag.push({ t: it.t, v: it.v, c: it.c, hol: it.hol }); own(it); items.delete(it.i); } }
    const who = here.filter(i => TH.isChar(i) && !(i.p && items.has(i.p) && TH.isChar(items.get(i.p)))); for (const it of who) { TH.detach(it, { x: 0, y: 0 }); Object.assign(it.r, { run: null, glide: null, fx: 1, dx: 0, dy: 0, wind: 0, hugT: 0, spin: 0 }); delete it.r.lean; }
    for (const it of here) if (it.prop || it.stock || it.k === 'mouth') items.delete(it.i);
    return who.sort((a, b) => (b.ck === 'girl') - (a.ck === 'girl'));
  };

  /* ---------- checkout: beeps, hearts, no money ---------- */
  const goods = all => { const b = TH.find(i => i.t === 'basket'); return [...items.values()].filter(i => i.good && i.s === TH.scene && (b && i.p === b.i || (all && !i.p && !i.r.drag))); };
  S.checkout = async all => {
    if (S.busy) return; const reg = TH.find(i => i.t === 'register'), list = goods(all); reg.r.sv = 2;
    if (!list.length) { TH.audio.play('beep'); reg.r.flash = .5; if (!all) TH.ui.say('Drag things into the basket!'); return; }
    S.busy = true;
    for (const it of list) { if (!items.has(it.i) || it.r.drag) continue; const p = TH.worldPos(it); delete it.p; delete it.k; it.x = reg.x - 46; it.y = reg.y - 86; it.r.dx = p.x - it.x; it.r.dy = Math.min(-60, p.y - it.y); it.r.vy = -100; await TH.wait(320); TH.audio.play('beep'); reg.r.flash = .25; TH.fx('sparkles', it, 5); await TH.wait(200); TH.S.bag.push({ t: it.t, v: it.v, c: it.c }); own(it); items.delete(it.i); }
    TH.audio.play('yay'); TH.fx('hearts', reg, 12); S.bagged = true; S.busy = false; TH.ui.say('All free!'); TH.ui.pulseHome(true); TH.save();
  };
  S.home = async () => {
    if (S.busy || !TH.place() || TH.place().moving) return; TH.dropAll(); if (TH.place().till && goods(true).length) await S.checkout(true);
    const who = out(), bag = TH.S.bag; TH.S.bag = []; TH.clearRooms(); TH.scene = 'home';
    who.forEach((it, n) => { it.x = 170 + n * 105; it.y = -14 - (n % 2) * 12; moveScene(it, 'home'); it.r.hop = .5; it.r.happyT = 1.4; });
    if (bag.length) { const b = TH.find(i => i.t === 'bag' && i.s === 'home'); if (b) b.cont = (b.cont || []).concat(bag); else { const n = TH.add('bag', { x: 170 + who.length * 105, y: -10, cont: bag }); n.r.dy = -120; } }
    TH.ui.pulseHome(false); TH.ui.sceneUi(); TH.audio.play('door'); TH.view.center(); TH.view.goFloor(0, true); TH.save();
  };

  /* ---------- wide backgrounds: painted once in tiles, only the visible ones are used ---------- */
  const tiles = new Map(), TW = 400, old = TH.clearRooms; TH.clearRooms = () => { old(); tiles.clear(); };
  TH.tiles = (c, key, v, w, y0, y1, fn) => {
    const q = Math.min(2, TH.bgRes); for (let x = Math.max(0, Math.floor(v.x0 / TW)); x * TW < Math.min(w, v.x1); x++) {
      const id = key + x; let k = tiles.get(id); if (!k) { k = TH.canvas(TW * q + 2, (y1 - y0) * q); const g = k.getContext('2d'); g.scale(q, q); g.translate(-x * TW, -y0); fn(g, x * TW, x * TW + TW); tiles.set(id, k); }
      if (c) c.drawImage(k, x * TW, y0, TW + 2 / q, y1 - y0);
    }
  };
  // paint one tile ahead of time; false = all done
  TH.warm = (key, w, y0, y1, fn) => { for (let x = 0; x * TW < w; x++) if (!tiles.has(key + x)) { TH.tiles(null, key, { x0: x * TW, x1: x * TW + 1 }, w, y0, y1, fn); return true; } return false; };

  /* ---------- the two shops ---------- */
  const { rr, paint, box, ball, line, heart, ink, lite } = TH, T = -452;
  const row = (a, t, x0, dx, y) => a.map((v, i) => t ? { t, v, x: x0 + i * dx, y } : { t: v, x: x0 + i * dx, y });
  const hall = (c, night, o) => {
    TH.skyFill(c, -600, -1000, 2400, 1200, night); TH.cloud(c, -60, -520, 1.4); TH.cloud(c, 1180, -540, 1.2); c.fillStyle = night ? '#7fae9f' : '#aee0aa'; c.fillRect(-600, -6, 2400, 400); c.fillStyle = night ? '#a79bb0' : '#f3e3d6'; c.fillRect(-600, 6, 2400, 44); for (let x = -600; x < 1800; x += 80) line(c, [x, 8, x - 12, 48], 'rgba(107,63,94,.12)', 2);
    c.fillStyle = o.wall; c.fillRect(20, T, 1100, -T - 78); c.fillStyle = o.stripe; for (let x = 20; x < 780; x += 48) c.fillRect(x, T, 24, -T - 78); c.fillStyle = '#fff6e4'; c.fillRect(790, T, 330, -T - 78); for (let y = T + 30, k = 0; y < -90; y += 40, k++) for (let x = 812 + (k % 2) * 23; x < 1112; x += 46) { heart(c, x, y, 4); c.fillStyle = '#ffe3c0'; c.fill(); }
    const g = c.createLinearGradient(0, -78, 0, 0); g.addColorStop(0, o.floor); g.addColorStop(1, lite(o.floor, .4)); c.fillStyle = g; c.fillRect(20, -78, 1100, 78); c.fillStyle = 'rgba(255,255,255,.42)'; const ys = [-78, -58, -33, 0]; for (let j = 0; j < 3; j++) for (let i = 0; i < 22; i++) if ((i + j) % 2) { const px = (x, y) => 570 + (x - 570) * (1 + (y + 78) / 78 * .1), a = 20 + i * 50; c.beginPath(); c.moveTo(px(a, ys[j]), ys[j]); c.lineTo(px(a + 50, ys[j]), ys[j]); c.lineTo(px(a + 50, ys[j + 1]), ys[j + 1]); c.lineTo(px(a, ys[j + 1]), ys[j + 1]); c.fill(); }
    box(c, 20, -86, 1100, 10, 0, '#fff8ee', 1.6); o.shelves(c);
    rr(c, 966, -290, 124, 214, [58, 58, 4, 4]); paint(c, '#ffffff', -290, -76); rr(c, 976, -280, 104, 204, [50, 50, 2, 2]); paint(c, '#a9d8f5', -280, -76); c.save(); rr(c, 991, -262, 74, 104, [36, 36, 8, 8]); c.clip(); TH.skyFill(c, 990, -266, 76, 110, night); TH.cloud(c, 1024, -230, .5); c.fillStyle = '#aee0aa'; c.fillRect(990, -182, 80, 30); c.restore(); rr(c, 991, -262, 74, 104, [36, 36, 8, 8]); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); ball(c, 1068, -120, 5, 5, '#ffdf8e', 1.8);
    box(c, 340, -428, 150, 52, 24, o.sign); c.save(); c.translate(415, 0); o.logo(c); c.restore();
    for (const x of [8, 1112]) { c.beginPath(); c.rect(x, T, 20, -T + 4); paint(c, '#ffdcc2', T, 0, 2); }
    for (let i = 0; i < 19; i++) { const x = -12 + i * 61.4; c.beginPath(); c.moveTo(x + 10, T - 34); c.lineTo(x + 51, T - 34); c.lineTo(x + 61, T + 4); c.quadraticCurveTo(x + 30, T + 34, x, T + 4); c.closePath(); paint(c, i % 2 ? '#fffaf2' : o.sign, T - 34, T + 20, 2); } box(c, 0, T - 46, 1140, 16, 8, '#fff3e2');
  };
  const shop = (o, stock, keeper) => ({ w: 1140, vw: 1140, vh: 530, bottom: 33, x0: 24, x1: 1116, till: 1, stock, start: [[590, -14], [470, -20], [350, -14], [230, -18]],
    fixtures: [[keeper, { x: 850, y: -96 }], ['register', { x: 900, y: -26 }], ['basket', { x: 715, y: -8 }]], spot: (x, y) => Math.abs(x - 1028) < 62 && y > -290 && y < -70 && (S.home(), true),
    draw(c, v, night) { c.fillStyle = night ? '#4a4b8f' : '#a6dcf7'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, -700 - v.y0); c.fillStyle = night ? '#7fae9f' : '#aee0aa'; c.fillRect(v.x0, 100, v.x1 - v.x0, Math.max(0, v.y1 - 100)); TH.blit(c, o.key + (night ? 'n' : 'd'), -330, -760, 1800, 900, 0, g => hall(g, night, o)); } });
  const clothes = [...row(['berry', 'tutu', 'rain', 'starry', 'gown', 'cozy', 'bloom', 'sporty'], 'cloth', 84, 86, -262), ...row(['crown', 'beret', 'party', 'frog', 'catears', 'straw', 'pom'], 'hat', 88, 86, -178), { t: 'wand', x: 690, y: -178 }, ...row(['slipper', 'rainboot', 'sparkle', 'sandal', 'hearty', 'wooly'], 'shoes', 92, 108, -112)];
  TH.PLACES.clothes = shop({ key: 'clo', wall: '#fde3ec', stripe: '#fbd3e0', floor: '#eec7a6', sign: '#f3849f', logo: c => { c.translate(-30, -371); c.scale(.58, .58); TH.outfit(c, 'dress', '#ffd97a'); c.translate(104, -54); TH.hat(c, 'bow'); },
    shelves: c => { for (const x of [42, 736]) box(c, x - 5, -366, 10, 288, 5, '#d9c9ee', 2); line(c, [36, -349, 742, -349], ink('#d9c9ee'), 11); line(c, [36, -349, 742, -349], '#efe6fb', 6.5); for (const y of [-178, -112]) box(c, 32, y, 714, 12, 6, '#ecc295', 2); } }, clothes, 'keeper');
  const food = ['apple', 'berry', 'carrot', 'banana', 'grapes', 'melon', 'corn', 'egg', 'cupcake', 'donut', 'cookie', 'cake', 'icecream', 'popsicle', 'pretzel', 'honey', 'pizza', 'soup', 'noodles', 'bread', 'cheese', 'pancakes', 'milk', 'juice'];
  TH.PLACES.grocery = shop({ key: 'gro', wall: '#dff5e8', stripe: '#cdeeda', floor: '#bfe0c8', sign: '#7fc9a0', logo: c => { c.translate(-26, -384); c.scale(.74, .74); TH.defs.apple.draw(c, { r: {} }); c.translate(70, 0); TH.defs.carrot.draw(c, { r: {} }); },
    shelves: c => { box(c, 34, -370, 716, 290, 18, '#ecc295'); for (const y of [-276, -194, -112]) { rr(c, 46, y - 74, 692, 74, 8); c.fillStyle = '#fff3e2'; c.fill(); c.strokeStyle = ink('#ecc295'); c.lineWidth = 1.8; c.stroke(); box(c, 42, y, 700, 10, 4, lite('#ecc295', .3), 1.8); } } }, [0, 1, 2].flatMap(r => row(food.slice(r * 8, r * 8 + 8), 0, 92, 86, [-276, -194, -112][r])), 'mole');
})();
