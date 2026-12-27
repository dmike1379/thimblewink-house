/* The world: items, what is attached to what, settling, animation, drawing, particles, saving.
   Saved item fields: i id, t type ('char' or a TH.defs key), ck/cid character kind/id, v/c variant/colour, on state,
   s scene ('home' or a TH.PLACES key), x,y, p parent id, q pose, cooked, cont (bag contents), own (furniture she added),
   hol = which holiday box it came from.
   k slot: 's0'.. surface, 'hl','hr' hands, 'hat', 'wear' clothes on a friend, 'feet' skates or skis, 'pin' stuck on a snowman, 'mouth'.
   Run-time only marks: stock (on a shelf), good (hers to take home), prop (belongs to the place, never saved).
   it.r is run-time only. A drop resolves at once; only a visual offset (r.dx,r.dy) falls, so a save is always consistent. */
'use strict';
(() => {
  const { clamp, el, star, heart, line, dots } = TH;
  const SAVE = ['i', 't', 'ck', 'cid', 'v', 'c', 'on', 's', 'x', 'y', 'p', 'k', 'q', 'cooked', 'cont', 'own', 'hol'];
  const items = TH.items = new Map();
  TH.S = null; TH.scene = 'home'; TH.t = 0; TH.PLACES = {}; TH.place = () => TH.PLACES[TH.scene];
  const def = TH.def = it => it.t === 'char' ? TH.kinds[it.ck] : TH.defs[it.t];
  const isChar = TH.isChar = it => it.t === 'char';
  const size = TH.size = it => { const d = def(it); return d.size ? d.size(it) : [d.w, d.h]; };
  const live = it => ({ fx: 1, dx: 0, dy: 0, vy: 0, rot: 0, rv: 0, sq: 0, sv: 0, flop: 0, fv: 0, up: 0, hop: 0, happyT: 0, munchT: 0, flash: 0, hold: [0, 0], pose: 'stand', ph: (it.i * 1.618) % 7 });
  TH.kids = it => { const a = []; for (const k of items.values()) if (k.p === it.i) a.push(k); return a; };
  TH.add = (t, o = {}) => { const it = Object.assign({ i: TH.S.next++, t, s: 'home', x: 570, y: -20 }, o); it.r = live(it); items.set(it.i, it); return it; };
  TH.remove = it => { for (const k of TH.kids(it)) { const p = TH.worldPos(k); detach(k, p); settle(k); } items.delete(it.i); };
  TH.find = f => { for (const it of items.values()) if (f(it)) return it; };
  TH.girlIt = () => TH.find(it => it.ck === 'girl');

  /* ---------- save ---------- */
  let timer = 0;
  const slim = TH.slim = it => { const q = {}; for (const f of SAVE) if (it[f] !== undefined && it[f] !== null) q[f] = typeof it[f] === 'number' ? Math.round(it[f] * 10) / 10 : it[f]; return q; };
  const root = TH.root = it => { while (it.p && items.has(it.p)) it = items.get(it.p); return it; };
  // Which character carries this thing (held, worn, on the head)? null = nobody, or it lies on something that stays behind.
  TH.carrier = it => { for (let a = it; a.p && items.has(a.p); ) { const P = items.get(a.p); if (isChar(P)) return a.k === 'feet' && it.prop ? null : P; if (P.prop || P.stock) return null; a = P; } return null; };
  // Saved while out? Everybody is written down as back home, and the things she picked wait in a shopping bag.
  TH.pack = () => {
    const o = Object.assign({}, TH.S), goods = [...(TH.S.bag || [])]; o.items = []; o.bag = [];
    for (const it of items.values()) {
      if (it.stock || it.k === 'mouth') continue; const q = slim(it);
      if (it.s !== 'home') {
        if (it.prop) continue; q.s = 'home'; const P = it.p && items.get(it.p);
        if (isChar(it)) { if (!P || !isChar(P)) { delete q.p; delete q.k; delete q.q; q.x = 250 + (it.i * 53) % 240; q.y = -14; } }
        else if (!TH.carrier(it)) { goods.push({ t: it.t, v: it.v, c: it.c, hol: it.hol }); continue; }
      }
      o.items.push(q);
    }
    if (TH.place() && TH.place().keep) TH.place().keep(o);
    if (goods.length) o.items.push({ i: o.next++, t: 'bag', s: 'home', x: 270, y: -12, cont: goods });
    return o;
  };
  TH.saveNow = () => { clearTimeout(timer); timer = 0; return TH.S && TH.loaded && !TH.frozen ? TH.store.set('state', TH.pack()) : Promise.resolve(); };
  TH.save = () => { if (!timer) timer = setTimeout(TH.saveNow, 500); };
  TH.load = S => { TH.S = S; items.clear(); for (const q of S.items) { const it = Object.assign({}, q); if (!def(it) || (it.ck === 'crit' && !S.crit[it.cid]) || (it.ck === 'photo' && !S.photo[it.cid])) continue; it.r = live(it); items.set(it.i, it); } for (const it of items.values()) if (it.p && !items.has(it.p)) { delete it.p; delete it.k; delete it.q; it.y = clamp(it.y, -1900, -10); settle(it, 1); } S.items = []; };

  /* ---------- where things are ---------- */
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const inv = (m, x, y) => { const d = m[0] * m[3] - m[1] * m[2], a = x - m[4], b = y - m[5]; return [(m[3] * a - m[2] * b) / d, (-m[1] * a + m[0] * b) / d]; };
  TH.inv = inv;
  const surfOf = (P, k) => def(P).surf[+k.slice(1)];
  const k0 = it => it.k && it.k[0] === 's';
  const special = it => it.ck === 'choc';   // Chocolate loves bubble baths and bouncy houses
  const bounceAt = (it, sf) => { const amp = sf.bounce * (special(it) ? 1.4 : it.ck === 'crit' ? .85 : 1), T = .62 + amp / 210, u = (TH.t / T + it.r.ph) % 1; return { y: 4 * u * (1 - u) * amp, u, n: Math.floor(TH.t / T + it.r.ph) }; };
  const local = it => {
    const r = it.r; let x = it.x, y = it.y, sc = 1, rot = r.rot, lie = 0; const [w, h] = size(it);
    if (it.p) {
      const P = items.get(it.p), k = it.k;
      if (k[0] === 's') {
        const sf = surfOf(P, k); y = sf.y + (it.y || 0);
        if (sf.rim) y = isChar(it) ? Math.min(sf.y, sf.rim - 45 + h) : sf.rim + 10;
        if (it.q === 'lie') { lie = 1; y = sf.y - Math.min(26, w * .28) + (it.y || 0); }
        if (sf.bounce && !r.drag && (isChar(it) || def(it).bouncy)) y -= bounceAt(it, sf).y;
      } else if (k === 'pin' || k === 'feet' || k === 'wear') { if (k !== 'pin') x = y = 0; }
      else if (k === 'hat') { const a = def(P).head(P), bow = it.v === 'bow'; sc = a.s; x = a.x + (bow ? 15 * sc : 0); y = a.y + 14 * sc; if (bow) rot += .28; }
      else if (k === 'mouth') { const a = def(P).mouth(P); const e = r.eat / 1.5; sc = e > .66 ? .9 : e > .33 ? .66 : .4; x = a.x; y = a.y + h * .55 * sc + 2; }
      else { const s = k === 'hl' ? -1 : 1, a = def(P).hand(P, s); x = a.x; y = a.y + h * (isChar(it) ? .42 : .34); }
    }
    x += r.dx; y += r.dy; if (r.hop > 0) y -= Math.sin((1 - r.hop / .5) * Math.PI) * 34; if (it.p && k0(it) && surfOf(items.get(it.p), it.k).swing) { const P = items.get(it.p), py = surfOf(P, it.k).swing, g = P.r.ang || 0; const X = x, Y = y - py; x = X * Math.cos(g) - Y * Math.sin(g); y = py + X * Math.sin(g) + Y * Math.cos(g); rot += g; }
    if (def(it).floaty && !r.drag) y += Math.sin(TH.t * 1.4 + r.ph) * 5 - 5;
    const sy = sc * (1 + r.sq), fx = Math.abs(r.fx) < .1 ? .1 : r.fx, sx = sc * (1 - r.sq * .55) * fx;
    if (lie) return [0, -sy, sx, 0, x + h, y];
    const c = Math.cos(rot), s = Math.sin(rot), pv = r.drag ? -h * .8 : 0;   // swing from the top while carried
    return [c * sx, s * sx, -s * sy, c * sy, x - (-s * pv) , y + pv - c * pv];
  };
  const world = TH.world = it => { const m = local(it); return it.p && items.has(it.p) ? mul(world(items.get(it.p)), m) : m; };
  TH.worldPos = it => { const p = ap(world(it), 0, 0); return { x: p[0], y: p[1] }; };
  TH.mid = it => { const p = ap(world(it), 0, -size(it)[1] / 2); return { x: p[0], y: p[1] }; };
  const inside = (it, anc) => { for (let p = it; p; p = items.get(p.p)) if (p === anc) return true; return false; };
  const hiddenIn = it => { for (let k = it; k.p; k = items.get(k.p)) { const P = items.get(k.p); if (!P) return false; if (k.k[0] === 's' && surfOf(P, k.k).inner === 'on' && !P.on) return true; } return false; };

  const detach = TH.detach = (it, pos) => { const m = pos ? null : world(it), rotated = m && Math.abs(m[1]) > .5; const p = pos || { x: m[4], y: m[5] }; if (rotated) { const c = ap(m, 0, -size(it)[1] * .5); p.x = c[0]; p.y = c[1] + size(it)[1] * .5; } delete it.p; delete it.k; delete it.q; it.x = p.x; it.y = p.y; };
  const attach = TH.attach = (it, P, k, x = 0, y = 0) => { it.p = P.i; it.k = k; it.x = x; it.y = y; it.s = P.s; };
  // keep the picture where it was, then let it fall/slide into its new place
  const glide = (it, before) => { const m = it.p ? world(items.get(it.p)) : [1, 0, 0, 1, 0, 0]; it.r.dx = it.r.dy = 0; const now = TH.worldPos(it), a = inv(m, before.x, before.y), b = inv(m, now.x, now.y); it.r.dx = a[0] - b[0]; it.r.dy = a[1] - b[1]; it.r.vy = 0; };

  /* ---------- settling: decide where a dropped thing belongs ---------- */
  const near = (a, b, d) => Math.hypot(a[0] - b.x, a[1] - b.y) < d;
  const settle = TH.settle = (it, quiet) => {
    const d = def(it), [w, h] = size(it), cat = d.cat || 'char', before = { x: it.x, y: it.y }, ctr = { x: it.x, y: it.y - h / 2 }, me = isChar(it);
    const others = [...items.values()].filter(o => o !== it && o.s === it.s && !o.r.drag && !o.stock && o.t !== 'keeper' && !inside(o, it) && !hiddenIn(o));
    it.r.run = it.r.glide = null; it.r.fx = 1; delete it.r.lean; const pl = TH.place();
    const done = fx => { glide(it, before); if (!quiet && fx) TH.audio.play(fx); TH.save(); return true; };
    // 1 clothes on the girl, hats on anyone
    if (cat === 'cloth' || cat === 'shoes' || cat === 'hat') for (const o of others) if (o.ck === 'girl') { const m = world(o), p = inv(m, ctr.x, ctr.y), st = TH.S.me.style; if (Math.abs(p[0]) < 44 && p[1] < (cat === 'hat' ? -84 : 10) && p[1] > -190) { TH.noteWear(cat, it.v); if (cat === 'hat') st.hat = it.v; else if (cat === 'shoes') st.shoes = it.v; else { st.outfit = it.v; st.outC = it.c || TH.OUTC[it.v] || st.outC; } TH.S.owned[it.v] = 1; o.r.happyT = 1.4; o.r.hop = .5; TH.fx('sparkles', o, 12); TH.audio.play('yay'); items.delete(it.i); TH.save(); return true; } }
    if (cat === 'hat') { let best, bd = 46; for (const o of others) if (isChar(o) && o.ck !== 'girl') { const a = def(o).head(o), p = ap(world(o), a.x, a.y), q = Math.hypot(p[0] - ctr.x, p[1] - ctr.y); if (q < bd) { bd = q; best = o; } } if (best) { const old = TH.kids(best).find(k => k.k === 'hat'); if (old) { detach(old); old.x += 40; settle(old, 1); } attach(it, best, 'hat'); best.r.happyT = 1.2; TH.fx('hearts', best, 4); return done('giggle'); } }
    // friends can wear clothes too
    if (cat === 'cloth') { let best, bd = 58; for (const o of others) if (isChar(o) && o.ck !== 'girl') { const m = TH.mid(o), q = Math.hypot(m.x - ctr.x, m.y - ctr.y); if (q < bd) { bd = q; best = o; } } if (best) { const old = TH.kids(best).find(k => k.k === 'wear'); if (old) { detach(old, TH.mid(best)); old.x += 50; settle(old, 1); } attach(it, best, 'wear'); it.r.dx = it.r.dy = 0; best.r.happyT = 1.6; best.r.hop = .5; TH.fx('sparkles', best, 12); TH.audio.play('yay'); TH.save(); return true; } }
    if (cat === 'gear') { let best, bd = 70; for (const o of others) if (isChar(o)) { const p = TH.worldPos(o), q = Math.hypot(p.x - ctr.x, p.y - 14 - ctr.y); if (q < bd) { bd = q; best = o; } } if (best) { for (const k of TH.kids(best)) if (k.k === 'feet') items.delete(k.i); attach(it, best, 'feet'); it.r.dx = it.r.dy = 0; best.r.happyT = 1.4; best.r.hop = .5; TH.fx('sparkles', best, 8); TH.audio.play('yay'); return true; } }
    if (pl && pl.grab && pl.grab(it, ctr)) return done('pop');
    if (!pl && d.orn && TH.onTree(it, ctr, others)) return done('sparkles');
    // 2 recycling
    if (!me && (cat !== 'furn' && cat !== 'wall' && cat !== 'rug' || it.own)) for (const o of others) if (def(o).recycle && Math.abs(ctr.x - o.x) < 38 && ctr.y > o.y - 110 && it.y < o.y + 30) { TH.fx('sparkles', o, 12); TH.audio.play('pop'); o.r.sv = 4; items.delete(it.i); TH.save(); return true; }
    // 3 food goes to a mouth
    if (cat === 'food') for (const o of others) if (isChar(o) && !o.r.munchT) { const a = def(o).mouth(o); if (near(ap(world(o), a.x, a.y), ctr, o.ck === 'crit' || o.ck === 'bunny' ? 34 : 30)) { attach(it, o, 'mouth'); it.r.eat = 1.5; o.r.munchT = 1.5; it.r.dx = it.r.dy = 0; TH.audio.play('munch'); TH.save(); return true; } }
    // 4 hands
    const handy = cat === 'small' && !d.big || cat === 'food' || cat === 'hat' || cat === 'cloth' || cat === 'shoes' || (me && it.ck !== 'girl');
    if (handy) { let best, bd = me ? 24 : 34, bs; for (const o of others) if (isChar(o) && (o.ck === 'girl' || !me)) for (const s of [-1, 1]) { const k = s < 0 ? 'hl' : 'hr'; if (TH.kids(o).some(q => q.k === k)) continue; const a = def(o).hand(o, s), p = ap(world(o), a.x, a.y), q = Math.hypot(p[0] - ctr.x, p[1] - ctr.y); if (q < bd) { bd = q; best = o; bs = k; } } if (best) { attach(it, best, bs); best.r.happyT = .8; return done('pick'); } }
    // 5 walls and rugs
    // 4b a hug: let one friend go right next to another
    if (me) { let best, bd = 64; for (const o of others) if (isChar(o) && !o.p && !o.r.run && !o.r.glide && Math.abs(o.y - it.y) < 46) { const q = Math.abs(o.x - it.x); if (q < bd && q > 8) { bd = q; best = o; } } if (best) { const s = it.x < best.x ? -1 : 1; it.x = best.x + s * (w + size(best)[0]) * .31; it.y = best.y + 1; for (const [a, l] of [[it, -s], [best, s]]) { a.r.hugT = 2.2; a.r.hugL = l * .2; a.r.happyT = 2.4; } TH.fx('hearts', { x: (it.x + best.x) / 2, y: it.y - 90 }, 7); return done('hug'); } }
    const home = it.s === 'home', lvl = home ? clamp(Math.floor(-(it.y - h * .45) / TH.FH), 0, 5) : 0, Y = -lvl * TH.FH, x0 = home ? TH.IN0 : pl.x0, x1 = home ? TH.IN1 : pl.x1, band = home ? (lvl === 5 ? 46 : 52) : 72;
    const clampX = () => { it.x = clamp(it.x, x0 + w / 2 * .92, x1 - w / 2 * .92); };
    if (d.eave) { it.x = 570; it.y = -TH.FH * 5 + d.eave; return done('tap'); } if (cat === 'wall') { clampX(); it.y = clamp(it.y, Y - (lvl === 5 ? 320 : 338) + h, Y - 66); return done('tap'); }
    if (cat === 'rug') { clampX(); it.y = clamp(it.y, Y - 20, Y - 4); return done('drop'); }
    // 6 surfaces: the first one under (or just above) its feet
    if (cat !== 'furn') {
      let best, bd = 1e9;
      for (const o of others) { const D = def(o); if (!D.surf || isChar(o)) continue; const m = world(o); D.surf.forEach((sf, n) => { if (sf.small && me) return; if (sf.inner === 'on' && !o.on) return; if (sf.goods && me) return; const p = inv(m, it.x, it.y), ext = me ? 22 : 8; if (p[0] < sf.x0 - ext || p[0] > sf.x1 + ext) return; const gap = sf.y - p[1]; if (gap < -(sf.tol || 24)) return; if (p[1] < -D.h - 330) return; const q = Math.abs(gap) + (gap < 0 ? 12 : 0); if (q < bd) { bd = q; best = { o, sf, n, px: p[0] }; } }); }
      if (best && (bd < 400)) {
        const { o, sf, n, px } = best, half = Math.min(w / 2, (sf.x1 - sf.x0) / 2) * .6; let x = clamp(px, sf.x0 + (sf.pose === 'sit' && sf.x1 - sf.x0 < 60 ? 0 : half), sf.x1 - (sf.pose === 'sit' && sf.x1 - sf.x0 < 60 ? 0 : half)), y = 0;
        const sleepers = TH.kids(o).filter(k => k.q === 'lie').length;
        if (me && sf.pose === 'lie' && sleepers < 2) { attach(it, o, 's' + n, sf.x0 + (sf.bare ? 2 : 8) + sleepers * 4, sleepers * 9); it.q = 'lie'; it.r.happyT = 0; return done('drop'); }
        if (sf.x1 - sf.x0 < 60 && sf.pose === 'sit') x = 0;
        attach(it, o, 's' + n, x, 0);
        if (me && sf.bounce) it.q = 'bounce'; else if (me && sf.pose) it.q = 'sit';
        if (sf.goods) { it.x = clamp(px + (Math.random() - .5) * 20, sf.x0, sf.x1); it.y = -Math.random() * 14; o.r.sv = 2; }
        if (sf.bath && me) { o.on = 1; it.r.happyT = 1.6; TH.fx('bubbles', o, special(it) ? 26 : 8); done('bubbles'); return true; }
        if (sf.bounce && (me || d.bouncy)) { it.r.happyT = 1; return done('boing'); }
        if (sf.cook && o.on) TH.audio.play('sizzle');
        return done('');
      }
    }
    // 7 the floor
    if (pl && pl.land && pl.land(it, w, h)) return done('');
    clampX(); if (it.y > Y - 6) it.y = Y - 6 - (it.i * 7 % 9); else if (it.y < Y - band) it.y = Y - (cat === 'furn' ? band - 8 : 10 + (it.i * 11) % 26);
    return done('');
  };

  /* ---------- particles ---------- */
  let parts = [];
  const PC = ['#f3849f', '#ffdf8e', '#b4e3cf', '#a9d8f5', '#c6b4f2'];
  TH.fx = (kind, at, n = 8) => {
    const p = at.r ? TH.mid(at) : at, w = at.r ? size(at)[0] * .4 : 14;
    if (kind === 'rainbows') parts.push({ k: 'arc', x: p.x, y: p.y + 14, l: 2.2, L: 2.2, vx: 0, vy: 0 });
    const m = { sparkles: 'star', stars: 'star', rainbows: 'star', bubbles: 'bub', hearts: 'heart', snow: 'snow', music: 'note', steam: 'steam', crumbs: 'dot', balls: 'dot', zzz: 'zzz', puff: 'puff', petals: 'petal' }[kind] || 'star';
    for (let i = 0; i < n && parts.length < (TH.place() ? 130 : 220); i++) { const a = Math.random() * 6.28, L = 1 + Math.random() * .9, up = m === 'dot' ? 130 : m === 'snow' ? -10 : 46; parts.push({ k: m, x: p.x + (Math.random() - .5) * 2 * w, y: p.y + (Math.random() - .5) * 30 - (m === 'snow' ? 50 : 0), vx: Math.cos(a) * (m === 'dot' ? 70 : 34), vy: Math.sin(a) * 24 - up, g: m === 'dot' ? 420 : m === 'snow' ? 26 : -8, l: L, L, r: (m === 'bub' ? 5 : 5) + Math.random() * 6, c: PC[(Math.random() * 5) | 0], s: TH.scene }); }
  };
  const drawParts = (c, dt) => {
    parts = parts.filter(p => (p.l -= dt) > 0 && (!p.s || p.s === TH.scene));
    for (const p of parts) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; const a = Math.min(1, p.l / p.L * 2.4); c.globalAlpha = a;
      if (p.k === 'star') { star(c, p.x, p.y, p.r * (.6 + .4 * Math.sin(p.l * 9)), 4, .36, p.l); c.fillStyle = p.c === '#b4e3cf' ? '#fff' : p.c; c.fill(); }
      else if (p.k === 'heart') { heart(c, p.x + Math.sin(p.l * 5) * 4, p.y, p.r * .85); c.fillStyle = '#f3738a'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.stroke(); }
      else if (p.k === 'bub') { el(c, p.x + Math.sin(p.l * 4) * 5, p.y, p.r); c.fillStyle = 'rgba(220,243,255,.5)'; c.fill(); c.strokeStyle = '#8fc4e6'; c.lineWidth = 1.5; c.stroke(); dots(c, [[p.x + Math.sin(p.l * 4) * 5 - p.r * .35, p.y - p.r * .35]], p.r * .24, '#fff'); }
      else if (p.k === 'snow') { for (let i = 0; i < 3; i++) { const q = i * 1.047 + p.l; line(c, [p.x - Math.cos(q) * p.r * .8, p.y - Math.sin(q) * p.r * .8, p.x + Math.cos(q) * p.r * .8, p.y + Math.sin(q) * p.r * .8], '#8fc4ee', 2); } }
      else if (p.k === 'note') { c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.l * 4) * .25); el(c, -3, 4, 5, 3.8, -.3); c.fillStyle = p.c === '#ffdf8e' ? '#7c8fd8' : p.c; c.fill(); line(c, [1.4, 3, 1.4, -12, 9, -8], c.fillStyle, 2.4); c.restore(); }
      else if (p.k === 'steam') { el(c, p.x, p.y, p.r * 1.2 * (1.6 - p.l / p.L)); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); }
      else if (p.k === 'arc') { c.globalAlpha = Math.min(.85, p.l); const grow = Math.min(1, (p.L - p.l) * 2.2); ['#f3849f', '#ffb38a', '#ffdf8e', '#a5dfb9', '#8fcdf0', '#b8a2ee'].forEach((k, i) => { c.beginPath(); c.arc(p.x, p.y, 78 - i * 7, Math.PI, Math.PI * (1 + grow)); c.strokeStyle = k; c.lineWidth = 7.4; c.lineCap = 'butt'; c.stroke(); }); }
      else if (p.k === 'zzz') { c.save(); c.translate(p.x + Math.sin(p.l * 3) * 5, p.y); line(c, [-p.r, -p.r, p.r, -p.r, -p.r, p.r, p.r, p.r], '#8f7fd0', 3); c.restore(); }
      else if (p.k === 'puff') { el(c, p.x, p.y, p.r * .9 * (1.5 - p.l / p.L)); c.fillStyle = '#fff'; c.fill(); }
      else if (p.k === 'petal') { el(c, p.x, p.y, p.r * .7, p.r * .4, p.l * 3); c.fillStyle = '#ffc3d6'; c.fill(); }
      else { el(c, p.x, p.y, p.r * .6); c.fillStyle = p.c; c.fill(); }
    }
    c.globalAlpha = 1;
  };

  /* ---------- per-frame life ---------- */
  const spring = (v, vel, target, k, d, dt) => { vel += ((target - v) * k - vel * d) * dt; return [v + vel * dt, vel]; };
  let cookT = 0;
  TH.step = dt => {
    TH.t += dt; const t = TH.t; cookT += dt; const cookNow = cookT > .5; if (cookNow) cookT = 0;
    { const pl = TH.place(); if (pl && pl.step) pl.step(dt, t); }
    for (const it of [...items.values()]) {
      if (it.s !== TH.scene || !items.has(it.i)) continue; const r = it.r, d = def(it);
      if (r.dy < 0) { r.vy += 2600 * dt; r.dy += r.vy * dt; if (r.dy >= 0) { r.dy = 0; if (r.vy > 150) { r.sv = -Math.min(5, r.vy / 210); if (!d.floaty) TH.audio.play(isChar(it) ? 'squeak' : d.bouncy ? 'boing' : 'drop'); } r.vy = 0; } } else if (r.dy > 0) r.dy = r.dy < .4 ? 0 : r.dy * Math.exp(-14 * dt);
      r.dx = Math.abs(r.dx) < .4 ? 0 : r.dx * Math.exp(-12 * dt);
      [r.sq, r.sv] = spring(r.sq, r.sv, 0, 260, 15, dt); r.sq = clamp(r.sq, -.28, .28);
      r.hop = Math.max(0, r.hop - dt); r.flash = Math.max(0, r.flash - dt); r.happyT = Math.max(0, r.happyT - dt); if (r.munchT) { r.munchT = Math.max(0, r.munchT - dt); if (!r.munchT) { r.happyT = 1; TH.fx('hearts', it, 2); } }
      let rotT = 0, flopT = 0, upT = 0;
      if (r.drag) { rotT = clamp(-(r.vx || 0) * .0007, -.5, .5); flopT = clamp(-(r.vyy || 0) * .0011, -.7, .9) + .12 + Math.sin(t * 7) * .1; upT = .9; }
      if (r.eat !== undefined && it.k === 'mouth') { r.eat -= dt; if (Math.random() < dt * 9) TH.fx('crumbs', it, 1); if (r.eat <= 0) { items.delete(it.i); TH.save(); continue; } }
      if (d.swings) { const P0 = r.ang || 0; r.av = (r.av || 0) + (-9 * P0 - .22 * (r.av || 0)) * dt; r.ang = clamp(P0 + r.av * dt, -.75, .75); }
      if (isChar(it)) {
        const P = it.p && items.get(it.p), sf = P && it.k[0] === 's' ? surfOf(P, it.k) : null; r.pose = r.drag ? 'drag' : it.q === 'lie' ? 'lie' : it.q === 'bounce' ? 'bounce' : it.q === 'sit' ? 'sit' : 'stand';
        r.munch = r.munchT > 0; r.happy = r.happyT > 0; r.blink = (t + r.ph) % 3.7 < .13; r.foam = 0; r.hold = [0, 0]; r.w = null; for (const k of TH.kids(it)) { if (k.k === 'wear') r.w = k; if (k.k === 'hl') r.hold[0] = 1; if (k.k === 'hr') r.hold[1] = 1; }
        if (sf && sf.bounce && !r.drag) { const b = bounceAt(it, sf); upT = .4 + b.u * .6; flopT = (b.u - .35) * (special(it) ? 1.5 : .9); r.flop = flopT; if (b.n !== r.bn) { r.bn = b.n; r.sv = -2.4; if (special(it) && b.n % 2 === 0) { TH.fx('hearts', it, 3); } } if (special(it)) r.happy = true; }
        if (sf && sf.bath && !r.drag) { if (P.on && Math.random() < dt * (special(it) ? 5 : .8)) TH.fx('bubbles', it, 1); if (special(it) && P.on) { r.foam = 1; r.happy = true; rotT = Math.sin(t * 6.5) * .1; flopT = Math.sin(t * 6.5) * .3; upT = .35 + Math.sin(t * 6.5) * .3; } }
        if (r.pose === 'stand' && !r.drag && (it.ck === 'crit' || it.ck === 'bunny') && !it.p && Math.random() < dt * .12) r.hop = .5;
        if (it.ck === 'bunny') r.perk = (r.perk || 0) + ((r.hop > 0 || r.drag || r.dy < -4 || r.pose === 'bounce' ? 1 : 0) - (r.perk || 0)) * Math.min(1, dt * 13);
        if (r.happy && !r.drag && upT === 0 && r.happyT > 0) upT = .5;
        if (r.hugT > 0) { r.hugT -= dt; if (!r.drag) { rotT = r.hugL; upT = .75; } }
        if (P && sf && sf.swing) { upT = .55; if (Math.abs(P.r.av) > .9) { r.happy = true; flopT = -P.r.av * .25; } }
        const R = root(it); if (R.r.wind && !r.drag) { flopT = R.r.wind * (special(it) ? 1 : .6) + Math.sin(t * 16) * .16 * R.r.wind; upT = .9; r.happy = true; }
        if (r.lean !== undefined && !r.drag) rotT = r.lean;
        if (r.hold[0] || r.hold[1]) upT *= .3;
      } else if (cookNow && d.cat === 'food' && it.p) { const P = items.get(it.p); if (P && it.k[0] === 's' && surfOf(P, it.k).cook && P.on) { TH.fx('steam', it, 2); r.ck = (r.ck || 0) + 1; if (r.ck > 4 && !it.cooked) { it.cooked = 1; TH.fx('sparkles', it, 8); TH.audio.play('yay'); TH.save(); } } }
      [r.rot, r.rv] = spring(r.rot, r.rv, rotT, 120, 13, dt); [r.flop, r.fv] = spring(r.flop, r.fv, flopT, 150, 9, dt); r.flop = clamp(r.flop, -.9, 1.1); r.up += (upT - r.up) * Math.min(1, dt * 10);
    }
  };

  /* ---------- drawing ---------- */
  const PAD = 46;
  const art = (c, it, d, fn, front) => {
    const t = TH.t + it.r.ph; if (d.live && d.live(it)) { c.save(); fn(c, it, t); c.restore(); return; }
    const key = `${it.t}|${it.v || 0}|${it.c || 0}|${it.on || 0}|${it.cooked || 0}${front ? 'f' : ''}`;
    TH.sprite(c, key, -d.w / 2 - PAD, -d.h - PAD, d.w + PAD * 2, d.h + PAD * 1.6, g => { fn(g, it, t); if (it.cooked) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(190,105,30,.28)'; g.fillRect(-200, -300, 400, 600); } });
  };
  const order = TH.order = [];
  const drawTree = (c, it) => {
    const d = def(it), m = local(it); c.save(); c.transform(...m); order.push(it);
    if (isChar(it)) d.draw(c, it, TH.t + it.r.ph); else art(c, it, d, d.draw);
    const ks = TH.kids(it).filter(k => !k.r.drag && k.k !== 'wear'); if (ks.length || d.front) {
      const inner = k => { if (k.k[0] !== 's') return false; const sf = d.surf[+k.k.slice(1)]; return sf.inner && !(sf.pose === 'lie' && k.q !== 'lie'); };
      ks.sort((a, b) => (a.y || 0) - (b.y || 0) || a.i - b.i);
      for (const k of ks) if (inner(k)) { if (d.surf[+k.k.slice(1)].inner === 'on' && !it.on) continue; drawTree(c, k); }
      if (d.front) art(c, it, d, d.front, 1);
      for (const k of ks) if (!inner(k)) drawTree(c, k);
    }
    c.restore();
  };
  const layer = it => { const k = def(it).cat; return k === 'wall' ? 0 : k === 'rug' ? 1 : 2; };
  TH.draw = (c, v, dt) => {
    const pl = TH.place(), night = TH.S.night && !(pl && pl.ownLight); order.length = 0;
    if (!pl) { TH.drawSky(c, v, TH.t, night); TH.drawHouse(c, v, night); TH.houseExtra(c, v, TH.t); } else pl.draw(c, v, night, TH.t);
    const roots = [], drags = [];
    for (const it of items.values()) { if (it.s !== TH.scene || (it.p && items.has(it.p))) continue; if (it.r.drag) { drags.push(it); continue; } const h = size(it)[1]; if (it.y < v.y0 - 60 || it.y - h - 170 + Math.min(0, it.r.dy) > v.y1 || it.x < v.x0 - 260 || it.x > v.x1 + 260) continue; roots.push(it); }
    roots.sort((a, b) => (b.stock ? 1 : 0) - (a.stock ? 1 : 0) || layer(a) - layer(b) || a.y - b.y || a.i - b.i);
    for (const it of roots) { if (layer(it) === 2 && !it.stock && !def(it).noshade) { const w = size(it)[0]; el(c, it.x + it.r.dx, it.y - 1, w * .46, Math.min(9, 4 + w * .03)); c.fillStyle = 'rgba(107,63,94,.16)'; c.fill(); } drawTree(c, it); }
    if (night) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#a9a4dc'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); c.restore(); }
    c.save(); c.globalCompositeOperation = night ? 'screen' : 'soft-light';
    for (const it of order) { const d = def(it); if (!d.glow) continue; const g = d.glow(it); if (!g) continue; const p = ap(world(it), g.x, g.y), q = c.createRadialGradient(p[0], p[1], 4, p[0], p[1], g.r), col = g.col || '255,226,140', a = (g.a || .75) * (night ? .8 : .7); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(p[0] - g.r, p[1] - g.r, g.r * 2, g.r * 2); }
    c.restore(); if (pl && pl.over) pl.over(c, v, TH.t);
    for (const it of drags) { c.save(); c.shadowColor = 'rgba(107,63,94,.35)'; c.shadowBlur = 0; drawTree(c, it); c.restore(); }
    drawParts(c, dt);
    for (const it of order) if (it.r.tagT > 0 && isChar(it)) { it.r.tagT -= dt; tag(c, it); }
  };
  const tag = (c, it) => { const n = TH.charName(it); if (!n) return; const m = world(it), [w, h] = size(it), p = it.q === 'lie' ? ap(m, w * .6, -h / 2) : ap(m, 0, -h - 22); c.save(); c.globalAlpha = Math.min(1, it.r.tagT * 3); c.font = '700 19px ' + TH.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(n).width + 28; TH.rr(c, p[0] - tw / 2, p[1] - 17, tw, 32, 16); c.fillStyle = '#fffaf4'; c.fill(); c.strokeStyle = '#d98aa6'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = TH.INK; c.fillText(n, p[0], p[1] - .5); c.restore(); };

  TH.hit = (x, y, touch) => {
    for (let n = order.length - 1; n >= 0; n--) {
      const it = order[n]; if (!items.has(it.i) || it.r.drag || it.k === 'mouth' || it.k === 'feet' && isChar(items.get(it.p)) && !def(it).pick) continue; const d = def(it), p = inv(world(it), x, y); let [w, h] = size(it); const cat = d.cat || 'char';
      const grow = cat === 'furn' ? 0 : Math.max(0, ((touch ? 58 : 46) - Math.min(w, h)) / 2), slim = isChar(it) ? w * .1 : 0;
      if (p[0] > -w / 2 - grow + slim && p[0] < w / 2 + grow - slim && p[1] > -h - grow && p[1] < grow + (d.surf && d.surf.some(s => s.pose === 'sit') ? 0 : 2)) return it;
    }
  };

  /* ---------- tapping ---------- */
  TH.tap = it => {
    const d = def(it), r = it.r;
    if (it.stock) { r.hop = .5; TH.audio.play('tap'); return; }
    if (isChar(it)) {
      if (TH.place() && TH.place().tap && TH.place().tap(it)) return;
      const P = it.p && items.get(it.p); if (P && def(P).swings) return def(P).tap(P);
      if (it.q === 'lie') return TH.tuck(it);
      r.tagT = 1.8; r.hop = .5; r.happyT = 1.2; r.fv = 5;
      if (it.ck === 'crit') { const pw = TH.POWERS[TH.S.crit[it.cid].pow]; TH.fx(pw, it, 14); TH.audio.play(pw); }
      else { TH.audio.play(it.ck === 'bunny' ? 'squeak' : 'giggle'); TH.fx('hearts', it, special(it) ? 5 : 2); }
      return;
    }
    r.sv = d.cat === 'furn' ? 1.1 : 2.6; if (d.tap) d.tap(it); else { TH.audio.play('tap'); if (d.cat === 'food') r.hop = .5; }
    TH.save();
  };
  // a goodnight pat: the blanket wiggles, a soft tune, sleepy stars
  TH.tuck = it => { it.r.tagT = 1.6; it.r.sv = 1.6; if (it.p) items.get(it.p).r.sv = .9; TH.audio.play('lull'); TH.fx('zzz', it, 3); TH.fx('hearts', it, 3); };
  TH.restock = it => { if (TH.kids(it).some(k => +k.k.slice(1) < 3)) return; if (items.size > 260) return; for (let n = 0; n < 3; n++) for (const x of [-26, 10]) { const t = TH.pick(['apple', 'berry', 'carrot', 'milk', 'melon', 'cupcake', 'egg', 'pizza', 'soup', 'icecream']); attach(TH.add(t), it, 's' + n, x + Math.random() * 14, 0); } };
  TH.toast = it => { if (items.size > 260) return; const p = TH.mid(it), b = TH.add('bread', { x: p.x + 34, y: p.y - 60, s: it.s }); b.cooked = 1; settle(b, 1); b.r.dy = Math.min(b.r.dy, -40); TH.fx('steam', it, 5); };
  TH.unpack = it => { const l = it.cont || []; TH.audio.play('pop'); if (l.length) { const p = TH.mid(it); for (const q of l.splice(0, 4)) { const o = TH.add(q.t, { v: q.v, c: q.c, hol: q.hol, x: p.x + (Math.random() - .5) * 190, y: p.y - 20 }); settle(o, 1); o.r.dx = p.x - TH.worldPos(o).x; o.r.dy = Math.min(-70, o.r.dy); } TH.fx('sparkles', it, 10); } if (!l.length) { TH.fx('sparkles', it, 8); setTimeout(() => { if (items.has(it.i) && !it.r.drag) { TH.remove(it); TH.save(); } }, 350); } };
})();
