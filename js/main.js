/* First-day house, loading a save, checking an imported one, start-up. */
'use strict';
(() => {
  const has = (l, v, d) => l.includes(v) ? v : d, name = (s, d) => String(s === undefined || s === null ? d : s).slice(0, 14) || d, int = (v, n) => Math.min(n - 1, Math.max(0, v | 0));
  const style0 = () => ({ skin: TH.SKIN[1], hair: 'long', hairC: TH.HAIRC[1], outfit: 'dress', outC: TH.CLOTHC[0], hat: 'bow', shoes: 'mary', glasses: false });
  TH.cleanStyle = s => { s = s || {}; const d = style0(); return { skin: has(TH.SKIN, s.skin, d.skin), hair: has(TH.HAIR, s.hair, d.hair), hairC: has(TH.HAIRC, s.hairC, d.hairC), outfit: has(Object.keys(TH.OUTFIT), s.outfit, d.outfit), outC: has(TH.CLOTHC.concat(Object.values(TH.OUTC)), s.outC, d.outC), hat: has(Object.keys(TH.HAT), s.hat, 'none'), shoes: has(Object.keys(TH.SHOES), s.shoes, d.shoes), glasses: !!s.glasses }; };
  TH.cleanCrit = s => { const o = { name: name(s.name, 'Pip'), pow: int(s.pow, 6), c1: int(s.c1, 10), c2: int(s.c2, 10) }; for (const k in TH.CRIT) o[k] = int(s[k], TH.CRIT[k]); return o; };
  const num = (v, d) => Number.isFinite(v) ? v : d;
  // Never trust a save blindly: an old or hand-edited file must not break the game.
  TH.cleanState = q => {
    if (!q || typeof q !== 'object' || !q.me || !Array.isArray(q.items)) return null;
    const S = { ver: 2, me: { name: name(q.me.name, 'Me'), style: TH.cleanStyle(q.me.style) }, owned: {}, night: !!q.night, mute: !!q.mute, next: 1, crit: {}, photo: {}, bag: [], items: [] };
    for (const k in q.owned || {}) if (k in TH.OUTFIT || k in TH.HAT || k in TH.SHOES) S.owned[k] = 1;
    for (const k in q.crit || {}) if (/^\w{1,24}$/.test(k)) S.crit[k] = TH.cleanCrit(q.crit[k] || {});
    for (const k in q.photo || {}) if (/^\w{1,24}$/.test(k)) { const p = q.photo[k] || {}, h = p.head || {}; S.photo[k] = { name: name(p.name, 'Stuffy'), w: num(p.w, 90), h: num(p.h, 110), head: { x: num(h.x, 0), y: num(h.y, -105), s: num(h.s, .8) } }; }
    const ids = new Set();
    const good = TH.goodItem = (t, v) => t === 'cloth' ? v in TH.OUTFIT : t === 'hat' ? v in TH.HATC : t === 'shoes' ? v in TH.SHOES : t === 'sp' ? v in TH.SNOWPARTS : t === 'orn' ? v in TH.ORN : t === 'stocking' || t === 'gift' || t === 'eegg' ? v >= 0 && v < 5 : true;
    for (const it of q.items.slice(0, 600)) { if (!it || !Number.isInteger(it.i) || ids.has(it.i) || !(it.t === 'char' ? Object.prototype.hasOwnProperty.call(TH.kinds, it.ck) : Object.prototype.hasOwnProperty.call(TH.defs, it.t)) || !good(it.t, it.v)) continue; const o = Object.assign({}, it, { s: 'home', x: num(it.x, 500), y: num(it.y, -20) }); if (o.cont) o.cont = (Array.isArray(o.cont) ? o.cont : []).filter(c => c && Object.prototype.hasOwnProperty.call(TH.defs, c.t) && good(c.t, c.v)).slice(0, 80); if (o.c !== undefined && !/^#[0-9a-f]{6}$/i.test(o.c)) delete o.c; ids.add(o.i); S.items.push(o); S.next = Math.max(S.next, o.i + 1); }
    const byId = new Map(S.items.map(i => [i.i, i]));
    for (const it of S.items) { if (!it.p) continue; const P = byId.get(it.p); let ok = !!P, n = 0; for (let a = P; a && a.p && ok; a = byId.get(a.p)) if (a === it || ++n > 20) ok = false; if (ok && /^s\d$/.test(it.k)) ok = !!((TH.defs[P.t] || {}).surf || [])[+it.k[1]]; else if (ok) ok = it.k === 'pin' ? !!(TH.defs[P.t] || {}).pins : P.t === 'char' && ['hl', 'hr', 'hat', 'wear'].includes(it.k); if (!ok) { delete it.p; delete it.k; delete it.q; } }
    if (q.snow && Array.isArray(q.snow.parts)) S.snow = { on: int(q.snow.on, 3), parts: q.snow.parts.filter(p => p && (p.t === 'sp' || p.t === 'hat') && good(p.t, p.v)).slice(0, 24).map(p => ({ t: p.t, v: p.v, x: num(p.x, 0), y: num(p.y, -100) })) };
    if (TH.cleanHol) TH.cleanHol(q, S);
    return S;
  };

  const fresh = () => {
    TH.S = { ver: 2, me: { name: 'Me', style: style0() }, owned: {}, night: false, mute: false, next: 1, crit: {}, photo: {}, bag: [], items: [] };
    TH.S.crit.c1 = { name: 'Fizzlebee', body: 0, ears: 4, eyes: 1, wings: 5, tail: 3, pat: 2, c1: 2, c2: 1, pow: 0 }; TH.S.crit.c2 = { name: 'Plumdrop', body: 1, ears: 5, eyes: 1, wings: 3, tail: 0, pat: 5, c1: 6, c2: 8, pow: 1 };
    const put = (t, x, fl, up = 40, o = {}) => TH.add(t, Object.assign({ x, y: -fl * 360 - up }, o)), on = (P, k, x, t, o = {}) => { const it = TH.add(t, o); TH.attach(it, P, k, x, 0); return it; };
    // 1 living room
    put('rug1', 470, 0, 4); const shelf = put('shelf', 965, 0, 46), sofa = put('sofa', 400, 0, 44); put('lamp', 250, 0, 46, { on: 1 }); const tv = put('tv', 800, 0, 44, { on: 1 }); const ct = put('ctable', 470, 0, 10); put('plant', 690, 0, 46, { on: 1 }); put('picture', 400, 0, 218, { on: 1 }); put('clock', 800, 0, 236);
    on(ct, 's0', -30, 'cookie'); on(ct, 's0', 22, 'cup'); on(shelf, 's0', -20, 'blocks'); on(shelf, 's2', 22, 'duck'); on(shelf, 's3', -10, 'musicbox'); on(shelf, 's1', -24, 'book');
    const girl = on(sofa, 's0', -48, 'char', { ck: 'girl' }); girl.q = 'sit';
    put('char', 620, 0, 14, { ck: 'crit', cid: 'c1' });
    // 2 kitchen
    const fr = put('fridge', 180, 1, 46), cn = put('counter', 345, 1, 46), st = put('stove', 505, 1, 46), kt = put('ktable', 780, 1, 24); put('stool', 630, 1, 30); put('stool', 930, 1, 30, { v: 1 }); put('bin', 1000, 1, 46); const ws = put('wshelf', 780, 1, 218);
    TH.restock(fr); on(cn, 's0', -46, 'toaster'); on(st, 's0', 0, 'pancakes'); on(kt, 's0', -62, 'pizza'); on(kt, 's0', -8, 'cupcake'); on(kt, 's0', 52, 'berry'); on(ws, 's0', -44, 'kettle'); on(ws, 's0', 4, 'cup'); on(ws, 's0', 46, 'soup');
    // 3 bedroom
    put('rug2', 600, 2, 4); put('bed', 265, 2, 44); const nt = put('night', 462, 2, 46); on(nt, 's0', 0, 'moonlamp', { on: 1 }); put('tent', 655, 2, 44, { on: 1 }); put('wardrobe', 945, 2, 46); const tc = put('chest', 810, 2, 40, { on: 1 }); on(tc, 's0', -18, 'ball'); on(tc, 's0', 22, 'wand'); put('lights', 270, 2, 270, { on: 1 }); put('lights', 760, 2, 276, { on: 1 });
    put('char', 515, 2, 14, { ck: 'choc' }); put('book', 400, 2, 8, { on: 1 });
    // 4 bouncy houses
    put('castle', 320, 3, 40); put('ballpit', 800, 3, 40); put('shroom', 590, 3, 24); put('shroom', 985, 3, 20, { v: 1 }); put('balloon', 640, 3, 110); put('balloon', 900, 3, 130, { v: 1 }); put('balloon', 700, 3, 160, { v: 2 }); put('ball', 520, 3, 12);
    // 5 bathroom
    put('rug3', 330, 4, 4); const tub = put('tub', 290, 4, 42, { on: 1 }); on(tub, 's0', 52, 'duck'); put('towel', 480, 4, 160); const bs = put('bsink', 580, 4, 44); on(bs, 's0', -34, 'toothcup'); put('mirror', 580, 4, 188); put('toilet', 720, 4, 44); put('washer', 860, 4, 44); put('plant', 985, 4, 44, { on: 3 });
    const pd = put('char', 450, 4, 14, { ck: 'crit', cid: 'c2' }); pd.r.ph = 2;
    // roof
    put('tramp', 340, 5, 24); put('hutch', 800, 5, 40); put('char', 700, 5, 14, { ck: 'bunny' }); put('planter', 985, 5, 22); put('scope', 150, 5, 34); put('lounger', 590, 5, 40); put('carrot', 770, 5, 8); put('lights', 340, 5, 250, { on: 1 }); put('lights', 800, 5, 250, { on: 1 });
    for (const it of TH.items.values()) it.r.ph = (it.i * 1.618) % 7;
  };

  TH.wait = ms => new Promise(r => setTimeout(r, ms));
  TH.loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  const photos = async () => { for (const id in TH.S.photo) { const d = await TH.store.get('img:' + id); try { if (typeof d !== 'string' || !d.startsWith('data:image/png;base64,')) throw 0; TH.photoImg[id] = await TH.loadImg(d); } catch (e) { /* keep the friend: a soft heart is drawn until the picture is back */ } } };
  /* ---------- older saves ----------
     The save keeps its address ('thimblewink-house', key 'state'). Before a first-version save is ever written in the new form, an exact copy of it
     and of its pictures is stored under 'backup:v1...'. If that copy cannot be made, nothing is overwritten: she can play, but saving stays off. */
  const copyAside = async (raw, tag) => {
    if (await TH.store.read('backup:' + tag) !== undefined) return true; const puts = [];
    for (const id in raw && raw.photo || {}) { const d = await TH.store.read('img:' + id); if (d !== undefined) puts.push(['backup:' + tag + ':img:' + id, d]); }
    if (!await TH.store.many([...puts, ['backup:' + tag, raw]])) return false; return JSON.stringify(await TH.store.read('backup:' + tag)) === JSON.stringify(raw);
  };
  TH.restoreOld = async () => { try { const raw = await TH.store.read('backup:v1'); if (!raw) return false; const puts = [['state', raw]]; for (const id in raw.photo || {}) { const d = await TH.store.read('backup:v1:img:' + id); if (d !== undefined) puts.push(['img:' + id, d]); } return await TH.store.many(puts); } catch (e) { return false; } };
  const readSave = async () => {
    let raw; for (let n = 0; ; n++) try { raw = await TH.store.read('state'); break; } catch (e) { if (n > 2) { TH.frozen = true; return null; } await TH.wait(250); }
    if (raw === undefined) return null; let S = null; try { S = TH.cleanState(raw); } catch (e) { /* handled below */ }
    try { if (!S) { if (!await copyAside(raw, 'unread' + Date.now())) TH.frozen = true; } else if (raw.ver !== 2 && !await copyAside(raw, 'v1')) TH.frozen = true; } catch (e) { TH.frozen = true; }
    return S;
  };
  const boot = async () => {
    TH.loaded = false;   // no saving until the whole house is in: a save during loading (screen locked, page closed) would write an empty house
    await TH.store.open(); TH.view.resize(); const S = await readSave();
    if (S) { TH.S = S; await photos(); TH.load(S); if (!TH.girlIt()) TH.add('char', { ck: 'girl', x: 500, y: -14 }); } else { TH.items.clear(); fresh(); TH.loaded = true; TH.save(); }
    TH.loaded = true;
    try { TH.ui.oldSave = !!await TH.store.read('backup:v1'); } catch (e) { TH.ui.oldSave = false; } if (TH.frozen) TH.ui.say("Can't save right now");
    TH.audio.mute = TH.S.mute; TH.ui.ready(); TH.view.goFloor(0, true); if (!document.hidden) TH.view.play(); document.body.dataset.ready = '1';
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* optional */ }
    // Offline copy: only exists on https or localhost. Over plain http on the home network the game simply runs without it.
    if (window.isSecureContext && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  };
  TH.boot = boot; if (TH.online) TH.online.start(boot); else boot();   // online.js: signed in = the house is also online, ?visit= = a friend's house
})();
