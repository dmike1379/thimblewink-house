/* Stuffy Maker (photo -> traced cutout) and Creature Maker.
   Privacy: the photo only ever lives in memory on this device. Only the traced cutout is kept, as a PNG of at most 512 px redrawn on a canvas, which carries no camera or location data. */
'use strict';
(() => {
  const M = TH.maker = {}, { clamp, line, el } = TH;
  const newId = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);

  /* ---------- creatures ---------- */
  M.random = () => { const n = k => Math.floor(Math.random() * k), o = { c1: n(10), pow: n(6) }; for (const k in TH.CRIT) o[k] = n(TH.CRIT[k]); do o.c2 = n(10); while (o.c2 === o.c1); o.name = TH.pick(['Bim', 'Pip', 'Fizz', 'Lolly', 'Moss', 'Twirl', 'Dot', 'Wim', 'Nib', 'Glim', 'Puddle', 'Zuzu']) + TH.pick(['', 'bell', 'kin', 'puff', 'bean', 'wink', 'let', 'berry']); return o; };
  M.creature = old => {
    const U = TH.ui, st = old ? Object.assign({}, TH.S.crit[old.cid]) : M.random(), r = { pose: 'stand', hold: [0, 0] }, big = U.pic(190, 190, 1.75, () => {}); big.classList.add('tapme'); let cast = 0, named = !!old;
    const ch = k => v => () => { st[k] = v; r.happyT = .8; }, th = o => U.pic(64, 64, .62, c => TH.critter(c, Object.assign({}, st, o), { pose: 'stand' }, 1), -2), many = (k, l) => ({ label: l, k, pic: () => U.pic(44, 40, .52, c => TH.critter(c, Object.assign({ body: 0, ears: 0, eyes: 0, wings: 0, tail: 0, pat: 0, c1: 6, c2: 2 }, { [k]: { body: 3, ears: 2, eyes: 1, wings: 1, tail: 3, pat: 1 }[k] }), { pose: 'stand' }, 1)), opts: () => Array.from({ length: TH.CRIT[k] }, (_, i) => U.opt(th({ [k]: i }), st[k] === i, l + ' ' + (i + 1), ch(k)(i))) });
    const fxIcon = i => c => { const p = TH.POWERS[i]; c.translate(0, -22); if (p === 'sparkles') { TH.star(c, -4, 2, 15, 4, .36); TH.paint(c, '#ffdf8e', -14, 16, 2); TH.star(c, 13, -12, 7, 4, .36); TH.paint(c, '#f9b3c8', -18, -5, 1.6); } else if (p === 'bubbles') for (const [x, y, q] of [[-6, 4, 12], [11, -8, 8], [10, 11, 5]]) { el(c, x, y, q); c.fillStyle = '#dff3ff'; c.fill(); c.strokeStyle = '#8fc4e6'; c.lineWidth = 2; c.stroke(); } else if (p === 'rainbows') ['#f3849f', '#ffdf8e', '#a5dfb9', '#8fcdf0'].forEach((k, n) => { c.beginPath(); c.arc(0, 12, 22 - n * 5, Math.PI, 0); c.strokeStyle = k; c.lineWidth = 5.2; c.stroke(); }); else if (p === 'hearts') { TH.heart(c, 0, 2, 15); TH.paint(c, '#f3738a', -14, 16, 2); } else if (p === 'snow') for (let n = 0; n < 3; n++) line(c, [-Math.cos(n * 1.047) * 17, -Math.sin(n * 1.047) * 17, Math.cos(n * 1.047) * 17, Math.sin(n * 1.047) * 17], '#8fc4ee', 4.4); else { el(c, -8, 12, 7, 5.5, -.3); c.fillStyle = '#b8a2ee'; c.fill(); line(c, [-2, 11, -2, -15, 13, -9], '#b8a2ee', 4.4); } };
    const go = () => { cast = 1.6; r.happyT = 1.4; TH.audio.play(TH.POWERS[st.pow]); };
    const list = [many('body', 'Shape'), { label: 'Colours', pic: () => U.pic(44, 40, 1, c => { TH.ball(c, -7, -18, 11, 11, '#ffa9c6'); TH.ball(c, 8, -18, 11, 11, '#9fd3f7'); }), cls: 'two', opts: () => ['c1', 'c2'].map(k => U.mk('div', 'sws', TH.CRITC.map((col, i) => U.swatch(col, st[k] === i, ch(k)(i))))) }, many('ears', 'Ears'), many('eyes', 'Eyes'), many('wings', 'Wings'), many('tail', 'Tail'), many('pat', 'Pattern'),
      { label: 'Power', pic: () => U.pic(44, 40, .8, fxIcon(0), -2), opts: () => TH.POWERS.map((p, i) => U.opt(U.pic(64, 64, 1.2, fxIcon(i), -4), st.pow === i, p, () => { st.pow = i; go(); })) }];
    const nm = U.nameBox(st.name, v => { st.name = v || 'Pip'; named = true; }), pick = U.tabs(list, l => l.opts());
    const dice = U.mk('button', 'wide dice', [U.icon('dice'), U.mk('span', '', [], { text: 'Surprise me' })], { type: 'button', 'aria-label': 'Surprise me', on: () => { const keep = st.name; Object.assign(st, M.random()); if (named) st.name = keep; nm.value = st.name; r.happyT = 1; r.sv = 1; TH.audio.play('sparkles'); pick.go([...pick.firstChild.children].findIndex(b => b.classList.contains('cur'))); } });
    big.addEventListener('pointerdown', go);
    const done = () => { if (old) { TH.S.crit[old.cid] = TH.cleanCrit(st); U.close(); old.r.happyT = 1.5; TH.fx('sparkles', old, 12); TH.audio.play('yay'); TH.save(); } else { const id = newId('c'); TH.S.crit[id] = TH.cleanCrit(st); U.newcomer(TH.add('char', { ck: 'crit', cid: id })); } };
    U.open('Creature Maker', [U.mk('div', 'left', [big, nm, dice]), pick], { back: () => U.friends('crit'), noClose: 1, head: [U.btn('ok', 'Done', done, 'sm green')] });
    U.live = (t, dt) => { r.happyT = Math.max(0, (r.happyT || 0) - dt); r.happy = r.happyT > 0; r.blink = t % 3.4 < .13; cast = Math.max(0, cast - dt); big.redraw(c => { el(c, 0, -3, 26, 5); c.fillStyle = 'rgba(107,63,94,.14)'; c.fill(); c.translate(0, -4 - Math.abs(Math.sin(t * 2.4)) * 3 - (r.happy ? Math.abs(Math.sin(t * 8)) * 6 : 0)); TH.critter(c, st, r, t); if (cast) for (let i = 0; i < 7; i++) { const a = i * .9 + t, d = 22 + (1.6 - cast) * 22; c.save(); c.globalAlpha = Math.min(1, cast); c.translate(Math.cos(a) * d, -30 + Math.sin(a) * d * .8); c.scale(.34, .34); c.translate(0, 22); fxIcon(st.pow)(c); c.restore(); } }); };
  };

  /* ---------- stuffies ---------- */
  // Even spacing, then a few passes of neighbour averaging: a wobbly finger line becomes a soft closed edge.
  const smooth = M.smooth = pts => {
    const p = pts.concat([pts[0]]); let len = 0; const d = [0]; for (let i = 1; i < p.length; i++) { len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); d.push(len); }
    const n = 150, q = []; let j = 0; for (let i = 0; i < n; i++) { const t = i / n * len; while (j < d.length - 2 && d[j + 1] < t) j++; const k = (t - d[j]) / (d[j + 1] - d[j] || 1); q.push([p[j][0] + (p[j + 1][0] - p[j][0]) * k, p[j][1] + (p[j + 1][1] - p[j][1]) * k]); }
    let a = q; for (let s = 0; s < 4; s++) a = a.map((v, i) => { const b = a[(i + n - 1) % n], c = a[(i + 1) % n]; return [(b[0] + v[0] * 2 + c[0]) / 4, (b[1] + v[1] * 2 + c[1]) / 4]; }); return a;
  };
  const trace = (c, q) => { c.beginPath(); const n = q.length; c.moveTo((q[n - 1][0] + q[0][0]) / 2, (q[n - 1][1] + q[0][1]) / 2); for (let i = 0; i < n; i++) { const b = q[(i + 1) % n]; c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + b[0]) / 2, (q[i][1] + b[1]) / 2); } c.closePath(); };
  M.cut = (img, pts) => {
    const q = smooth(pts), xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), big = Math.max(x1 - x0, y1 - y0), o = big * .028, pad = o + big * .012, W = x1 - x0 + pad * 2, H = y1 - y0 + pad * 2, s = Math.min(512 / Math.max(W, H), 2.2);
    const k = TH.canvas(Math.min(512, W * s), Math.min(512, H * s)), c = k.getContext('2d'); c.scale(s, s); c.translate(pad - x0, pad - y0); c.lineJoin = c.lineCap = 'round';
    trace(c, q); c.strokeStyle = '#dcbad0'; c.lineWidth = o * 2 + big * .014; c.stroke(); c.strokeStyle = '#fffdf8'; c.lineWidth = o * 2; c.stroke(); c.fillStyle = '#fffdf8'; c.fill();
    c.save(); trace(c, q); c.clip(); c.drawImage(img, 0, 0); c.restore(); trace(c, q); c.strokeStyle = 'rgba(255,253,248,.55)'; c.lineWidth = big * .008; c.stroke();
    const sc = Math.min(112 / H, 132 / W), top = q.filter(p => p[1] < y0 + (y1 - y0) * .09), up = q.filter(p => p[1] < y0 + (y1 - y0) * .24), tx = top.reduce((a, p) => a + p[0], 0) / top.length, uw = Math.max(...up.map(p => p[0])) - Math.min(...up.map(p => p[0]));
    return { canvas: k, w: W * sc, h: H * sc, head: { x: (tx - (x0 + x1) / 2) * sc, y: -(y1 + pad - y0) * sc + 5, s: clamp(uw * sc / 62, .5, 1.05) } };
  };
  const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const b = p[(i + 1) % p.length]; a += p[i][0] * b[1] - b[0] * p[i][1]; } return Math.abs(a / 2); };

  M.stuffy = old => {
    const U = TH.ui; if (old) return dress({ old, name: TH.S.photo[old.cid].name, w: TH.S.photo[old.cid].w, h: TH.S.photo[old.cid].h, head: Object.assign({}, TH.S.photo[old.cid].head), img: TH.photoImg[old.cid], hat: (TH.kids(old).find(k => k.k === 'hat') || {}).v || 'none' });
    const file = U.mk('input', '', [], { type: 'file', accept: 'image/*', id: 'photofile' }); file.hidden = true;
    file.addEventListener('change', async () => {
      const f = file.files[0]; if (!f) return; const url = URL.createObjectURL(f);
      try { const im = await TH.loadImg(url), s = Math.min(1, 1024 / Math.max(im.naturalWidth, im.naturalHeight)), k = TH.canvas(im.naturalWidth * s, im.naturalHeight * s); k.getContext('2d').drawImage(im, 0, 0, k.width, k.height); traceStep(k); } catch (e) { TH.ui.say('Try another picture'); }
      URL.revokeObjectURL(url); file.value = '';
    });
    U.open('Stuffy Maker', [U.mk('div', 'center', [U.mk('button', 'snap', [U.icon('cam', 190, 150, 4.3), U.mk('span', '', [], { text: 'Pick a photo of your stuffy' })], { type: 'button', on: () => file.click(), native: 1 }), file])], { back: () => U.friends('photo') });
  };

  // step 2: place the photo, then draw around the stuffy
  const traceStep = img => {
    const U = TH.ui, cv = U.mk('canvas', 'trace'), c = cv.getContext('2d'), ps = new Map(); let strokes = [], undone = [], cur = null, mode = 'move', v = null, pinch = null, dash = 0;
    const toImg = (x, y) => [(x - v.x) / v.s, (y - v.y) / v.s], all = () => [].concat(...strokes, cur || []), loc = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const fit = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; if (!v) { const s = Math.min(r.width / img.width, r.height / img.height) * .98; v = { s, x: (r.width - img.width * s) / 2, y: (r.height - img.height * s) / 2, min: s * .5, max: s * 9 }; } };
    const zoom = (k, x, y) => { const r = cv.getBoundingClientRect(), q = clamp(v.s * k, v.min, v.max); x = x === undefined ? r.width / 2 : x; y = y === undefined ? r.height / 2 : y; v.x = x - (x - v.x) * q / v.s; v.y = y - (y - v.y) * q / v.s; v.s = q; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } const p = loc(e); ps.set(e.pointerId, p); if (ps.size === 2) { if (cur && cur.length < 14) cur = null; else if (cur) { strokes.push(cur); cur = null; } const [a, b] = [...ps.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; } else if (ps.size === 1 && mode === 'draw') cur = [toImg(...p)]; });
    cv.addEventListener('pointermove', e => { if (!ps.has(e.pointerId)) return; const o = ps.get(e.pointerId), p = loc(e); if (pinch && ps.size >= 2) { const was = [...ps.values()], m0 = [(was[0][0] + was[1][0]) / 2, (was[0][1] + was[1][1]) / 2]; ps.set(e.pointerId, p); const [a, b] = [...ps.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; v.x += m[0] - m0[0]; v.y += m[1] - m0[1]; zoom(d / (pinch.d || 1), m[0], m[1]); pinch.d = d; return; } ps.set(e.pointerId, p); if (mode === 'move') { v.x += p[0] - o[0]; v.y += p[1] - o[1]; } else if (cur) { const q = toImg(...p), l = cur[cur.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) * v.s > 3) cur.push(q); } });
    const end = e => { ps.delete(e.pointerId); if (ps.size < 2) pinch = null; if (cur) { if (cur.length > 2) { strokes.push(cur); undone = []; } cur = null; sync(); } }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : .89, ...loc(e)); }, { passive: false });
    const hint = U.mk('p', 'hint'), bU = U.btn('undo', 'Undo', () => { if (strokes.length) undone.push(strokes.pop()); sync(); }, 'sm'), bR = U.btn('redo', 'Redo', () => { if (undone.length) strokes.push(undone.pop()); sync(); }, 'sm'), bM = U.btn('hand', 'Move the photo', () => set('move'), 'sm'), bD = U.btn('pencil', 'Draw around it', () => set('draw'), 'sm');
    const ok = U.btn('ok', 'Next', () => { if (mode === 'move' && !strokes.length) return set('draw'); const p = all(); if (p.length < 12 || area(p) < img.width * img.height * .004) { set('draw'); TH.ui.say('Draw a loop all around your stuffy'); return; } const q = M.cut(img, p); dress({ name: '', w: q.w, h: q.h, head: q.head, img: q.canvas, hat: 'none', again: () => traceStep(img) }); }, 'sm green');
    const set = m => { mode = m; TH.audio.play('tap'); sync(); }, sync = () => { bU.disabled = !strokes.length; bR.disabled = !undone.length; bM.classList.toggle('cur', mode === 'move'); bD.classList.toggle('cur', mode === 'draw'); hint.textContent = mode === 'move' ? 'Move and pinch the photo. Then tap the check.' : strokes.length ? 'Keep going, or tap the check!' : 'Draw all the way around your stuffy.'; ok.classList.toggle('pulse', mode === 'draw' && strokes.length > 0); };
    U.open('Stuffy Maker', [U.mk('div', 'tracebox', [cv, hint]), U.mk('div', 'side', [bM, bD, bU, bR, U.btn('plus', 'Closer', () => zoom(1.3), 'sm'), U.btn('minus', 'Smaller', () => zoom(.77), 'sm')])], { back: () => M.stuffy(), noClose: 1, head: [ok], cls: 'tracep' }); fit(); sync(); M.test = { img, view: () => v, rect: () => cv.getBoundingClientRect(), strokes: () => strokes };
    let sz = cv.getBoundingClientRect().width; U.live = (t, dt) => {
      const r = cv.getBoundingClientRect(); if (Math.abs(r.width - sz) > 1) { sz = r.width; v = null; fit(); } dash += dt * 26; c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#efe3f4'; c.fillRect(0, 0, r.width, r.height); c.save(); c.translate(v.x, v.y); c.scale(v.s, v.s); c.drawImage(img, 0, 0);
      const p = all(); if (p.length > 1) { c.lineJoin = c.lineCap = 'round'; const path = () => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); }; c.beginPath(); c.rect(-9999, -9999, 19998, 19998); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (!cur && area(p) > img.width * img.height * .004) { c.fillStyle = 'rgba(255,240,248,.62)'; c.fill('evenodd'); } path(); c.strokeStyle = '#ffffff'; c.lineWidth = 7 / v.s; c.stroke(); c.strokeStyle = '#f3738a'; c.lineWidth = 3.6 / v.s; c.setLineDash([9 / v.s, 8 / v.s]); c.lineDashOffset = -dash / v.s; c.stroke(); c.globalAlpha = .6; c.beginPath(); c.moveTo(...p[p.length - 1]); c.lineTo(...p[0]); c.stroke(); } c.restore();
    };
  };

  // step 3: name, hat, done
  const dress = o => {
    const U = TH.ui, big = U.pic(230, 216, 1.45, () => {}); let grab = null; const px = () => big.getBoundingClientRect().width / 230 * 1.45, hats = ['none', 'bow', 'wreath', 'beanie', 'sunhat', 'crown', 'party', 'beret', 'frog'], def = o.name || TH.pick(['Snuggles', 'Button', 'Waffles', 'Pudding', 'Biscuit', 'Cuddles']); let nm = def;
    const h = o.head; big.classList.add('tapme');
    big.addEventListener('pointerdown', e => { e.preventDefault(); try { big.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } grab = [e.clientX, e.clientY]; }); big.addEventListener('pointermove', e => { if (!grab || o.hat === 'none') return; h.x = clamp(h.x + (e.clientX - grab[0]) / px(), -o.w / 2, o.w / 2); h.y = clamp(h.y + (e.clientY - grab[1]) / px(), -o.h - 10, -10); grab = [e.clientX, e.clientY]; }); big.addEventListener('pointerup', () => { grab = null; });
    const size = k => () => { h.s = clamp(h.s * k, .35, 1.6); TH.audio.play('tap'); };
    const done = async () => {
      const id = o.old ? o.old.cid : newId('p'), rec = { name: nm, w: o.w, h: o.h, head: h };
      if (o.old) { TH.S.photo[id] = rec; const k = TH.kids(o.old).find(q => q.k === 'hat'); if (k) TH.items.delete(k.i); if (o.hat !== 'none') TH.attach(TH.add('hat', { v: o.hat }), o.old, 'hat'); U.close(); o.old.r.happyT = 1.5; TH.audio.play('yay'); TH.save(); return; }
      const url = o.img.toDataURL('image/png'), saved = await TH.store.set('img:' + id, url); if (!saved && TH.store.ok()) TH.ui.say('No room left to save');
      TH.S.photo[id] = rec; TH.photoImg[id] = o.img; U.newcomer(TH.add('char', { ck: 'photo', cid: id }), o.hat === 'none' ? null : o.hat);
    };
    U.open('Stuffy Maker', [U.mk('div', 'left wideL', [big, U.nameBox(nm, v => { nm = v || def; })]), U.mk('div', 'picker', [U.mk('div', 'grid', hats.map(k => U.opt(U.pic(64, 64, .78, c => { if (k === 'none') { line(c, [-14, -48, 14, -20], '#d9b3c6', 6); line(c, [14, -48, -14, -20], '#d9b3c6', 6); } else { c.translate(0, k === 'party' ? -18 : -30); TH.hat(c, k); } }), o.hat === k, k, () => { o.hat = k; }))), U.mk('div', 'row', [U.btn('minus', 'Smaller hat', size(.88), 'sm'), U.btn('plus', 'Bigger hat', size(1.14), 'sm')])])], { back: o.again || (() => U.friends('photo')), noClose: 1, head: [U.btn('ok', 'Done', done, 'sm green')] });
    U.live = t => big.redraw(c => { el(c, 0, -5, o.w * .42, 6); c.fillStyle = 'rgba(107,63,94,.14)'; c.fill(); c.translate(0, -6); c.transform(1, 0, Math.sin(t * 2.2) * .03, 1 + Math.sin(t * 4.4) * .008, 0, 0); c.drawImage(o.img, -o.w / 2, -o.h, o.w, o.h); if (o.hat !== 'none') { c.translate(h.x, h.y); c.scale(h.s, h.s); if (o.hat === 'bow') { c.translate(15, 0); c.rotate(.28); } TH.hat(c, o.hat); } });
  };
})();
