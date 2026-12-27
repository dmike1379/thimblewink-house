/* Buttons and panels: floors, closet, map, friends lists, settings with the grown-up hold button. Icons are drawn by the game itself. */
'use strict';
(() => {
  const $ = s => document.querySelector(s), U = TH.ui = { covered: false }, { line, el, heart, star, paint, ball, box } = TH;
  // Buttons act when the finger lifts. Browsers only send "click" for one clean tap, so a second finger resting on the screen would swallow it.
  // { native: 1 } keeps the plain click: opening a file picker needs it on Safari.
  let ghost = null;
  document.addEventListener('click', e => { if (ghost && e.detail && performance.now() - ghost.t < 600 && Math.hypot(e.clientX - ghost.x, e.clientY - ghost.y) < 25) { e.preventDefault(); e.stopPropagation(); } }, true);
  const press = (e, fn, native) => {
    const at = new Map(); e.addEventListener('click', ev => { TH.audio.unlock(); fn(ev); }); if (native) return;
    e.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') at.set(ev.pointerId, [ev.clientX, ev.clientY]); }); e.addEventListener('pointercancel', ev => at.delete(ev.pointerId));
    e.addEventListener('pointerup', ev => { const a = at.get(ev.pointerId); at.delete(ev.pointerId); if (!a || e.disabled || Math.hypot(ev.clientX - a[0], ev.clientY - a[1]) > 16) return; ghost = { t: performance.now(), x: ev.clientX, y: ev.clientY }; TH.audio.unlock(); fn(ev); });
  };
  const mk = U.mk = (tag, cls, kids = [], at = {}) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k in at) if (k === 'on') press(e, at.on, at.native); else if (k === 'native') continue; else if (k === 'text') e.textContent = at.text; else e.setAttribute(k, at[k]); for (const k of [].concat(kids)) if (k) e.append(k); return e; };
  // small drawing: fn(ctx) in a w x h box with the origin at the bottom middle
  U.pic = (w, h, sc, fn, oy = 0) => { const k = document.createElement('canvas'); k.width = w * 3; k.height = h * 3; k.className = 'pic'; k.redraw = f => { const c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.width, k.height); c.setTransform(3 * sc, 0, 0, 3 * sc, w * 1.5, (h - 4 + oy) * 3); (f || fn)(c); }; k.redraw(); k.style.width = w + 'px'; k.style.height = h + 'px'; return k; };
  const thing = U.thing = (t, o = {}) => c => { const it = Object.assign({ r: { flash: 0 }, v: 0 }, o); c.save(); TH.defs[t].draw(c, it, 1); c.restore(); if (TH.defs[t].front) { c.save(); TH.defs[t].front(c, it, 1); c.restore(); } };
  const R0 = () => ({ pose: 'stand', hold: [0, 0] });
  /* A house's own pictures (TH.house from its js/house.js; any left out use these plain star ones):
     roofIcon(c, R0) the roof floor button, homeTop(c, R0) on top of the house on the Map, logo(c, R0) the splash picture.
     c is already moved so 0,0 is the bottom middle (logo: the middle of the 420 x 210 picture, near the bottom). */
  const LOOK = {
    roofIcon: c => { star(c, 0, -46, 40); paint(c, '#ffdf8e', -86, -6, 4); TH.face(c, 0, -44, 1.3); },
    homeTop: c => { star(c, 6, -118, 13); paint(c, '#ffdf8e', -131, -105, 1.8); },
    logo: c => {
      for (const [x, y, r, k] of [[-150, -150, 15, '#ffdf8e'], [-96, -60, 9, '#f9b3c8'], [-60, -158, 11, '#c6b4f2'], [70, -170, 13, '#ffdf8e'], [112, -84, 10, '#a9d8f5'], [160, -140, 16, '#f9b3c8'], [-170, -40, 8, '#a9d8f5'], [176, -30, 9, '#c6b4f2']]) { star(c, x, y, r); paint(c, k, y - r, y + r, 2); }
      { const m = TH.canvas(64, 64), g = m.getContext('2d'); TH.el(g, 32, 32, 26); g.fillStyle = '#ffeeb0'; g.fill(); g.globalCompositeOperation = 'destination-out'; TH.el(g, 44, 24, 22); g.fill(); c.drawImage(m, -160, -142); }
      c.save(); c.scale(1.2, 1.2); TH.girl(c, { skin: TH.SKIN[1], hair: 'long', hairC: TH.HAIRC[1], outfit: 'dress', outC: TH.CLOTHC[5], hat: 'none', shoes: 'mary' }, Object.assign(R0(), { happy: 1, up: .6 }), 1); c.restore();
    }
  };
  const look = k => (TH.house && TH.house[k]) || LOOK[k];
  const ICON = {
    x: c => { for (const s of [-1, 1]) line(c, [-8 * s, -20, 8 * s, -4], '#fff', 5.5); },
    ok: c => { c.beginPath(); c.moveTo(-10, -12); c.lineTo(-3, -5); c.lineTo(11, -20); c.strokeStyle = '#fff'; c.lineWidth = 5.5; c.lineCap = c.lineJoin = 'round'; c.stroke(); },
    plus: c => { line(c, [-10, -12, 10, -12], '#fff', 6); line(c, [0, -22, 0, -2], '#fff', 6); }, minus: c => line(c, [-10, -12, 10, -12], '#fff', 6),
    undo: c => { c.beginPath(); c.moveTo(-5, -17); c.lineTo(3, -17); c.arc(3, -10.5, 6.5, -Math.PI / 2, Math.PI / 2); c.lineTo(-6, -4); c.strokeStyle = '#fff'; c.lineWidth = 4.2; c.lineCap = c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(-14, -17); c.lineTo(-5, -24); c.lineTo(-5, -10); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.stroke(); },
    redo: c => { c.scale(-1, 1); ICON.undo(c); },
    pencil: c => { c.translate(0, -12); c.rotate(.78); box(c, -4, -12, 8, 18, 2, '#ffdf8e', 1.6); c.beginPath(); c.moveTo(-4, 6); c.lineTo(0, 13); c.lineTo(4, 6); c.closePath(); paint(c, '#fff3e2', 6, 13, 1.6); box(c, -4, -15, 8, 5, 2, '#f3849f', 1.6); },
    trash: c => { box(c, -8, -17, 16, 17, 4, '#ffffff', 1.8); box(c, -11, -21, 22, 5, 2, '#ffffff', 1.8); for (const x of [-3, 3]) line(c, [x, -13, x, -4], '#c9a0bb', 2); },
    gear: c => { for (let i = 0; i < 8; i++) { c.save(); c.translate(0, -14); c.rotate(i * .785); box(c, -3.4, -14, 6.8, 8, 2, '#c6b4f2', 1.6); c.restore(); } ball(c, 0, -14, 9.6, 9.6, '#c6b4f2', 1.8); el(c, 0, -14, 4); c.fillStyle = '#fffaf4'; c.fill(); },
    sound: c => { c.beginPath(); c.moveTo(-13, -17); c.lineTo(-7, -17); c.lineTo(1, -24); c.lineTo(1, -2); c.lineTo(-7, -9); c.lineTo(-13, -9); c.closePath(); paint(c, '#ffdf8e', -24, -2, 2); if (TH.S && TH.S.mute) { line(c, [6, -17, 14, -9], '#f3738a', 3.4); line(c, [14, -17, 6, -9], '#f3738a', 3.4); } else for (const r of [6, 11]) { c.beginPath(); c.arc(2, -13, r, -.8, .8); c.strokeStyle = '#8a6a9a'; c.lineWidth = 2.8; c.stroke(); } },
    map: c => { for (let i = 0; i < 3; i++) { c.beginPath(); const x = -17 + i * 11.5, d = i % 2 ? 4 : 0; c.moveTo(x, -26 + d); c.lineTo(x + 11.5, -22 - d); c.lineTo(x + 11.5, -1 - d); c.lineTo(x, -5 + d); c.closePath(); paint(c, ['#b4e3cf', '#ffdf8e', '#a9d8f5'][i], -26, 0, 1.8); } heart(c, 5, -17, 5); c.fillStyle = '#f3738a'; c.fill(); },
    cam: c => { box(c, -17, -22, 34, 22, 6, '#f9b3c8', 2); box(c, -6, -27, 12, 7, 3, '#f9b3c8', 2); ball(c, 0, -11, 7.6, 7.6, '#a9d8f5', 2); el(c, -2, -13, 2); c.fillStyle = '#fff'; c.fill(); el(c, 12, -17, 2); c.fill(); },
    dice: c => { c.translate(0, -13); c.rotate(.2); box(c, -12, -12, 24, 24, 6, '#ffffff', 2); TH.dots(c, [[-5, -5], [5, 5], [0, 0], [5, -5], [-5, 5]], 2.3, '#f3738a'); },
    home: c => { c.beginPath(); c.moveTo(-17, -13); c.lineTo(0, -28); c.lineTo(17, -13); c.closePath(); paint(c, '#f3849f', -28, -12, 2); box(c, -12, -14, 24, 14, 3, '#fff3e2', 2); box(c, -4, -10, 8, 10, 3, '#ffdf8e', 1.6); },
    hand: c => { c.translate(0, -2); for (const [x, h] of [[-8, 13], [-2.7, 17], [2.6, 16], [8, 12]]) box(c, x - 2.8, -h - 7, 5.6, h, 2.8, '#ffe3d1', 1.6); box(c, -11, -14, 22, 14, 6, '#ffe3d1', 1.8); },
    hanger: c => { line(c, [0, -20, 5, -25, 0, -28, -4, -25], '#fff', 3); line(c, [0, -19, -15, -7, 15, -7, 0, -19], '#fff', 3.6); },
    box: c => { box(c, -16, -17, 32, 17, 4, '#ecc295', 2); box(c, -18, -22, 36, 8, 3, '#f3849f', 2); line(c, [0, -22, 0, 0], '#ffdf8e', 4); star(c, 0, -27, 7); paint(c, '#ffdf8e', -34, -20, 1.6); },
    file: c => { box(c, -11, -27, 22, 27, 4, '#ffffff', 2); heart(c, 0, -14, 6); c.fillStyle = '#f3738a'; c.fill(); },
    town: c => { for (const [x, s, w] of [[-9, .8, '#ffe9d0'], [8, 1, '#fff3e2']]) { c.save(); c.translate(x, 0); c.scale(s, s); c.beginPath(); c.moveTo(-11, -16); c.lineTo(0, -28); c.lineTo(11, -16); c.closePath(); paint(c, x < 0 ? '#a9d8f5' : '#f3849f', -28, -15, 2); box(c, -8, -17, 16, 17, 3, w, 2); box(c, -3, -9, 6, 9, 2, '#ffdf8e', 1.6); c.restore(); } }
  };
  const PIC = { closet: [.42, c => { TH.outfit(c, 'dress', '#f79ab8'); }, 6], stuffy: [.36, c => TH.choc(c, R0(), 1), 2], crit: [.6, c => TH.critter(c, { body: 0, ears: 4, eyes: 1, wings: 5, tail: 0, pat: 5, c1: 6, c2: 8 }, R0(), 1), 2] };
  U.icon = (n, w = 40, h = 40, sc = 1.2) => U.pic(w, h, sc, c => ICON[n](c), -2);
  const btn = U.btn = (n, label, on, cls = '') => mk('button', 'rb ' + cls, PIC[n] ? U.pic(46, 46, PIC[n][0], PIC[n][1], PIC[n][2] - 4) : U.icon(n), { 'aria-label': label, type: 'button', on });

  /* ---------- side buttons ---------- */
  // buttons on the left: the floors at home, the sights in a place
  let curF = -1; const FLO = [['sofa', .17], ['cupcake', .72], ['bed', .15], ['castle', .115], ['tub', .145]], fl = [], homeFl = [];
  const floors = $('#floors'), tools = $('#tools');
  U.floorAt = (x, y) => fl.findIndex(b => { const r = b.getBoundingClientRect(); return x >= r.left - 6 && x <= r.right + 6 && y >= r.top && y <= r.bottom; });
  const LBL = ['Living room', 'Kitchen', 'Bedroom', 'Bouncy houses', 'Bathroom', 'Roof'];
  U.ready = () => {
    for (let i = 0; i < 6; i++) homeFl[i] = mk('button', 'fb', U.pic(44, 38, i < 5 ? FLO[i][1] : .4, i < 5 ? thing(FLO[i][0], { on: i === 4 }) : c => look('roofIcon')(c, R0), 1), { 'aria-label': LBL[i], type: 'button', on: () => { TH.audio.play('tap'); TH.view.goFloor(i); } });
    U.homeBtn = btn('home', 'Go home', () => TH.shop.home(), 'big shop');
    tools.replaceChildren(U.homeBtn, btn('closet', 'Closet', () => U.closet()), btn('stuffy', 'Stuffies', () => U.friends('photo'), 'house'), btn('crit', 'Creatures', () => U.friends('crit'), 'house'), btn('map', 'Map', () => U.map(), 'house'), btn('box', 'Boxes', () => U.boxes(), 'house'), btn('gear', 'Settings', () => U.settings()));
    U.sceneUi(); $('#splash').classList.add('ready');
  };
  U.sceneUi = () => {
    const pl = TH.place(), st = pl && pl.stops, cl = document.body.classList; cl.toggle('inshop', !!pl); cl.toggle('flying', !!(pl && pl.moving)); cl.toggle('stops', !!st); curF = -1;
    fl.splice(0, 9, ...(st ? st.map((s, i) => mk('button', 'fb', U.pic(44, 38, s.pic[0], s.pic[1], s.pic[2] || 1), { 'aria-label': s.label, type: 'button', on: () => { TH.audio.play('tap'); TH.view.goFloor(i); U.say(s.label); } })) : pl ? [] : homeFl));
    floors.replaceChildren(...(st ? fl : fl.slice().reverse()));
  };
  U.pulseHome = on => U.homeBtn.classList.toggle('pulse', on);
  U.blur = () => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); };
  let sayT = 0; U.say = s => { const e = $('#say'); e.textContent = s; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 2200); };
  U.tick = (t, dt) => { const f = TH.view.floor(); if (f !== curF && fl.length) { curF = f; fl.forEach((b, i) => b.classList.toggle('cur', i === f)); } if (U.live) U.live(t, dt); };

  /* ---------- panel shell ---------- */
  const P = $('#panel');
  U.open = (title, body, o = {}) => { TH.dropAll(); if (U.trayH && U.trayH()) U.boxes(); U.live = null; U.covered = !o.small; U.onclose = o.close; P.className = 'panel ' + (o.cls || '') + (o.small ? ' small' : ''); P.replaceChildren(mk('div', 'sheet', [mk('header', '', [o.back ? U.btn('undo', 'Back', o.back, 'sm') : null, mk('h2', '', [], { text: title }), ...(o.head || []), o.noClose ? null : btn('x', 'Close', () => U.close(), 'sm red')]), mk('div', 'body', body)])); P.hidden = false; };
  U.close = () => { if (P.hidden) return; U.blur(); const f = U.onclose; U.onclose = null; U.live = null; U.covered = false; P.hidden = true; P.replaceChildren(); TH.audio.play('drop'); if (f) f(); TH.save(); };
  P.addEventListener('pointerdown', e => { if (e.target === P && P.classList.contains('small')) U.close(); });
  const tabs = U.tabs = (list, draw) => { const bar = mk('div', 'tabs'), grid = mk('div', 'grid'); const go = i => { [...bar.children].forEach((b, n) => b.classList.toggle('cur', n === i)); grid.scrollTop = 0; grid.replaceChildren(...draw(list[i])); grid.className = 'grid ' + (list[i].cls || ''); }; list.forEach((l, i) => bar.append(mk('button', 'tab', l.pic(), { type: 'button', 'aria-label': l.label, on: () => { TH.audio.play('tap'); go(i); } }))); go(0); const w = mk('div', 'picker', [bar, grid]); w.go = go; return w; };
  const opt = U.opt = (pic, cur, label, on) => { const b = mk('button', 'opt' + (cur ? ' cur' : ''), pic, { type: 'button', 'aria-label': label, on: () => { TH.audio.play('pop'); [...b.parentNode.children].forEach(x => x.classList.toggle('cur', x === b)); on(); } }); return b; };
  const swatch = U.swatch = (col, cur, on, label) => { const b = opt(U.pic(44, 44, 1, c => ball(c, 0, -20, 18, 18, col)), cur, label || 'Colour', on); b.classList.add('sw'); return b; };
  const nameBox = U.nameBox = (v, on) => { const i = mk('input', 'name', [], { type: 'text', maxlength: 14, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', 'aria-label': 'Name', enterkeyhint: 'done' }); i.value = v; i.addEventListener('input', () => on(i.value.trim())); i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); }); return i; };

  /* ---------- closet ---------- */
  U.closet = () => {
    const st = TH.S.me.style, own = (o, k) => o[k] || (TH.S.owned[k] && !TH.inBox(o === TH.HAT ? 'hat' : 'cloth', k)), face = { blink: 0, pose: 'stand', hold: [0, 0] };
    const big = U.pic(190, 250, 1.36, () => {}), ch = () => { face.happyT = .9; TH.save(); };
    const headPic = o => U.pic(64, 64, .62, c => { c.translate(0, 62); TH.girl(c, Object.assign({}, st, o), R0(), 1); }, 0);
    const hair = { label: 'Hair', cls: 'hairg', pic: () => U.pic(44, 40, .4, c => { c.translate(0, 60); TH.girl(c, Object.assign({}, st, { hat: 'none' }), R0(), 1); }), opts: () => TH.HAIR.map(h => opt(headPic({ hair: h, hat: 'none' }), st.hair === h, h, () => { st.hair = h; ch(); })).concat(mk('div', 'sws wide9 hairc', TH.HAIRC.map(h => swatch(h, st.hairC === h, () => { st.hairC = h; ch(); }, 'Hair colour')))) };
    const list = [
      { label: 'Outfits', pic: () => U.pic(44, 40, .44, c => { c.translate(0, 22); TH.outfit(c, 'dress', '#f79ab8'); }), opts: () => Object.keys(TH.OUTFIT).filter(k => own(TH.OUTFIT, k)).map(k => opt(U.pic(64, 64, .7, c => { c.translate(0, 3); TH.defs.cloth.draw(c, { v: k, c: TH.OUTC[k] || st.outC }); }), st.outfit === k, k, () => { TH.noteWear('cloth', k); st.outfit = k; if (TH.OUTC[k]) st.outC = TH.OUTC[k]; ch(); })).concat(mk('div', 'sws wide9', TH.CLOTHC.map(h => swatch(h, st.outC === h, () => { st.outC = h; ch(); })))) },
      { label: 'Hats', pic: () => U.pic(44, 40, .5, c => { c.translate(0, -22); TH.hat(c, 'bow'); }), opts: () => Object.keys(TH.HAT).filter(k => own(TH.HAT, k)).map(k => opt(U.pic(64, 64, .78, c => { if (k === 'none') { line(c, [-14, -48, 14, -20], '#d9b3c6', 6); line(c, [14, -48, -14, -20], '#d9b3c6', 6); } else { c.translate(0, k === 'party' ? -18 : -30); TH.hat(c, k); } }), st.hat === k, k, () => { TH.noteWear('hat', k); st.hat = k; ch(); })).concat(opt(headPic({ hat: 'none', glasses: true }), st.glasses, 'Glasses on or off', () => { st.glasses = !st.glasses; ch(); })) },
      hair,
      { label: 'Skin', pic: () => U.pic(44, 40, 1, c => ball(c, 0, -18, 15, 15, st.skin)), opts: () => TH.SKIN.map(k => swatch(k, st.skin === k, () => { st.skin = k; ch(); }, 'Skin')) },
      { label: 'Shoes', pic: () => U.pic(44, 40, 1, c => { c.translate(0, -15); TH.shoe(c, 'sneaker', -9, 0, -1); TH.shoe(c, 'sneaker', 10, 0, 1); }), opts: () => Object.keys(TH.SHOES).filter(k => own(TH.SHOES, k)).map(k => opt(U.pic(64, 64, 1.5, c => { c.translate(0, -18); TH.shoe(c, k, -9, 0, -1); TH.shoe(c, k, 9, 0, 1); }), st.shoes === k, k, () => { st.shoes = k; ch(); })) }
    ];
    U.open('My closet', [mk('div', 'left', [big, nameBox(TH.S.me.name, v => { TH.S.me.name = v || 'Me'; TH.save(); })]), tabs(list, l => l.opts())], { head: [btn('ok', 'Done', () => U.close(), 'sm green')], noClose: 1, close: () => { const g = TH.girlIt(); if (g) { g.r.happyT = 1.4; g.r.hop = .5; TH.fx('sparkles', g, 10); } } });
    U.live = (t, dt) => { face.happyT = Math.max(0, (face.happyT || 0) - dt); face.happy = face.happyT > 0; face.up = face.happy ? .5 : 0; face.blink = t % 3.6 < .13; big.redraw(c => { el(c, 0, -5, 44, 8); c.fillStyle = 'rgba(107,63,94,.14)'; c.fill(); c.translate(0, -6); TH.girl(c, st, face, t); }); };
  };

  /* ---------- lists of stuffies and creatures ---------- */
  U.charPic = (it, w, h) => { const [iw, ih] = TH.size(it), sc = Math.min(w / (iw + 26), h / (ih + 34)); return U.pic(w, h, sc, c => { TH.def(it).draw(c, Object.assign({}, it, { r: R0() }), 1); const a = TH.def(it).head(it), hat = it.i && TH.kids(it).find(k => k.k === 'hat'); if (hat) { c.translate(a.x, a.y); c.scale(a.s, a.s); if (hat.v === 'bow') { c.translate(15, 0); c.rotate(.28); } TH.hat(c, hat.v); } }, -2); };
  U.friends = kind => {
    const isP = kind === 'photo', all = [...TH.items.values()].filter(i => i.ck === kind || (isP && i.ck === 'choc') || (!isP && TH.isChar(i) && !['girl', 'crit', 'photo', 'choc'].includes(i.ck))), make = isP ? TH.maker.stuffy : TH.maker.creature;
    const cards = all.map(it => {
      const card = mk('div', 'card'); const show = () => card.replaceChildren(...[mk('button', 'face', [U.charPic(it, 112, 104), mk('span', '', [], { text: TH.charName(it) })], { type: 'button', 'aria-label': 'Find ' + TH.charName(it), on: () => { U.close(); if (TH.scene !== it.s) return; const p = TH.mid(it); TH.view.goFloor(Math.max(0, Math.min(5, Math.floor(-p.y / 360)))); if (TH.place()) TH.view.cx = p.x; TH.tap(it); } }),
        mk('div', 'row', [...(TH.kids(it).some(k => k.k === 'wear') ? [btn('hanger', 'Clothes off', () => { const k = TH.kids(it).find(q => q.k === 'wear'), m = TH.mid(it); TH.detach(k, { x: m.x + 70, y: m.y }); TH.settle(k); U.friends(kind); }, 'sm')] : []), ...(it.ck !== 'crit' && it.ck !== 'photo' ? [] : [btn('pencil', 'Change', () => make(it), 'sm'), btn('trash', 'Delete', ask, 'sm red')])])].filter(Boolean));
      const ask = () => { TH.audio.play('tap'); card.replaceChildren(mk('p', '', [], { text: 'Say bye to ' + TH.charName(it) + '?' }), mk('div', 'row', [btn('ok', 'Yes, delete', () => { TH.remove(it); if (isP) { delete TH.S.photo[it.cid]; delete TH.photoImg[it.cid]; TH.store.del('img:' + it.cid); } else delete TH.S.crit[it.cid]; TH.save(); TH.audio.play('whoosh'); U.friends(kind); }, 'sm red'), btn('undo', 'Keep', show, 'sm green')])); };
      show(); return card;
    });
    const add = mk('button', 'card new', [isP ? U.icon('cam', 112, 90, 2.5) : U.pic(112, 90, 1.5, c => { c.save(); c.scale(.9, .9); star(c, 0, -28, 24); paint(c, '#ffdf8e', -52, -4); TH.face(c, 0, -27, .9); c.restore(); }), mk('span', 'plus', [], { text: isP ? 'New stuffy' : 'New creature' })], { type: 'button', on: () => { TH.audio.play('pop'); make(); } });
    U.open(isP ? 'Stuffies' : 'Creatures', [mk('div', 'cards', [add, ...cards])]);
  };
  // the emptiest place at the front of this floor, so nobody arrives behind a table
  const clearSpot = U.clearSpot = (it, f, cat) => { let best = 570, top = -1e9; const near = [...TH.items.values()].filter(o => o !== it && !o.p && o.s === 'home' && o.y > -f * 360 - 36 && o.y <= -f * 360 + 4 && !/rug/.test(o.t) && cat !== 'wall' || cat === 'wall' && o !== it && !o.p && o.s === 'home' && TH.def(o).cat === 'wall' && o.y < -f * 360 - 120 && o.y > -f * 360 - 350); for (let x = 170; x <= 970; x += 20) { const s = Math.min(90, ...near.map(o => Math.abs(o.x - x) - TH.size(o)[0] / 2)) - Math.abs(x - 600) / 40; if (s > top) { top = s; best = x; } } return best; };
  U.newcomer = (it, hat) => { U.close(); const f = TH.scene === 'home' ? TH.view.floor() : 0; if (TH.scene === 'home') it.x = clearSpot(it, f); it.y = -f * 360 - 8; it.r.dy = -230; it.r.happyT = 2.4; it.r.tagT = 2.6; if (hat) TH.attach(TH.add('hat', { v: hat }), it, 'hat'); TH.fx('sparkles', { x: it.x, y: it.y - 60 }, 20); TH.audio.play('yay'); TH.save(); };

  /* ---------- map ---------- */
  const SPOT = {
    home: c => { c.save(); c.scale(.82, .82); box(c, -34, -92, 68, 92, 6, '#ffe9d0'); for (let i = 0; i < 4; i++) { box(c, -25, -84 + i * 21, 20, 14, 4, i % 2 ? '#ffdf8e' : '#a9d8f5', 1.8); box(c, 5, -84 + i * 21, 20, 14, 4, i % 2 ? '#a9d8f5' : '#ffdf8e', 1.8); } box(c, -42, -106, 84, 16, 7, '#f3849f'); look('homeTop')(c, R0); c.restore(); },
    store: c => { box(c, -42, -52, 84, 52, 5, '#fff3e2'); box(c, -8, -34, 18, 34, 6, '#a9d8f5', 2); box(c, -36, -36, 22, 20, 5, '#ffdf8e', 2); box(c, 16, -36, 22, 20, 5, '#b4e3cf', 2); for (let i = 0; i < 6; i++) { TH.rr(c, -48 + i * 16, -70, 16, 24, [4, 4, 9, 9]); paint(c, i % 2 ? '#ffffff' : '#f3849f', -70, -46, 1.8); } heart(c, 0, -80, 9); paint(c, '#f3738a', -90, -70, 2); },
    grocery: c => { SPOT.store(c); c.translate(0, -78); c.scale(.62, .62); el(c, 0, 0, 22); paint(c, '#7fc9a0', -22, 22, 2); c.translate(0, 18); TH.defs.apple.draw(c, { r: {} }); },
    ski: c => { c.beginPath(); c.moveTo(-50, 0); c.lineTo(-14, -66); c.lineTo(6, -34); c.lineTo(22, -56); c.lineTo(52, 0); c.closePath(); paint(c, '#bcd9f5', -66, 0); c.beginPath(); c.moveTo(-25, -46); c.lineTo(-14, -66); c.lineTo(-2, -47); c.quadraticCurveTo(-8, -40, -13, -47); c.quadraticCurveTo(-19, -40, -25, -46); c.closePath(); paint(c, '#ffffff', -66, -42, 1.8); ball(c, 2, -5, 46, 9, '#e6f6ff', 2); c.save(); c.translate(0, -14); c.scale(1.25, 1.25); c.beginPath(); c.moveTo(-10, -26); c.lineTo(3, -26); c.lineTo(4, -14); c.quadraticCurveTo(15, -12, 15, -3); c.lineTo(-10, -3); c.closePath(); paint(c, '#f3849f', -26, -3, 2); box(c, -12, -29, 17, 6, 3, '#ffffff', 1.6); line(c, [1, -18, 6, -18], '#fff', 1.8); line(c, [-7, -3, -7, 2], '#8a6a9a', 2.4); line(c, [10, -3, 10, 2], '#8a6a9a', 2.4); line(c, [-13, 2, 14, 2, 19, -1], '#8a6a9a', 3); c.restore(); },
    trip: c => { TH.cloud(c, -16, -18, .8); TH.cloud(c, 26, -56, .5); c.save(); c.translate(0, -38); c.rotate(-.25); ball(c, 0, 0, 40, 13, '#ffffff'); c.beginPath(); c.moveTo(-34, -4); c.lineTo(-46, -24); c.lineTo(-30, -22); c.lineTo(-22, -9); c.closePath(); paint(c, '#f3849f', -24, -4, 2); c.beginPath(); c.moveTo(2, 4); c.lineTo(-18, 24); c.lineTo(-2, 24); c.lineTo(16, 5); c.closePath(); paint(c, '#a9d8f5', 4, 24, 2); TH.dots(c, [[-12, -2], [0, -3], [12, -3]], 3.2, '#8fcdf0'); TH.face(c, 28, 0, .5); c.restore(); TH.flower(c, -36, -62, 9, '#f9b3c8'); TH.flower(c, 40, -20, 8, '#f9b3c8'); }
  };
  U.map = () => {
    const pickd = new Set(), friends = [...TH.items.values()].filter(i => TH.isChar(i) && i.ck !== 'girl' && !i.net);
    const row = mk('div', 'who', friends.map(it => { const b = mk('button', 'pal', U.charPic(it, 58, 56), { type: 'button', 'aria-label': TH.charName(it), on: () => { if (pickd.has(it)) pickd.delete(it); else if (pickd.size < 3) pickd.add(it); else return TH.ui.say('3 friends can come!'); TH.audio.play(pickd.has(it) ? 'squeak' : 'tap'); b.classList.toggle('cur', pickd.has(it)); } }); return b; }));
    const spot = (k, name, soon, on) => { const b = mk('button', 'spot ' + k + (soon ? ' soon' : ''), [U.pic(128, 104, 1, SPOT[k], -2), mk('span', '', [], { text: name }), soon ? mk('i', '', [], { text: 'Coming soon' }) : null], { type: 'button', on: () => { if (soon) { TH.audio.play('hearts'); b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); } else on(); } }); return b; };
    U.open('Where to?', [mk('div', 'spots', [spot('home', 'Home', 0, () => U.close()), ...[['store', 'Clothes shop', 'clothes'], ['grocery', 'Food shop', 'grocery'], ['ski', 'Snow fun', 'snow'], ['trip', 'Korea trip', 'plane']].map(([k, n, to]) => spot(k, n, !TH.PLACES[to], () => { const l = [...pickd]; U.close(); TH.shop.enter(to, l); }))]), mk('div', 'whorow', [mk('b', '', [], { text: "Who's coming?" }), row])], { cls: 'mapp' });
  };

  /* ---------- settings and the grown-up step ---------- */
  const hold = (label, sec, done, cls = '') => {
    const bar = mk('i', 'fill'), b = mk('button', 'hold ' + cls, [bar, mk('span', '', [], { text: label })], { type: 'button' }); let t0 = 0, id = 0;
    const stop = () => { clearInterval(id); id = 0; bar.style.width = '0'; };
    b.addEventListener('pointerdown', e => { e.preventDefault(); TH.audio.unlock(); t0 = performance.now(); clearInterval(id); id = setInterval(() => { const k = (performance.now() - t0) / 1000 / sec; bar.style.width = Math.min(100, k * 100) + '%'; if (k >= 1) { stop(); done(); } }, 40); });
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop); b.addEventListener('contextmenu', e => e.preventDefault()); return b;
  };
  U.settings = () => {
    const snd = mk('button', 'wide', [U.icon('sound'), mk('span', '', [], { text: TH.S.mute ? 'Sound off' : 'Sound on' })], { type: 'button', on: () => { TH.S.mute = TH.audio.mute = !TH.S.mute; TH.save(); U.settings(); TH.audio.play('pop'); } });
    U.open('Settings', [mk('div', 'col', [snd, hold('Grown-ups: hold 3 seconds', 3, U.grown)])], { small: 1 });
  };
  U.grown = () => {
    const file = mk('input', '', [], { type: 'file', accept: '.json,application/json', id: 'loadfile' }); file.hidden = true; file.addEventListener('change', () => file.files[0] && U.load(file.files[0]));
    U.open('Grown-ups', [mk('div', 'col', [mk('button', 'wide', [U.icon('file'), mk('span', '', [], { text: 'Save to file' })], { type: 'button', on: U.save, native: 1 }), mk('button', 'wide', [U.icon('undo', 40, 40, 1.1), mk('span', '', [], { text: 'Load from file' })], { type: 'button', on: () => file.click(), native: 1 }), file, mk('p', 'tiny', [], { text: 'Loading a file replaces this house. The file holds the stuffy pictures too.' }), U.oldSave ? hold('Back to the old save: hold', 3, async () => { TH.frozen = true; if (await TH.restoreOld()) location.reload(); else { TH.frozen = false; TH.ui.say('That did not work'); } }) : null, hold('Start over: hold 3 seconds', 3, async () => { TH.frozen = true; await TH.store.wipe(); location.reload(); }, 'red')])], { small: 1 });
  };
  U.exportData = async () => { const img = {}; for (const id in TH.S.photo) { const d = await TH.store.get('img:' + id); if (d) img[id] = d; } return { app: GAME.SAVE_ID, ver: 2, state: TH.pack(), img }; };
  U.save = async () => { const url = URL.createObjectURL(new Blob([JSON.stringify(await U.exportData())], { type: 'application/json' })), a = mk('a', '', [], { href: url, download: GAME.SAVE_ID + '.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 20000); TH.ui.say('Saved to a file'); };
  U.load = async f => {
    try {
      if (f.size > 8e7) throw 0; const txt = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsText(f); });
      const q = JSON.parse(txt), S = q.app === GAME.SAVE_ID && TH.cleanState(q.state); if (!S) throw 0; const imgs = {};
      for (const id in S.photo) { const d = (q.img || {})[id]; if (typeof d === 'string' && d.startsWith('data:image/png;base64,')) { await TH.loadImg(d); imgs[id] = d; } else delete S.photo[id]; }
      TH.frozen = true; if (!await TH.store.many([...Object.entries(imgs).map(([k, d]) => ['img:' + k, d]), ['state', S]], k => String(k).startsWith('backup:'))) { TH.frozen = false; throw 0; } location.reload();
    } catch (e) { TH.ui.say("That file didn't work"); }
  };

  /* ---------- coming from Cutesy Town ----------
     ?trip=korea  = Play goes straight on the plane to Korea (only after the house is in, so nothing is saved early).
     ?from=town   = a "Back to town" button (top left) goes back to the town in the same tab. Only these exact values count. */
  const Q = new URLSearchParams(location.search);
  U.TOWN = 'https://dmike1379.github.io/cutesy-town/';
  U.wantTrip = Q.get('trip') === 'korea';
  U.fromTown = Q.get('from') === 'town';
  U.goTo = u => location.assign(u);   // the checks swap this so they never leave the page
  const startTrip = () => {
    if (!U.wantTrip || !TH.loaded || TH.scene !== 'home' || !TH.PLACES.plane) return; U.wantTrip = false;
    try { Q.delete('trip'); const q = Q.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (e) { /* a reload just asks again */ }
    TH.shop.enter('plane', []);
  };
  U.toTown = async () => { TH.audio.play('door'); TH.dropAll(); try { await Promise.race([TH.saveNow(), TH.wait(800)]); } catch (e) { /* go anyway */ } U.goTo(U.TOWN); };
  if (U.fromTown) document.body.append(mk('button', 'totown', [U.icon('town', 40, 40, 1.15), mk('span', '', [], { text: 'Back to town' })], { type: 'button', id: 'totown', 'aria-label': 'Back to town', on: () => U.toTown() }));

  $('#play').addEventListener('click', () => { TH.audio.unlock(); $('#splash').classList.add('gone'); setTimeout(() => { $('#splash').hidden = true; }, 500); setTimeout(() => TH.audio.play('yay'), 120); const g = TH.girlIt(); if (g) { g.r.happyT = 2; g.r.tagT = 2; } startTrip(); });
  /* Splash: the name from js/name.js (SHORT, if given, is the Home Screen label) and the house's logo picture.
     Drawn by main.js, after the house's own files have loaded. */
  U.splash = () => {
    document.title = TH.NAME; $('#splash h1').textContent = TH.NAME; { const m = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m) m.content = GAME.SHORT || TH.NAME; }
    const s = $('#logo'), c = s.getContext('2d'); c.scale(2, 2); c.translate(210, 190); look('logo')(c, R0);
  };
})();
