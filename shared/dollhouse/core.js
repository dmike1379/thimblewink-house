/* The dollhouse engine (family-shared/dollhouse/, copied into each house's shared/dollhouse/ by tools/sync.py; never edit a copy).
   This file: shared helpers: drawing, colours, random, local save.
   Each house supplies, before this file: js/name.js = self.GAME { NAME, SAVE_ID, SHORT (optional) }.
   SAVE_ID is the browser database the house lives in: it never changes once a child has played.
   After holidays.js a house may load its own files (js/house.js: first day, splash, roof and map pictures; js/designs.js: new things).
   How a new dollhouse-style game is made: family-shared README, "A new dollhouse". */
'use strict';
const TH = { NAME: GAME.NAME };
(() => {
  const hex = h => h.length === 4 ? hex('#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]) : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const memo = new Map();
  TH.mix = (a, b, t) => {
    const k = a + b + t; let v = memo.get(k);
    if (!v) { const A = hex(a), B = hex(b); v = '#' + A.map((n, i) => Math.round(n + (B[i] - n) * t).toString(16).padStart(2, '0')).join(''); memo.set(k, v); }
    return v;
  };
  TH.ink = c => TH.mix(c, '#6b3f5e', .52);          // every outline is its own fill mixed with plum: the house look
  TH.lite = (c, t = .4) => TH.mix(c, '#ffffff', t);
  TH.dark = (c, t = .2) => TH.mix(c, '#6b3f5e', t);
  TH.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  TH.rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  TH.pick = a => a[Math.floor(Math.random() * a.length)];
  TH.FONT = "ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Varela Round', 'Segoe UI', Roboto, sans-serif";

  /* ---- path + paint helpers ---- */
  TH.rr = (c, x, y, w, h, r) => {
    let [a, b, d, e] = Array.isArray(r) ? r : [r, r, r, r];
    const m = Math.min(w, h) / 2; a = Math.min(a, m); b = Math.min(b, m); d = Math.min(d, m); e = Math.min(e, m);
    c.beginPath(); c.moveTo(x + a, y); c.lineTo(x + w - b, y); c.quadraticCurveTo(x + w, y, x + w, y + b);
    c.lineTo(x + w, y + h - d); c.quadraticCurveTo(x + w, y + h, x + w - d, y + h); c.lineTo(x + e, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - e); c.lineTo(x, y + a); c.quadraticCurveTo(x, y, x + a, y); c.closePath();
  };
  TH.el = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, 6.2832); };
  // soft vertical shading + tinted outline on the current path
  TH.paint = (c, col, y0, y1, lw = 2.4, o = {}) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, TH.lite(col, .38)); g.addColorStop(.5, col); g.addColorStop(1, TH.dark(col, .13));
    c.fillStyle = g; c.fill();
    if (lw) { c.strokeStyle = o.ink || TH.ink(col); c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  };
  TH.box = (c, x, y, w, h, r, col, lw) => { TH.rr(c, x, y, w, h, r); TH.paint(c, col, y, y + h, lw); };
  TH.ball = (c, x, y, rx, ry, col, lw, rot) => { TH.el(c, x, y, rx, ry, rot); TH.paint(c, col, y - ry, y + ry, lw); };
  TH.line = (c, pts, col, lw = 2.4) => {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    else if (pts.length === 8) c.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
    else for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke();
  };
  TH.shine = (c, x, y, w, h, rot = -.5, a = .6) => { TH.el(c, x, y, w, h, rot); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); };
  TH.heart = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.1, x, y - s * .35); c.bezierCurveTo(x + s * .8, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); c.closePath(); };
  TH.star = (c, x, y, r, n = 5, k = .52, rot = 0) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + rot + i * Math.PI / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
  TH.flower = (c, x, y, r, col, mid = '#ffe08a') => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; TH.el(c, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5); c.fillStyle = col; c.fill(); } TH.el(c, x, y, r * .38); c.fillStyle = mid; c.fill(); };
  // the little sleepy blush face that lives on furniture and food
  TH.face = (c, x, y, s = 1, mood = 'happy', col = '#6b3f5e') => {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(255,120,150,.38)'; TH.el(c, -13, 5, 4.6, 3); c.fill(); TH.el(c, 13, 5, 4.6, 3); c.fill();
    c.fillStyle = c.strokeStyle = col; c.lineWidth = 2.2; c.lineCap = 'round';
    if (mood === 'sleep') { for (const q of [-8, 8]) { c.beginPath(); c.arc(q, -1, 3.4, .25, 2.9); c.stroke(); } }
    else for (const q of [-8, 8]) { TH.el(c, q, 0, 2.4, 3); c.fill(); }
    c.beginPath(); if (mood === 'o') { c.ellipse(0, 6, 2.4, 3, 0, 0, 6.3); c.fill(); } else { c.arc(0, 3, 3.4, .35, 2.8); c.stroke(); }
    c.restore();
  };
  TH.canvas = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; };

  /* ---- IndexedDB key/value (falls back to memory if the browser blocks it) ---- */
  let db = null; const mem = new Map();
  TH.store = {
    open: () => new Promise(ok => {
      try {
        const q = indexedDB.open(GAME.SAVE_ID, 1);
        q.onupgradeneeded = () => q.result.createObjectStore('kv');
        q.onsuccess = () => { db = q.result; ok(true); };
        q.onerror = q.onblocked = () => ok(false);
      } catch (e) { ok(false); }
    }),
    ok: () => !!db,
    // read() fails loudly, so a hiccup is never mistaken for "no save yet"
    read: k => new Promise((ok, no) => { if (!db) return ok(mem.get(k)); try { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); } catch (e) { no(e); } }),
    // several changes in one go: either all of them happen or none
    many: (puts, keep) => new Promise(ok => { if (!db) { for (const [k, v] of puts) mem.set(k, v); return ok(false); } try { const t = db.transaction('kv', 'readwrite'), o = t.objectStore('kv'); const go = () => { for (const [k, v] of puts) o.put(v, k); }; if (keep) { const r = o.getAllKeys(); r.onsuccess = () => { for (const k of r.result) if (!keep(k)) o.delete(k); go(); }; } else go(); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); } catch (e) { ok(false); } }),
    get: k => new Promise(ok => {
      if (!db) return ok(mem.get(k));
      const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(undefined);
    }),
    set: (k, v) => new Promise(ok => {
      if (!db) { mem.set(k, v); return ok(false); }
      try { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); } catch (e) { ok(false); }
    }),
    del: k => new Promise(ok => { mem.delete(k); if (!db) return ok(); const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = t.onerror = () => ok(); }),
    wipe: () => new Promise(ok => { mem.clear(); if (!db) return ok(); const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').clear(); t.oncomplete = t.onerror = () => ok(); })
  };
})();
