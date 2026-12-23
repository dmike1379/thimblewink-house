/* Playing together with Cutesy Town (the same file in Thimblewink House and Starlight House).
   1. Online house: signed in (the town's Google sign-in, same site), the house is also kept in the town's database under her own id,
      with its stuffy pictures and which dollhouse it is. Not signed in = exactly as before: the house lives on this tablet only.
      The first signed-in visit offers "Put my house online" once a day (save a copy to a file first). It never writes over an
      online house without asking.
   2. Visiting: ?visit=<owner id> opens a friend's house. The guest sees it as the owner left it and can play in it, but nothing the
      guest does is ever saved: the guest's tablet keeps it in memory only, the database rules let only the owner write her house,
      and the owner's tablet puts back whatever the guest moved when the guest goes home. While both are in, each sees the other
      playing (the moves go through cutesy/visit/<owner>). The owner can send the guest home.
   3. Korea together: the owner takes the plane, the guest is asked "Come along to Korea?". From the town's Airport ?trip=korea with a
      friend opens the trip together; after the trip both go back to town.
   Database (rules: dollhouse_rules_snippet.json): cutesy/dollhouse/<uid> {g, n, s, rev, at, img/<id>}, cutesy/home/<uid> {n, g, at},
   cutesy/visit/<owner> {host, live, guest, ox, gx, bye, trip, ans}. Town nicknames only, never names or emails.
   Test mode (this PC only): ?fake=1 uses the town's pretend database (../cutesy-town/js/fakedb.js and fakeshare.js). */
'use strict';
(() => {
  const U = TH.ui, items = TH.items, Q = new URLSearchParams(location.search);
  const GAME_ID = self.GAME ? self.GAME.SAVE_ID : 'thimblewink-house', GAMES = { 'thimblewink-house': 'Thimblewink House', 'starlight-house': 'Starlight House' };
  const LOCAL = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/.test(location.hostname), FAKE = LOCAL && Q.get('fake') === '1';
  const okId = s => typeof s === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(s), nickOk = s => typeof s === 'string' && /^[A-Za-z][A-Za-z' ]{0,23}$/.test(s) ? s : '';
  const VISIT = okId(Q.get('visit')) ? Q.get('visit') : null, WITH = okId(Q.get('with')) ? Q.get('with') : null;
  const PAL = 990001, GUEST_IDS = 700000, BEAT = 25000, STALE = 90000, TICK = 120, MAX_STATE = 900000;
  const O = TH.online = { mode: 'alone', uid: null, nick: '', db: null, guest: null, PAL, GAME_ID };
  const P = { house: u => 'cutesy/dollhouse/' + u, home: u => 'cutesy/home/' + u, visit: u => 'cutesy/visit/' + u, seats: 'cutesy/town/seat' };
  const site = g => new URL('../' + g + '/', location.href).href;
  const keep = () => FAKE ? '&fake=1' + (/^[A-Za-z0-9]{1,12}$/.test(Q.get('who') || '') ? '&who=' + Q.get('who') : '') : '';
  O.airTrip = U.fromTown && Q.get('trip') === 'korea' && !!(VISIT || WITH);     // a trip together from the town's Airport: back to town after
  if (LOCAL && FAKE) U.TOWN = site('cutesy-town') + '?fake=1&shared=1' + keep().replace('&fake=1', '');
  const say = t => U.say(t), mk = U.mk, now = () => Date.now() + (O.offset || 0), rev = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const ref = p => O.db.ref(p), once = p => ref(p).once('value').then(s => s.val());
  const myNick = () => { if (FAKE && nickOk(Q.get('nick'))) return Q.get('nick'); try { return nickOk((JSON.parse(localStorage.getItem('cutesy_town_card') || 'null') || {}).nick); } catch (e) { return ''; } };
  const likely = () => { try { return !!(VISIT || U.fromTown || FAKE || localStorage.getItem('cutesy_town_card')); } catch (e) { return !!(VISIT || U.fromTown); } };

  /* ---------- the database: the town's Firebase, or the pretend one on this PC ---------- */
  const addScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = () => ok(); s.onerror = () => no(new Error('load')); document.head.append(s); });
  let conn = null;
  O.connect = () => conn || (conn = (async () => {
    if (FAKE) {
      if (!self.CT || !self.CT.FakeStore) await addScript('../cutesy-town/js/fakedb.js');
      if (!self.CT.sharedStore) await addScript('../cutesy-town/js/fakeshare.js');
      const st = self.__dollFakeStore || (self.__dollFakeStore = self.CT.sharedStore(localStorage));
      let u = null; const w = Q.get('who');
      if (w && /^[A-Za-z0-9]{1,12}$/.test(w)) u = { uid: 'uFake' + w }; else try { u = JSON.parse(sessionStorage.getItem('town_fake_user') || 'null'); } catch (e) { /* none */ }
      if (!u || !okId(u.uid)) return null;
      const db = st.client({ uid: u.uid }); O.fakeClient = db; addEventListener('pagehide', () => db.disconnect());
      return { db, uid: u.uid, TS: self.CT.FAKE_TS };
    }
    await addScript('../cutesy-town/js/firebase_config.js');
    const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
    if (!self.firebase) for (const f of ['app', 'auth', 'database']) await addScript(SDK + 'firebase-' + f + '-compat.js');
    const cfg = self.FAMILY_GAMES_FIREBASE; if (!cfg || !self.firebase) return null;
    let app; try { app = firebase.app('cutesytown'); } catch (e) { app = firebase.initializeApp(cfg, 'cutesytown'); }   // the town's app name: the same sign-in
    const user = await new Promise(ok => { let off = null; off = app.auth().onAuthStateChanged(u => { if (off) off(); ok(u); }); setTimeout(() => ok(null), 7000); });
    if (!user) return null;
    return { db: app.database(), uid: user.uid, TS: firebase.database.ServerValue.TIMESTAMP };
  })().then(c => { if (c) { O.db = c.db; O.uid = c.uid; O.TS = c.TS; O.nick = myNick(); if (TH.names) TH.names.load(O.db); O.db.ref('.info/serverTimeOffset').once('value').then(s => { O.offset = s.val() || 0; }).catch(() => {}); } return c; }).catch(() => null));

  /* ---------- this tablet's link to the online house ----------
     online:meta = { uid, rev, img } in the house's own save: which online house this tablet follows, the version it last saw, and
     which stuffy pictures are already up. Start over and Load from file forget it (then she is asked again). */
  let meta = null, lastS = '', pushT = 0, pushing = false;
  const readMeta = async () => { try { const m = await TH.store.read('online:meta'); meta = m && m.uid === O.uid ? m : null; } catch (e) { meta = null; } };
  const writeMeta = () => TH.store.many([['online:meta', meta]]);
  // take the online house onto this tablet (this tablet's own house is kept as backup:device first)
  const takeOnline = async () => {
    const h = await once(P.house(O.uid)); if (!h || typeof h.s !== 'string') return false;
    let S = null; try { S = TH.cleanState(JSON.parse(h.s)); } catch (e) { S = null; } if (!S) return false;
    const puts = [], img = {}; for (const id in S.photo) { const d = (h.img || {})[id]; if (typeof d === 'string' && d.startsWith('data:image/png;base64,')) { puts.push(['img:' + id, d]); img[id] = 1; } }
    let old; try { old = await TH.store.read('state'); } catch (e) { old = undefined; }
    if (old !== undefined) puts.push(['backup:device', old]);
    meta = { uid: O.uid, rev: h.rev || '', img }; lastS = h.s;
    return TH.store.many([...puts, ['state', S], ['online:meta', meta]]);
  };
  // send this tablet's house up. Only while this tablet follows the online house and nobody else changed it meanwhile.
  const upload = async (force) => {
    const s = JSON.stringify(TH.pack()); if (s.length > MAX_STATE) { say('This house is too big to put online'); return false; }
    const nr = rev(), r = await ref(P.house(O.uid) + '/rev').transaction(cur => force || cur === (meta && meta.rev) || (!cur && !meta) ? nr : undefined);
    if (!r.committed) return false;
    meta = Object.assign({ img: {} }, meta, { uid: O.uid, rev: nr });
    await ref(P.house(O.uid)).update({ g: GAME_ID, n: O.nick || 'Friend', s, at: O.TS });
    const want = TH.S.photo || {};
    for (const id in want) if (!meta.img[id]) { const d = await TH.store.get('img:' + id); if (typeof d === 'string') { await ref(P.house(O.uid) + '/img/' + id).set(d); meta.img[id] = 1; } }
    for (const id in meta.img) if (!want[id]) { await ref(P.house(O.uid) + '/img/' + id).remove(); delete meta.img[id]; }
    await writeMeta(); lastS = s; return true;
  };
  const push = async () => {
    clearTimeout(pushT); pushT = 0; if (O.mode !== 'host' || !meta || O.paused || !TH.loaded || pushing) return;
    if (JSON.stringify(TH.pack()) === lastS) return; pushing = true;
    try { if (!await upload(false)) newer(); } catch (e) { /* offline: the next save tries again */ } pushing = false;
  };
  O.push = push;
  const schedule = () => { if (O.mode === 'host' && meta && !pushT) pushT = setTimeout(push, 4000); };
  { const set0 = TH.store.set; TH.store.set = (k, v) => { const r = set0(k, v); if (k === 'state') schedule(); return r; }; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) push(); });
  // somebody (another tablet) changed the online house: stop sending, offer to load it
  const newer = () => {
    if (O.paused) return; O.paused = true;
    const b = mk('button', 'netbtn', [mk('span', '', [], { text: 'Get my newer house' })], { type: 'button', id: 'newerhouse', on: async () => { b.disabled = true; if (await takeOnline()) location.reload(); else { b.disabled = false; say('That did not work'); } } });
    document.body.append(b); say('Your house changed on another tablet');
  };

  /* ---------- the first signed-in visits: put the house online, or pick which house to keep ---------- */
  const hold = (label, sec, done, cls = '') => {
    const bar = mk('i', 'fill'), b = mk('button', 'hold ' + cls, [bar, mk('span', '', [], { text: label })], { type: 'button' }); let t0 = 0, id = 0;
    const stop = () => { clearInterval(id); id = 0; bar.style.width = '0'; };
    b.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); clearInterval(id); id = setInterval(() => { const k = (performance.now() - t0) / 1000 / sec; bar.style.width = Math.min(100, k * 100) + '%'; if (k >= 1) { stop(); done(); } }, 40); });
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop); return b;
  };
  const wide = (icon, text, on, extra = {}) => mk('button', 'wide' + (extra.cls ? ' ' + extra.cls : ''), [U.icon(icon), mk('span', '', [], { text })], Object.assign({ type: 'button', on }, extra.at || {}));
  O.offerMove = () => {
    let saved = false;
    const go = wide('ok', 'Put my house online', async () => { if (!saved) return say('Save a copy to a file first'); go.disabled = true; await O.moveOnline(); });
    go.classList.add('off');
    const file = wide('file', 'Save a copy to a file', async () => { await U.save(); saved = true; go.classList.remove('off'); }, { at: { native: 1 } });
    U.open('Put my house online?', [mk('div', 'col', [mk('p', 'tiny', [], { text: 'Then friends can visit it, and it stays safe if this tablet breaks. First save a copy to a file, just in case.' }), file, go,
      wide('x', 'Not now', () => { TH.store.many([['online:later', Date.now()]]); U.close(); })])], { small: 1 });
  };
  O.moveOnline = async () => {
    try {
      await TH.saveNow(); meta = null;
      if (!await upload(false)) { say('Your house is already online'); O.mode = 'ask'; return O.askUse(); }
      O.mode = 'host'; U.close(); say('Your house is online!'); TH.audio.play('yay'); O.host();
    } catch (e) { say('That did not work. Try again later.'); }
  };
  // an online house already exists, and this tablet never followed it (a new tablet, or after Start over / Load from file)
  O.askUse = () => {
    U.open('Your house is online', [mk('div', 'col', [mk('p', 'tiny', [], { text: 'This tablet has a house of its own too. Which house do you want here? This tablet\'s house is kept as a backup either way.' }),
      wide('home', 'Use my online house', async () => { if (await takeOnline()) location.reload(); else say('That did not work'); }),
      hold('Grown-ups: put THIS tablet\'s house online instead (hold 3 seconds)', 3, async () => {
        try { const h = await once(P.house(O.uid)); if (h) await TH.store.many([['backup:online', h]]); await TH.saveNow(); meta = null; await upload(true); O.mode = 'host'; U.close(); say('This house is online now'); O.host(); } catch (e) { say('That did not work'); }
      }),
      wide('x', 'Not now', () => U.close())])], { small: 1 });
  };

  /* ---------- start-up ---------- */
  O.start = async boot => {
    if (VISIT) return guest(boot);
    let c = null;
    if (likely()) c = await Promise.race([O.connect(), TH.wait(3000).then(() => 'late')]);
    let want = null;
    if (c && c !== 'late') { try { await TH.store.open(); want = await decide(false); } catch (e) { want = null; } }
    await boot();
    if (c === 'late') { c = await O.connect(); if (c) try { want = await decide(true); } catch (e) { want = null; } }
    if (!c) return;
    decorate();
    if (want === 'offer') { let later = 0; try { later = await TH.store.read('online:later') || 0; } catch (e) { later = 0; } if (Date.now() - later > 20 * 3600 * 1000) O.offerMove(); }
    else if (want === 'ask') O.askUse();
    if (O.mode === 'host' || O.mode === 'offer' || O.mode === 'ask') O.host();
  };
  // which online state is she in? late = the house is already on screen (then a newer online house is offered, not loaded)
  const decide = async late => {
    if (!O.uid) return null; await readMeta();
    const h = await once(P.house(O.uid) + '/g'); O.houseG = h || null;
    if (h && h !== GAME_ID) { O.mode = 'other'; return null; }                   // her online house is the other dollhouse
    if (!h) { O.mode = 'offer'; return 'offer'; }
    if (!meta) { O.mode = 'ask'; return 'ask'; }
    const r = await once(P.house(O.uid) + '/rev');
    if (r !== meta.rev) { if (late) { O.mode = 'host'; newer(); return null; } await takeOnline(); }
    else { const s = await once(P.house(O.uid) + '/s'); lastS = typeof s === 'string' ? s : ''; }
    O.mode = 'host'; return null;
  };

  /* ---------- the buttons: Visit a friend, the visiting chip, Send guest home ---------- */
  let decorated = false;
  const decorate = () => {
    if (decorated || !TH.loaded || !O.uid) return; decorated = true;
    const tools = document.getElementById('tools'), gear = tools.querySelector('[aria-label="Settings"]');
    const v = U.btn('hand', 'Visit a friend', () => O.friends(), 'house'); v.id = 'visitbtn';
    tools.insertBefore(v, gear || null);
    if (O.mode === 'guest') {
      for (const l of ['Stuffies', 'Creatures', 'Boxes', 'Settings']) { const b = tools.querySelector('[aria-label="' + l + '"]'); if (b) b.hidden = true; }
      document.body.append(mk('div', 'netchip', [mk('span', '', [], { text: 'Visiting ' + (O.ownerNick || 'a friend') + '\'s house' })], { id: 'visitchip' }));
      if (!U.fromTown) document.body.append(mk('button', 'totown', [U.icon('home', 40, 40, 1.15), mk('span', '', [], { text: 'My house' })], { type: 'button', id: 'tomine', 'aria-label': 'My house', on: () => O.goMine() }));
    }
  };
  O.decorate = decorate;
  // friends who are on now and have a house to visit: in town (their seat), or in their own dollhouse (cutesy/home)
  O.list = async () => {
    const t = now(), seats = await once(P.seats).catch(() => null) || {}, homes = await once('cutesy/home').catch(() => null) || {}, m = new Map();
    for (const k in seats) { const s = seats[k]; if (s && okId(s.u) && t - (+s.at || 0) < STALE) m.set(s.u, { u: s.u, n: nickOk(s.n) || 'Friend', where: 'town' }); }
    for (const u in homes) { const h = homes[u]; if (h && okId(u) && t - (+h.at || 0) < STALE && GAMES[h.g]) m.set(u, { u, n: nickOk(h.n) || (m.get(u) || {}).n || 'Friend', where: 'home', g: h.g }); }
    m.delete(O.uid); if (VISIT) m.delete(VISIT);
    const out = [];
    for (const f of m.values()) { if (!f.g) { const g = await once(P.house(f.u) + '/g').catch(() => null); if (!GAMES[g]) continue; f.g = g; } out.push(f); }
    if (TH.names) { await TH.names.ready(); out.forEach(f => { f.n = TH.shown(f.u, f.n); }); }   // a name Mike set wins (names.js)
    return out.slice(0, 5);
  };
  O.friends = async () => {
    U.open('Visit a friend', [mk('p', 'tiny', [], { text: 'Looking for friends...' })], { small: 1 });
    let list = []; try { list = await O.list(); } catch (e) { list = []; }
    const rows = list.map(f => wide('home', f.n + '\'s house', () => O.visit(f), { at: { 'data-u': f.u } }));
    const off = O.mode === 'offer' ? [wide('ok', 'Put my house online', () => O.offerMove())] : [];
    U.open('Visit a friend', [mk('div', 'col', [...(rows.length ? rows : [mk('p', 'tiny', [], { text: 'No friends are playing right now. When a friend is in town or in her dollhouse, she shows up here.' })]), ...off])], { small: 1 });
  };
  O.visit = async f => { if (!f || !okId(f.u) || !GAMES[f.g]) return; TH.audio.play('door'); await O.leave(); U.goTo(site(f.g) + '?visit=' + f.u + (U.fromTown ? '&from=town' : '') + keep()); };
  O.goMine = async () => { await O.leave(); const g = (O.uid && await once(P.house(O.uid) + '/g').catch(() => null)) || GAME_ID; U.goTo(site(GAMES[g] ? g : GAME_ID) + (U.fromTown ? '?from=town' + keep() : (keep() ? '?' + keep().slice(1) : ''))); };
  { const t0 = U.toTown; U.toTown = async () => { await O.leave(); return t0(); }; }
  // leaving this page: a guest says goodbye (her moves are thrown away), an owner sends her house up first
  O.leave = async () => {
    try {
      if (O.mode === 'guest' && O.db) { stopSync(); await Promise.race([Promise.all([ref(P.visit(VISIT) + '/gx').remove(), ref(P.visit(VISIT) + '/guest').remove()]), TH.wait(1500)]); }
      else if (O.mode === 'host') { await TH.saveNow(); await Promise.race([push(), TH.wait(1500)]); }
    } catch (e) { /* go anyway */ }
  };

  /* ---------- the guest's character: the same girl drawing, in her own clothes ---------- */
  const girl0 = TH.kinds.girl;
  TH.kinds.pal = Object.assign({}, girl0, { draw: (c, it, t) => TH.girl(c, O.mode === 'guest' ? TH.S.me.style : (O.palStyle || TH.cleanStyle({})), it.r, t) });
  { const f0 = TH.feet, n0 = TH.charName; TH.feet = it => it.ck === 'pal' ? f0({ ck: 'girl' }) : f0(it);
    TH.charName = it => it.ck === 'pal' ? (O.mode === 'guest' ? TH.S.me.name : (O.guest && O.guest.n) || 'Friend') : it.ck === 'girl' && O.mode === 'guest' ? O.ownerNick || 'Friend' : n0(it); }
  const styleOf = s => { try { return TH.cleanStyle(typeof s === 'string' ? JSON.parse(s) : s); } catch (e) { return TH.cleanStyle({}); } };

  /* ---------- seeing each other play: the moves of things, both ways ----------
     Each side sends only what ITS player moved: what her finger holds, what changed while she was touching the screen, and her own
     character (with whatever it carries). A thing the other player moved last is hers until this player touches it. */
  const FIELDS = ['t', 'ck', 'cid', 'v', 'c', 'on', 's', 'x', 'y', 'k', 'q', 'cooked', 'cont', 'own', 'hol'];
  const shareable = it => !it.prop && !it.stock && it.k !== 'mouth';
  const prop = it => { const Pa = it.p && items.get(it.p); return Pa && (Pa.prop || Pa.stock) ? Pa : null; };
  const slimNet = it => { const q = TH.slim(it), Pa = prop(it); if (Pa) { delete q.p; q.pp = [Pa.t, Math.round(Pa.x), Math.round(Pa.y)]; } return q; };
  const keyOf = it => JSON.stringify(slimNet(it));
  const Y = O.sync = { on: false, known: new Map(), them: new Set(), lastInput: 0, timer: 0 };
  const pre = O.pre = new Map();   // owner's side: what each thing the guest touched looked like before (null = the guest made it)
  for (const n of ['pointerdown', 'pointermove']) addEventListener(n, () => { Y.lastInput = Date.now(); }, true);
  { const tap0 = TH.tap; TH.tap = it => { if (Y.on && it) { Y.them.delete(it.i); Y.lastInput = Date.now(); } return tap0(it); }; }
  const mineChar = it => { const r = TH.root(it); return r.i === Y.mine || (Y.side === 'o' && TH.isChar(r) && r.i !== PAL && !Y.them.has(r.i)); };
  const startSync = side => {
    const v = P.visit(VISIT || O.uid); Y.side = side; Y.on = true; Y.known.clear(); Y.them.clear();
    Y.mine = side === 'g' ? PAL : (TH.find(i => i.ck === 'girl') || {}).i; Y.peer = side === 'g' ? (TH.find(i => i.ck === 'girl') || {}).i : PAL;
    for (const it of items.values()) if (shareable(it)) Y.known.set(it.i, keyOf(it));
    if (side === 'g') Y.known.delete(PAL);   // the owner learns where the guest's girl is at once
    Y.out = ref(v + '/' + side + 'x'); Y.in = ref(v + '/' + (side === 'g' ? 'o' : 'g') + 'x');
    Y.onIn = sn => { const id = +sn.key; let q; try { q = JSON.parse(sn.val()); } catch (e) { return; } if (Number.isInteger(id) && id > 0) apply(id, q); };
    Y.in.on('child_added', Y.onIn); Y.in.on('child_changed', Y.onIn);
    clearInterval(Y.timer); Y.timer = setInterval(tick, TICK);
  };
  const stopSync = () => { if (!Y.on) return; Y.on = false; clearInterval(Y.timer); try { Y.in.off('child_added', Y.onIn); Y.in.off('child_changed', Y.onIn); } catch (e) { /* gone */ } };
  O.startSync = startSync; O.stopSync = stopSync;
  const notePre = (id, it) => { if (Y.side === 'o' && !pre.has(id)) pre.set(id, it ? JSON.parse(JSON.stringify(TH.slim(it))) : null); };
  const legal = q => q && typeof q === 'object' && typeof q.t === 'string' && (q.t === 'char' ? Object.prototype.hasOwnProperty.call(TH.kinds, q.ck) && (q.ck !== 'crit' || TH.S.crit[q.cid]) && (q.ck !== 'photo' || TH.S.photo[q.cid])
    : Object.prototype.hasOwnProperty.call(TH.defs, q.t) && (!TH.goodItem || TH.goodItem(q.t, q.v))) && typeof q.s === 'string' && Number.isFinite(q.x) && Number.isFinite(q.y);
  const apply = (id, q) => {
    let it = items.get(id);
    if (q === 0) { if (it && !it.r.drag) { notePre(id, it); TH.remove(it); } Y.known.delete(id); Y.them.add(id); return; }
    if (!legal(q) || (it && it.r.drag) || (Y.side === 'g' && id === PAL) || (Y.side === 'o' && id === Y.mine && q.ck !== 'girl')) return;
    notePre(id, it);
    if (!it) { it = TH.add(q.t, { i: id }); TH.S.next = Math.max(TH.S.next - 1, 1); }
    if (id === PAL) it.net = 1;
    for (const f of FIELDS) if (q[f] !== undefined && q[f] !== null) it[f] = q[f]; else delete it[f];
    let p = q.p;
    if (q.pp) { const m = TH.find(o => (o.prop || o.stock) && o.t === q.pp[0] && o.s === q.s && Math.abs(o.x - q.pp[1]) < 4 && Math.abs(o.y - q.pp[2]) < 4); p = m ? m.i : undefined; }
    if (p !== undefined && (!items.has(p) || p === id)) p = undefined;
    if (p === undefined) { delete it.p; if (q.p !== undefined || q.pp) { delete it.k; delete it.q; if (Array.isArray(q.w)) { it.x = +q.w[0] || it.x; it.y = +q.w[1] || it.y; } } } else it.p = p;
    it.r.dx = it.r.dy = 0; it.r.vy = 0;
    Y.known.set(id, keyOf(it)); Y.them.add(id);
  };
  O.apply = apply;
  const tick = () => {
    if (!Y.on) return;
    const t = Date.now(), active = t - Y.lastInput < 1500 || [...TH.ptr.values()].some(p => p.drag), out = {}, seen = new Set(); let n = 0;
    for (const it of items.values()) {
      if (!shareable(it)) continue; seen.add(it.i);
      const k = keyOf(it); if (Y.known.get(it.i) === k) continue;
      Y.known.set(it.i, k);
      if (!(it.r.drag || mineChar(it) || (active && !Y.them.has(it.i) && it.i !== Y.peer))) continue;
      Y.them.delete(it.i); if (Y.side === 'o' && pre.get(it.i)) pre.delete(it.i);   // the owner moved it herself: hers again
      const q = slimNet(it), w = TH.worldPos(it); q.w = [Math.round(w.x * 10) / 10, Math.round(w.y * 10) / 10];
      out[it.i] = JSON.stringify(q); n++;
    }
    for (const id of [...Y.known.keys()]) if (!seen.has(id)) { Y.known.delete(id); if (active && !Y.them.has(id) && id !== Y.peer) { out[id] = '0'; n++; if (Y.side === 'o') pre.delete(id); } }
    if (n) Y.out.update(out).catch(() => {});
    if (Y.side === 'g') { const l = JSON.stringify(TH.S.me.style); if (l !== Y.lastL) { Y.lastL = l; ref(P.visit(VISIT) + '/guest/l').set(l).catch(() => {}); } }
  };
  O.tick = tick;
  // owner's side: the save never holds what the guest did
  { const pack0 = TH.pack; TH.pack = () => {
    const o = pack0(); if (!pre.size && !items.has(PAL)) return o;
    const by = new Map(o.items.map(q => [q.i, q])); by.delete(PAL);
    for (const [id, snap] of pre) { if (snap) by.set(id, Object.assign({}, snap)); else by.delete(id); }
    o.items = [...by.values()]; for (const q of o.items) if (q.p && !by.has(q.p)) { delete q.p; delete q.k; delete q.q; q.y = Math.min(q.y, -10); }
    return o;
  }; }
  // when the guest goes home: everything she moved goes back, everything she brought goes away
  O.restore = () => {
    const pal = items.get(PAL); if (pal) TH.remove(pal);
    for (const [id, snap] of pre) {
      let it = items.get(id);
      if (!snap) { if (it) TH.remove(it); continue; }
      if (!it) { it = TH.add(snap.t, { i: id }); TH.S.next = Math.max(TH.S.next - 1, 1); }
      for (const f of FIELDS) if (snap[f] !== undefined) it[f] = snap[f]; else delete it[f];
      if (snap.p !== undefined && items.has(snap.p)) it.p = snap.p; else { delete it.p; if (snap.p !== undefined) { delete it.k; delete it.q; } }
      it.r.dx = it.r.dy = 0;
    }
    pre.clear(); TH.S.next = Math.max(TH.S.next, ...[...items.keys()].filter(i => i < GUEST_IDS).map(i => i + 1));
    TH.save();
  };

  /* ---------- the owner: in her own house, signed in ---------- */
  let hostOn = false, beat = 0;
  O.host = () => {
    if (hostOn || !O.db || O.mode === 'other') return; hostOn = true;
    const v = P.visit(O.uid), home = ref(P.home(O.uid)), host = ref(v + '/host');
    const up = () => { home.set({ n: O.nick || 'Friend', g: GAME_ID, at: O.TS }).catch(() => {}); host.set({ at: O.TS, g: GAME_ID, n: O.nick || 'Friend' }).catch(() => {}); };
    home.onDisconnect().remove(); host.onDisconnect().remove(); up();
    clearInterval(beat); beat = setInterval(() => { up(); const g = O.guest; if (g && now() - g.at > STALE) ref(v + '/guest').remove().catch(() => {}); }, BEAT);
    ref(v + '/guest').on('value', sn => onGuest(sn.val()));
    ref(v + '/ans').on('value', sn => { const a = sn.val(); if (a && O.guest && a.at > (O.tripAt || 0)) say(a.yes ? O.guest.n + ' is coming along!' : O.guest.n + ' is staying here'); });
    decorate();
  };
  const onGuest = async g => {
    const v = P.visit(O.uid), fresh = g && okId(g.u) && g.u !== O.uid && now() - (+g.at || 0) < STALE;
    if (fresh && (!O.guest || O.guest.u !== g.u)) {
      if (O.guest) endVisit();
      if (TH.names) await TH.names.ready();
      O.guest = { u: g.u, n: (TH.shown || ((u, n) => n))(g.u, nickOk(g.n) || 'Friend'), at: +g.at || now() }; O.palStyle = styleOf(g.l);
      await TH.saveNow();
      await ref(v).update({ ox: null, bye: null, trip: null, ans: null });
      await ref(v + '/live').set({ s: JSON.stringify(TH.pack()), at: O.TS });
      startSync('o'); say(O.guest.n + ' is visiting!'); TH.audio.play('door'); sendBtn(true);
    } else if (fresh) { O.guest.at = +g.at || O.guest.at; O.palStyle = styleOf(g.l); }
    else if (O.guest) endVisit();
  };
  const endVisit = () => {
    const g = O.guest; O.guest = null; stopSync(); O.restore(); sendBtn(false);
    ref(P.visit(O.uid)).update({ ox: null, gx: null, live: null, bye: null, trip: null, ans: null }).catch(() => {});
    if (g) say(g.n + ' went home. Your house is just how you left it.');
  };
  O.endVisit = endVisit;
  const sendBtn = on => {
    let b = document.getElementById('sendhome');
    if (!on) { if (b) b.remove(); const c = document.getElementById('visitchip'); if (c) c.remove(); return; }
    if (!b) { b = mk('button', 'netbtn', [U.icon('home', 34, 34, 1), mk('span', '', [], { text: 'Send guest home' })], { type: 'button', id: 'sendhome', on: () => O.askBye() }); document.body.append(b); }
    if (!document.getElementById('visitchip')) document.body.append(mk('div', 'netchip', [mk('span', '', [], { text: O.guest.n + ' is visiting' })], { id: 'visitchip' }));
  };
  O.askBye = () => { if (!O.guest) return; const n = O.guest.n;
    U.open('Say bye to ' + n + '?', [mk('div', 'col', [wide('ok', 'Bye-bye, see you soon!', () => { U.close(); O.sendHome(); }), wide('x', 'Keep playing', () => U.close())])], { small: 1 }); };
  O.sendHome = () => {
    if (!O.guest) return; const u = O.guest.u, v = P.visit(O.uid);
    ref(v + '/bye').set(O.TS).catch(() => {});
    setTimeout(() => { if (O.guest && O.guest.u === u) ref(v + '/guest').remove().catch(() => {}); }, 6000);   // still here: the owner clears the note
  };
  // the Korea flight: the owner takes the plane, the guest is asked to come along
  { const enter0 = TH.shop.enter; TH.shop.enter = (name, friends) => {
    if (name === 'plane' && O.mode !== 'guest' && O.guest) { O.tripAt = now(); ref(P.visit(O.uid) + '/trip').set({ at: O.TS, go: 'korea' }).catch(() => {}); }
    return enter0(name, friends);
  }; }
  { const home0 = TH.shop.home; TH.shop.home = async () => { const was = TH.scene; await home0(); if (O.airTrip && (was === 'korea' || was === 'plane') && TH.scene === 'home') { say('Back to town!'); setTimeout(() => U.toTown(), 1800); } }; }

  /* ---------- the guest: in a friend's house ---------- */
  const memStore = () => { const m = new Map(); return { open: async () => false, ok: () => false, read: async k => m.get(k), get: async k => m.get(k), many: async puts => { for (const [k, v] of puts) m.set(k, v); return false; },
    set: async (k, v) => { m.set(k, v); return false; }, del: async k => { m.delete(k); }, wipe: async () => { m.clear(); }, mem: m }; };
  const splashNote = (text, btn) => {
    const s = document.getElementById('splash'); if (!s) return; let p = document.getElementById('visitnote');
    if (!p) { p = mk('p', 'visitnote', [], { id: 'visitnote' }); s.append(p); } p.textContent = text;
    if (btn) { const play = document.getElementById('play'); if (play) play.hidden = true; s.append(mk('button', '', [], { type: 'button', id: 'visitback', text: U.fromTown ? 'Back to town' : 'Go home', on: () => U.fromTown ? U.goTo(U.TOWN) : U.goTo(site(GAME_ID) + (keep() ? '?' + keep().slice(1) : '')) })); }
  };
  const failVisit = t => { O.mode = 'failed'; splashNote(t, true); document.body.dataset.ready = 'visitfail'; };
  const guest = async boot => {
    O.mode = 'guest'; document.body.classList.add('visiting');
    // her own look from her own house on this tablet (only read, never written), then this tablet's saves are left alone
    let style = null; try { await TH.store.open(); const raw = await TH.store.read('state'); if (raw && raw.me) style = TH.cleanStyle(raw.me.style); } catch (e) { style = null; }
    TH.store = memStore();
    splashNote('Going to a friend\'s house...');
    const c = await O.connect();
    if (!c) return failVisit('Sign in to Cutesy Town first, then come back.');
    if (O.uid === VISIT) { Q.delete('visit'); return U.goTo(location.pathname + (Q.toString() ? '?' + Q : '')); }
    const v = P.visit(VISIT), me = { u: O.uid, n: O.nick || 'Friend', l: '', at: O.TS };
    let host = null, live = null, knock = 0;
    try {
      if (!style) { const s = await once(P.house(O.uid) + '/s').catch(() => null); try { style = s ? TH.cleanStyle(JSON.parse(s).me.style) : null; } catch (e) { style = null; } }
      style = style || TH.cleanStyle({ outfit: 'dress', outC: TH.CLOTHC[5], hat: 'none' }); me.l = JSON.stringify(style); Y.lastL = me.l;
      const r = await ref(v + '/guest').transaction(cur => !cur || cur.u === O.uid || Date.now() - (+cur.at || 0) > 120000 ? me : undefined);
      if (!r.committed) return failVisit('Someone is visiting already. Try again soon!');
      ref(v + '/guest').onDisconnect().remove(); ref(v + '/gx').onDisconnect().remove();
      knock = now();
      // which house: the owner's live house if she is in it (or on her way, for a trip together), else her saved house
      host = await once(v + '/host');
      const waitFor = async (f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const x = await f(); if (x) return x; await TH.wait(300); } return null; };
      if (!host && Q.get('trip') === 'korea') host = await waitFor(() => once(v + '/host'), 12000);
      if (host && now() - (+host.at || 0) < STALE) live = await waitFor(async () => { const l = await once(v + '/live'); return l && typeof l.s === 'string' && +l.at >= knock - 5000 ? l : null; }, 8000);
      const h = await once(P.house(VISIT) + '/g').then(g => ({ g })).catch(() => ({}));
      const g = (host && GAMES[host.g] && host.g) || (GAMES[h.g] && h.g) || GAME_ID;
      if (g !== GAME_ID) { await ref(v + '/guest').remove().catch(() => {}); return U.goTo(site(g) + location.search); }   // her house is the other dollhouse
      const src = live ? live.s : await once(P.house(VISIT) + '/s');
      if (typeof src !== 'string') { await ref(v + '/guest').remove().catch(() => {}); return failVisit('This house is not online yet.'); }
      let S = null; try { S = TH.cleanState(JSON.parse(src)); } catch (e) { S = null; }
      if (!S) { await ref(v + '/guest').remove().catch(() => {}); return failVisit('This house could not be opened.'); }
      const img = await once(P.house(VISIT) + '/img').catch(() => null) || {};
      for (const id in S.photo) if (typeof img[id] === 'string' && img[id].startsWith('data:image/png;base64,')) TH.store.mem.set('img:' + id, img[id]);
      TH.store.mem.set('state', S);
      O.ownerStyle = S.me.style; O.ownerNick = nickOk(host && host.n) || nickOk(await once(P.house(VISIT) + '/n').catch(() => '')) || 'Friend';
      if (TH.names) { await TH.names.ready(); O.ownerNick = TH.shown(VISIT, O.ownerNick); }
      splashNote('Visiting ' + O.ownerNick + '\'s house');
    } catch (e) { return failVisit(/permission|denied/i.test(String(e && (e.code || e.message))) ? 'This account is not on the town list yet.' : 'Could not reach your friend\'s house. Try again soon!'); }
    // the owner's girl is drawn in the owner's clothes; "me" (the closet, the trips) is the guest
    TH.kinds.girl = Object.assign({}, girl0, { draw: (c, it, t) => TH.girl(c, O.ownerStyle, it.r, t) });
    await boot();
    TH.S.me = { name: (TH.shown ? TH.shown(O.uid, O.nick) : O.nick) || 'Me', style }; TH.S.next = Math.max(TH.S.next, GUEST_IDS);
    const pal = TH.add('char', { i: PAL, ck: 'pal', x: 640, y: -14 }); pal.net = 1; pal.r.happyT = 2; pal.r.hop = .5;
    TH.girlIt = () => items.get(PAL);
    startSync('g'); decorate();
    // the owner says bye, or takes the plane, or leaves, or comes back
    ref(v + '/bye').on('value', sn => { const b = sn.val(); if (b && +b > knock - 2000) byeBye(); });
    ref(v + '/trip').on('value', sn => { const tr = sn.val(); if (tr && +tr.at > knock - 2000 && TH.scene === 'home') O.askTrip(); });
    let hostSeen = !!live;
    ref(v + '/host').on('value', sn => { const hs = sn.val(); if (!hs) { if (hostSeen) say(O.ownerNick + ' went out. You can keep playing here.'); hostSeen = false; } else if (!hostSeen && +hs.at > knock) { hostSeen = true; stopSync(); location.reload(); } });
    clearInterval(beat); beat = setInterval(() => ref(v + '/guest/at').set(O.TS).catch(() => {}), BEAT);
  };
  const byeBye = async () => { if (O.bye) return; O.bye = true; U.open('Thanks for coming!', [mk('p', 'tiny', [], { text: 'It is time to go home. See you soon!' })], { small: 1, noClose: 1 }); TH.audio.play('hearts'); await TH.wait(2600); if (U.fromTown) U.toTown(); else O.goMine(); };
  O.askTrip = () => {
    U.open('Come along to Korea?', [mk('div', 'col', [mk('p', 'tiny', [], { text: (O.ownerNick || 'Your friend') + ' is taking the plane to Korea.' }),
      wide('ok', 'Yes, let\'s fly!', () => { ref(P.visit(VISIT) + '/ans').set({ at: O.TS, yes: 1 }).catch(() => {}); U.close(); if (TH.scene === 'home') TH.shop.enter('plane', []); }),
      wide('x', 'Not now', () => { ref(P.visit(VISIT) + '/ans').set({ at: O.TS, yes: 0 }).catch(() => {}); U.close(); })])], { small: 1 });
  };
  // a guest's map: trips go with the owner
  { const map0 = U.map; U.map = () => { if (O.mode === 'guest') { TH.audio.play('tap'); return say('Ask ' + (O.ownerNick || 'your friend') + ' to take you on a trip!'); } return map0(); }; }
})();
