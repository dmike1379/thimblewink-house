/* The box tray: one tab per holiday plus furniture. Drag a thing up out of the tray, or tap it.
   Put away packs every piece of one holiday into S.hol[h] (with its id, its parent and its place), take out puts it back the same way.
   A packed box: { items: [saved items + wx,wy], hat, outfit, outC (what she was wearing), snow }. Her own things are never packed. */
'use strict';
(() => {
  const U = TH.ui, D = TH.defs, H = TH.HOL, items = TH.items, mk = U.mk, $ = s => document.querySelector(s);
  const st = () => TH.S.me.style, pieces = h => [...items.values()].filter(i => i.hol === h && i.s === 'home' && i.k !== 'mouth');
  const wears = h => TH.HOLOF.hat[st().hat] === h || TH.HOLOF.cloth[st().outfit] === h;
  const isOut = h => pieces(h).length || wears(h) || (h === 'xmas' && TH.S.snowy), packed = h => { const b = TH.S.hol && TH.S.hol[h]; return b && (b.items.length || b.hat || b.outfit || b.snow); };
  // remember the everyday clothes before she puts on something from a box
  TH.noteWear = (kind, v) => { const s = st(), w = TH.S.was = TH.S.was || {}; if (kind === 'hat' && TH.HOLOF.hat[v] && !TH.HOLOF.hat[s.hat]) w.hat = s.hat; if (kind === 'cloth' && TH.HOLOF.cloth[v] && !TH.HOLOF.cloth[s.outfit]) { w.outfit = s.outfit; w.outC = s.outC; } };
  // clothes from a packed box are not in the closet
  TH.inBox = (kind, v) => { const h = TH.HOLOF[kind] && TH.HOLOF[kind][v]; return !!(h && TH.S.hol && TH.S.hol[h] && !isOut(h)); };

  TH.putAway = h => {
    TH.dropAll(); const l = pieces(h), B = TH.S.hol = TH.S.hol || {}, b = B[h] = B[h] || { items: [] }, set = new Set(l.map(i => i.i)), free = [];
    for (const it of l) { const p = TH.worldPos(it), q = TH.slim(it); q.wx = Math.round(p.x); q.wy = Math.round(p.y); b.items.push(q); }
    for (const it of l) for (const k of TH.kids(it)) if (!set.has(k.i)) { if (k.k === 'mouth') items.delete(k.i); else free.push([k, TH.worldPos(k)]); }
    for (const it of l) items.delete(it.i);
    for (const [k, p] of free) { TH.detach(k, p); TH.settle(k, 1); }
    const s = st(), w = TH.S.was || {}; if (TH.HOLOF.hat[s.hat] === h) { b.hat = s.hat; s.hat = w.hat || 'none'; } if (TH.HOLOF.cloth[s.outfit] === h) { b.outfit = s.outfit; b.outC = s.outC; s.outfit = w.outfit || 'dress'; s.outC = w.outC || TH.CLOTHC[0]; }
    if (h === 'xmas' && TH.S.snowy) { b.snow = 1; TH.S.snowy = 0; }
    if (b.items.length > 300) b.items.length = 300; TH.audio.play('whoosh'); TH.save(); return l.length;
  };
  TH.takeOut = h => {
    const b = TH.S.hol && TH.S.hol[h]; if (!b) return 0; delete TH.S.hol[h]; const list = [];
    for (const q of b.items) { if (items.has(q.i)) continue; const o = Object.assign({}, q); delete o.wx; delete o.wy; const it = TH.add(q.t, o); it.i = q.i; list.push([it, q]); }
    for (const [it, q] of list) {
      if (!it.p) continue; const P = items.get(it.p), one = ['hl', 'hr', 'hat', 'wear'].includes(it.k);
      const ok = P && P.s === 'home' && (it.k[0] === 's' ? (TH.def(P).surf || [])[+it.k.slice(1)] : it.k === 'pin' ? TH.def(P).pins : TH.isChar(P) && !(one && [...items.values()].some(o => o !== it && o.p === P.i && o.k === it.k)));
      if (!ok) { const y = -TH.clamp(Math.floor(-(q.wy - 10) / 360), 0, 5) * 360 - 10; TH.detach(it, { x: q.wx + (it.k === 'hat' || it.k === 'wear' ? 80 : 0), y }); it.x = TH.clamp(it.x, 90, 1050); it.r.dy = Math.min(0, q.wy - y); } // its place is gone or taken: down to the floor, never onto somebody
    }
    for (const [it] of list) { it.r.sv = 2.5; if (!it.p) it.r.hop = .5; }
    const s = st(); if (b.hat) { TH.noteWear('hat', b.hat); s.hat = b.hat; } if (b.outfit) { TH.noteWear('cloth', b.outfit); s.outfit = b.outfit; s.outC = b.outC || TH.OUTC[b.outfit]; } if (b.snow) TH.S.snowy = 1;
    TH.audio.play('yay'); TH.save(); return list.length;
  };
  TH.cleanHol = (q, S) => {
    S.snowy = q.snowy ? 1 : 0; if (q.was && typeof q.was === 'object') { const c = TH.cleanStyle(Object.assign({}, S.me.style, q.was)); S.was = { hat: c.hat, outfit: c.outfit, outC: c.outC }; }
    const ids = new Set(S.items.map(i => i.i)); for (const i of S.items) { if (i.hol && !Object.prototype.hasOwnProperty.call(H, i.hol)) delete i.hol; for (const x of i.cont || []) if (x.hol && !H[x.hol]) delete x.hol; }
    for (const h in H) {
      const b = q.hol && Object.prototype.hasOwnProperty.call(q.hol, h) && q.hol[h]; if (!b || !Array.isArray(b.items)) continue; const o = { items: [] };
      for (const i of b.items.slice(0, 300)) { if (!i || !Number.isInteger(i.i) || ids.has(i.i) || i.t === 'char' || !Object.prototype.hasOwnProperty.call(D, i.t) || !TH.goodItem(i.t, i.v) || ![i.x, i.y, i.wx, i.wy].every(Number.isFinite)) continue; ids.add(i.i); const k = Object.assign({}, i, { s: 'home', hol: h }); if (k.p && !/^(s\d|hl|hr|hat|wear|pin)$/.test(k.k)) { delete k.p; delete k.k; k.x = k.wx; k.y = k.wy; } o.items.push(k); S.next = Math.max(S.next, k.i + 1); }
      if (TH.HOLOF.hat[b.hat] === h) o.hat = b.hat; if (TH.HOLOF.cloth[b.outfit] === h) { o.outfit = b.outfit; o.outC = TH.CLOTHC.includes(b.outC) ? b.outC : TH.OUTC[b.outfit]; } if (b.snow) o.snow = 1; (S.hol = S.hol || {})[h] = o;
    }
  };

  /* ---------- ornaments find the tree ---------- */
  TH.onTree = (it, ctr, others) => {
    const d = TH.def(it); if (!d.orn) return; const T = others.find(o => TH.def(o).tree && Math.abs(ctr.x - o.x) < 100 && ctr.y > o.y - 330 && ctr.y < o.y - 30 && Math.abs(ctr.x - o.x) < 26 + (ctr.y - (o.y - 300)) * .36); if (!T) return;
    if (d.top && ctr.y < T.y - 215) { for (const k of TH.kids(T)) if (k.k === 'pin' && k.top) delete k.top; TH.attach(it, T, 'pin', 0, -250); } else TH.attach(it, T, 'pin', it.x - T.x, it.y - T.y); T.r.sv = 1; TH.fx('sparkles', it, 6); return true;
  };

  /* ---------- the tray ---------- */
  const tray = mk('div', 'tray'); tray.hidden = true; document.body.append(tray); let cur = 'xmas';
  U.trayH = () => tray.hidden ? 0 : tray.offsetHeight; U.overTray = y => !tray.hidden && y > innerHeight - tray.offsetHeight;
  const make = (t, v, h) => { const o = { own: 1 }; if (v !== undefined) o.v = v; if (h) o.hol = h; if (t === 'lights' || t === 'lamp' || t === 'tub' || t === 'eave' || t === 'xtree') o.on = 1; return o; };
  const full = () => items.size > 420 && (U.say('The house is full! Use the bin.'), true);
  // tap: it arrives on the floor she is looking at; ornaments go straight to the tree
  const tap = (t, v, h) => {
    if (full()) return; if (t === 'eave') { const e = TH.find(i => i.t === 'eave'); if (e) { e.on = 1; TH.view.goFloor(5); return; } }
    const f = TH.view.floor(), it = TH.add(t, make(t, v, h)), d = TH.def(it), T = d.orn && TH.find(i => TH.def(i).tree && i.s === 'home' && Math.round((-i.y - 50) / 360) === f);
    if (T) { if (d.top) TH.attach(it, T, 'pin', 0, -250); else { let best, far = -1; for (let n = 0; n < 24; n++) { const y = -60 - Math.random() * 165, x = (Math.random() - .5) * (190 + y * .72) * .8, q = Math.min(...TH.kids(T).map(k => Math.hypot(k.x - x, k.y - y)), 200); if (q > far) { far = q; best = [x, y]; } } TH.attach(it, T, 'pin', best[0], best[1] + TH.size(it)[1] / 2); } it.r.dy = -90; }
    else { it.x = U.clearSpot(it, f, d.cat); it.y = -f * 360 - (d.cat === 'wall' ? 215 + (it.i % 3) * 14 : d.cat === 'rug' ? 8 : d.cat === 'furn' ? 34 : 10); if (d.cat === 'wall' || d.cat === 'rug') TH.settle(it, 1); else it.r.dy = -160; }
    if (t === 'eave') TH.view.goFloor(5); it.r.sv = 3; TH.fx('sparkles', it, 12); TH.audio.play('yay'); TH.save(); U.trayDrawn();
  };
  const tile = (t, v, h) => {
    const d = D[t], [w, ht] = d.size ? d.size({ v }) : [d.w, d.h], s = w > 200 && ht < 70 ? .5 : Math.min(54 / (w + 6), 52 / (ht + 6)), b = mk('button', 'tt', U.pic(58, 58, s, U.thing(t, { v, on: d.hol && ['gift', 'eegg', 'chocbox', 'loveletter', 'redpocket', 'ginger'].includes(t) ? 0 : t === 'menorah' ? 9 : 1, r: {} }), -Math.max(0, (52 - ht * s) / 2)), { type: 'button', 'aria-label': v === undefined ? t : typeof v === 'number' ? t + ' ' + (v + 1) : v, on: () => tap(t, v, h) });
    let at = null; b.addEventListener('pointerdown', e => { at = { id: e.pointerId, x: e.clientX, y: e.clientY }; }); b.addEventListener('pointercancel', () => { at = null; });
    b.addEventListener('pointermove', e => { if (!at || at.id !== e.pointerId || at.y - e.clientY < 14) return; at = null; if (full()) return; const it = TH.add(t, make(t, v, h)); TH.view.carry(e, it); });
    return b;
  };
  const wide = (icon, txt, on, cls) => mk('button', 'tw ' + cls, [U.icon(icon, 40, 34, 1.15), mk('span', '', [], { text: txt })], { type: 'button', on });
  const draw = () => {
    const old = tray.querySelector('.tl'), keep = old && old.dataset.h === cur ? old.scrollLeft : 0, go = h => { cur = h; TH.audio.play('tap'); U.say(h === 'furn' ? 'Furniture' : H[h].label); draw(); };
    const tabs = mk('div', 'tt-tabs', [...Object.keys(H).map(h => mk('button', 'tab' + (h === cur ? ' cur' : '') + (isOut(h) ? ' out' : ''), U.pic(44, 40, H[h].pic[0], H[h].pic[1], -2), { type: 'button', 'aria-label': H[h].label, on: () => go(h) })), mk('button', 'tab' + (cur === 'furn' ? ' cur' : ''), U.pic(44, 40, .17, U.thing('sofa', { r: {} }), -6), { type: 'button', 'aria-label': 'Furniture', on: () => go('furn') }), U.btn('x', 'Close', () => U.boxes(), 'sm red')]);
    const h = cur, row = mk('div', 'tl', h === 'furn' ? TH.FURN.map(t => tile(t)) : [
      packed(h) ? wide('box', 'Take out', () => { const n = TH.takeOut(h); TH.fx('sparkles', { x: 570, y: TH.view.cy }, 20); U.say(n ? 'All back in place!' : H[h].label); draw(); }, 'green') : null,
      isOut(h) || !packed(h) ? wide('box', 'Put away', () => { if (!isOut(h)) { U.say('Nothing is out yet'); return; } TH.putAway(h); TH.fx('sparkles', { x: 570, y: TH.view.cy }, 20); U.say('Packed! Nothing is lost.'); draw(); }, 'lil' + (isOut(h) ? '' : ' dim')) : null,
      h === 'xmas' ? mk('button', 'tt' + (TH.S.snowy ? ' cur' : ''), U.pic(58, 58, 1, c => { TH.box(c, -24, -50, 48, 46, 8, '#a9d8f5'); c.fillStyle = '#fff'; for (const [x, y] of [[-14, -40], [2, -34], [14, -42], [-8, -24], [10, -22]]) { TH.el(c, x, y, 3.4); c.fill(); } TH.el(c, 0, -8, 22, 6); c.fill(); TH.line(c, [0, -50, 0, -5], '#fff', 4); }), { type: 'button', 'aria-label': 'Snow outside', on: () => { TH.S.snowy = TH.S.snowy ? 0 : 1; TH.audio.play('snow'); U.say(TH.S.snowy ? 'It is snowing!' : 'No more snow'); TH.save(); draw(); } }) : null,
      ...H[h].list.map(([t, v]) => tile(t, v, h))].filter(Boolean));
    row.dataset.h = h; row.addEventListener('wheel', e => { row.scrollLeft += e.deltaY + e.deltaX; }, { passive: true }); tray.replaceChildren(tabs, row); row.scrollLeft = keep;
  };
  U.boxes = tab => {
    if (!tray.hidden && !tab) { tray.hidden = true; document.body.classList.remove('traying'); TH.audio.play('drop'); TH.view.center(); TH.save(); return; }
    if (TH.scene !== 'home') return; if (tab) cur = tab; const f = TH.view.floor(); tray.hidden = false; document.body.classList.add('traying'); draw(); TH.view.goFloor(f);
  };
  U.trayDrawn = () => { if (!tray.hidden) draw(); };

  /* ---------- snow outside: in the windows, on the lawn and along the roof ---------- */
  const WIN = [[590, -300, 124, 118, 0], [345, -312, 130, 98, 1], [470, -304, 120, 122, 2], [300, -318, 110, 96, 4]], FL = Array.from({ length: 60 }, (_, i) => [i * .7132 % 1, i * .6180339 % 1, 2 + i % 3]);
  TH.houseExtra = (c, v, t) => {
    if (!TH.S.snowy) return; c.save(); c.fillStyle = '#fff';
    for (const [x, y0, w, h, f] of WIN) { const y = y0 - f * 360; if (y > v.y1 || y + h < v.y0) continue; c.save(); c.beginPath(); c.rect(x - w * .36, y + 4, w * .72, h - 8); c.clip(); c.beginPath(); for (let i = 0; i < 20; i++) { const a = FL[i], px = x - w * .4 + (a[0] * w * .8 + Math.sin(t + i) * 4), py = y + (a[1] * h + t * 22) % h; c.moveTo(px + a[2], py); c.arc(px, py, a[2] * .8, 0, 6.3); } c.fill(); for (let i = 0; i < 5; i++) { TH.el(c, x - w * .34 + i * w * .17, y + h - 5, w * .13, 8); c.fill(); } c.restore(); }
    if (v.y1 > 10) { c.beginPath(); c.moveTo(v.x0, 140); c.lineTo(v.x0, 24); for (let x = Math.floor(v.x0 / 60) * 60; x < v.x1 + 60; x += 60) c.quadraticCurveTo(x + 30, 12 + (x * 7 % 11), x + 60, 24); c.lineTo(v.x1 + 60, 140); c.closePath(); c.fill(); c.fillStyle = 'rgba(160,190,225,.25)'; for (let x = Math.floor(v.x0 / 90) * 90; x < v.x1; x += 90) { TH.el(c, x + 30, 44, 24, 4); c.fill(); } c.fillStyle = '#fff'; }
    if (v.y0 < -1770 && v.y1 > -1820) { c.beginPath(); c.moveTo(52, -1806); c.lineTo(1088, -1806); for (let x = 1088, i = 0; x > 60; x -= 37, i++) c.quadraticCurveTo(x - 18, -1772 - (i % 3) * 7, x - 37, -1795); c.closePath(); c.fill(); c.strokeStyle = '#c3d6ea'; c.lineWidth = 2; c.stroke(); }
    c.beginPath(); const w = v.x1 - v.x0, h = v.y1 - v.y0; for (const [a, b, r] of FL) { const x = v.x0 + (a * w + Math.sin(t * .6 + b * 9) * 16), y = v.y0 + (((b * h + t * (18 + r * 9) - v.y0) % h) + h) % h; if (x > 66 && x < 1074 && y > -1800) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.3); } c.fill(); c.restore();
  };
})();
