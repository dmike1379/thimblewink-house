/* Camera and fingers. Every finger is independent: one can carry something while another scrolls the house. */
'use strict';
(() => {
  const { clamp } = TH; const cv = document.getElementById('world'), ctx = cv.getContext('2d', { alpha: false });
  const V = TH.view = { s: 1, cx: 570, cy: -150, vy: 0, goal: null, w: 0, h: 0 }, ptr = new Map(); TH.ptr = ptr;
  V.resize = () => {
    const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); V.w = w; V.h = h; V.dpr = dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const res = clamp(Math.ceil(Math.max(w / 1140, h / 820) * dpr * 4) / 4, 1, 2.5); if (res !== TH.bgRes) { TH.bgRes = res; TH.clearRooms(); TH.spriteRes = clamp(res * 1.15, 1.5, 3); TH.clearSprites(); }
  };
  const scale = () => { const p = TH.place(); return p ? Math.min(V.w / p.vw, V.h / p.vh) : Math.min(V.w / 1140, V.h / 385); };
  V.rect = () => { V.s = scale(); const hw = V.w / 2 / V.s, hh = V.h / 2 / V.s; return { x0: V.cx - hw, x1: V.cx + hw, y0: V.cy - hh, y1: V.cy + hh }; };
  V.toWorld = (x, y) => { const r = V.rect(); return { x: r.x0 + x / V.s, y: r.y0 + y / V.s }; };
  V.toScreen = (x, y) => { const r = V.rect(); return { x: (x - r.x0) * V.s, y: (y - r.y0) * V.s }; };
  // the box tray covers the bottom of the screen: the house may then scroll up by that much
  const tray = () => TH.ui.trayH ? TH.ui.trayH() : 0, limits = () => { const hh = V.h / 2 / scale(); return [-2230 + hh, 62 - hh + tray() / scale()]; };
  const xlim = () => { const p = TH.place(), hw = V.w / 2 / scale(); return hw * 2 >= p.w ? [p.w / 2, p.w / 2] : [hw, p.w - hw]; };
  // a place fills the screen from the ground up; taller screens see more sky and a little more ground
  const placeY = () => { const p = TH.place(), hh = V.h / 2 / scale(); return p.bottom + (hh * 2 - p.vh) * .3 - hh; };
  V.center = () => { V.goal = null; V.vy = 0; if (TH.place()) { const l = xlim(); V.cy = placeY(); V.cx = clamp(V.cx, l[0], l[1]); return; } const l = limits(); V.cx = 570; V.cy = clamp(V.cy, l[0], l[1]); };
  V.goFloor = (i, now) => { const p = TH.place(); if (p) { const q = xlim(); V.vy = 0; V.goal = clamp(p.stops ? p.stops[i].x : 0, q[0], q[1]); if (now) { V.cx = V.goal; V.goal = null; } return; } const l = limits(), y = clamp((i === 5 ? -1960 : -i * 360 - 178) + tray() / 2 / scale() + (tray() ? 6 : 0), l[0], l[1]); V.vy = 0; if (now) { V.cy = y; V.goal = null; } else V.goal = y; };
  V.floor = () => { const p = TH.place(); if (!p) return V.level(); let b = 0; if (p.stops) p.stops.forEach((s, i) => { if (Math.abs(s.x - V.cx) < Math.abs(p.stops[b].x - V.cx)) b = i; }); return b; };
  V.level = () => clamp(Math.round((-V.cy + tray() / 2 / scale() - 178) / 360), 0, 5);
  // a new thing pulled out of the tray: the finger goes on carrying it in the house
  V.carry = (e, it) => { const w = V.toWorld(e.clientX, e.clientY), p = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), it, touch: e.pointerType !== 'mouse', moved: true, tray: 1 }; it.x = w.x; it.y = w.y + TH.size(it)[1] / 2; ptr.set(e.pointerId, p); start(p, it); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointers */ } };

  const start = (p, it) => {
    if (it.stock) TH.shop.take(it);
    const w = V.toWorld(p.sx, p.sy); TH.detach(it); const [iw, ih] = TH.size(it); p.drag = it; it.r.drag = true; it.r.dx = it.r.dy = 0; it.r.hop = 0; it.r.tagT = 0;
    p.ox = clamp(it.x - w.x, -iw / 2, iw / 2); p.oy = clamp(it.y - w.y, 0, ih); p.lift = p.touch && Math.max(iw, ih) < 80 ? -26 : 0; TH.audio.play('pick'); it.r.sv = 2;
  };
  const drop = p => { const it = p.drag; p.drag = null; if (!it) return; it.r.drag = false; it.r.vx = it.r.vyy = 0; if (!TH.items.has(it.i)) return; if (it.hol && TH.ui.overTray(p.y)) { TH.remove(it); TH.audio.play('whoosh'); TH.save(); } else TH.settle(it); TH.ui.trayDrawn(); if (tray()) V.goFloor(V.level()); };
  TH.dropAll = () => { for (const p of ptr.values()) if (p.drag) drop(p); ptr.clear(); };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); TH.audio.unlock(); TH.ui.blur(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* synthetic pointers */ }
    const w = V.toWorld(e.clientX, e.clientY), touch = e.pointerType !== 'mouse';
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), it: TH.hit(w.x, w.y, touch), touch, moved: false }); V.goal = null; V.vy = 0; V.last = performance.now();
  });
  cv.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return; const dy = e.clientY - p.y, dx = e.clientX - p.x; p.x = e.clientX; p.y = e.clientY; V.last = performance.now();
    if (!p.moved && Math.hypot(p.x - p.sx, p.y - p.sy) > 8) { p.moved = true; if (p.it && TH.items.has(p.it.i) && !p.it.r.drag && !TH.def(p.it).fixed && !TH.shop.busy) start(p, p.it); else p.scroll = true; }
    if (p.scroll && TH.place()) { V.cx -= dx / V.s; V.vy = V.vy * .6 - dx / V.s * 60 * .4; } else if (p.scroll) { V.cy -= dy / V.s; V.vy = V.vy * .6 - dy / V.s * 60 * .4; }
  });
  const up = e => {
    const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId);
    if (p.drag) return drop(p); if (p.moved || e.type === 'pointercancel' || performance.now() - p.t > 900) return;
    if (p.it && TH.items.has(p.it.i)) return TH.tap(p.it);
    const w = V.toWorld(p.x, p.y); TH.spot(w.x, w.y);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); V.goal = null; V.vy += (e.deltaY + e.deltaX) * 3; }, { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
  // tapping places that are not items: front door, sun/moon, store door
  TH.spot = (x, y) => {
    const pl = TH.place(); if (pl) { if (!(pl.spot && pl.spot(x, y))) TH.fx(pl.poke || 'sparkles', { x, y }, 3); return; }
    const D = TH.DOOR, s = TH.SUN; if (Math.abs(x - D.x) < D.w / 2 && y > D.y0 && y < D.y1) { TH.audio.play('door'); TH.ui.map(); }
    else if (Math.hypot(x - s.x, y - s.y) < s.r) { TH.S.night = !TH.S.night; TH.audio.play(TH.S.night ? 'snow' : 'yay'); TH.save(); }
    else TH.fx('sparkles', { x, y }, 3);
  };
  V.update = dt => {
    const l = limits(); if (TH.place()) {
      const q = xlim(); let auto = 0; V.cy = placeY();
      for (const p of ptr.values()) if (p.drag) { const f = TH.ui.floorAt(p.x, p.y); if (f >= 0) { p.dw = p.df === f ? (p.dw || 0) + dt : 0; p.df = f; if (p.dw > .22) { V.goFloor(f); p.dw = -9; } } else { p.df = -1; if (p.x < 70) auto = -(70 - p.x) / 70; else if (p.x > V.w - 70) auto = (p.x - V.w + 70) / 70; } }
      if (auto && q[1] > q[0]) { V.cx += auto * 900 * dt; V.goal = null; V.vy = 0; }
      if (V.goal !== null) { V.cx += (V.goal - V.cx) * Math.min(1, dt * 7); if (Math.abs(V.goal - V.cx) < .5) { V.cx = V.goal; V.goal = null; } }
      else if (![...ptr.values()].some(p => p.scroll)) { V.cx += V.vy * dt; V.vy *= Math.exp(-4.5 * dt); }
      if (V.cx < q[0] || V.cx > q[1]) { V.cx = clamp(V.cx, q[0], q[1]); V.vy = 0; }
    } else {
      let auto = 0; for (const p of ptr.values()) if (p.drag) { if (p.y < 58) auto = -(58 - p.y) / 58; else if (!tray() && p.y > V.h - 58) auto = (p.y - V.h + 58) / 58; const f = p.x < 70 ? TH.ui.floorAt(p.x, p.y) : -1; if (f >= 0) { p.dw = p.df === f ? (p.dw || 0) + dt : 0; p.df = f; if (p.dw > .22) { V.goFloor(f); p.dw = -9; } auto = 0; } else p.df = -1; }
      if (auto) { V.cy += auto * 900 * dt; V.goal = null; V.vy = 0; }
      if (V.goal !== null) { V.cy += (V.goal - V.cy) * Math.min(1, dt * 9); if (Math.abs(V.goal - V.cy) < .5) { V.cy = V.goal; V.goal = null; } }
      else if (![...ptr.values()].some(p => p.scroll)) { V.cy += V.vy * dt; V.vy *= Math.exp(-4.5 * dt); }
      if (V.cy < l[0] || V.cy > l[1]) { V.cy = clamp(V.cy, l[0], l[1]); V.vy = 0; }
    }
    for (const p of ptr.values()) { const it = p.drag; if (!it) continue; const w = V.toWorld(p.x, p.y), nx = w.x + p.ox, ny = w.y + p.oy + p.lift, k = Math.min(1, dt * 30), ox = it.x, oy = it.y; it.x += (nx - it.x) * k; it.y += (ny - it.y) * k; if (dt > 0) { it.r.vx = it.r.vx * .7 + (it.x - ox) / dt * .3 || 0; it.r.vyy = it.r.vyy * .7 + (it.y - oy) / dt * .3 || 0; } }
  };
  let last = 0, raf = 0; const cap = /[?&]test=1/.test(location.search) ? 32 : 0;
  const frame = now => {
    raf = requestAnimationFrame(frame); const gap = now - last, idle = !ptr.size && now - (V.last || 0) > 4000; if (gap < (cap || (idle ? 30 : 0))) return; last = now;
    const dt = Math.min(.05, gap / 1000); V.update(dt); if (!TH.ui.covered) { TH.step(dt); const r = V.rect(), q = V.s * V.dpr; ctx.setTransform(q, 0, 0, q, -r.x0 * q, -r.y0 * q); TH.draw(ctx, r, dt); } TH.ui.tick(now / 1000, dt);
  };
  V.play = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  V.pause = () => { cancelAnimationFrame(raf); raf = 0; };
  addEventListener('resize', () => { V.resize(); V.center(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { TH.dropAll(); V.pause(); TH.audio.hush(true); TH.saveNow(); } else if (TH.S) { V.play(); TH.audio.hush(false); } });
  addEventListener('pagehide', () => { TH.dropAll(); TH.saveNow(); });
})();
