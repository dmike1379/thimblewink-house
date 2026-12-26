/* All sounds are synthesized here. No audio files. */
'use strict';
(() => {
  let ac = null, out = null, noiseBuf = null;
  const A = TH.audio = { mute: false };
  A.unlock = () => {
    if (!ac) {
      const C = (window.FamilySound && window.FamilySound.Shared) || window.AudioContext || window.webkitAudioContext; if (!C) return;   // the one shared player (family-shared ui/sound.js)
      ac = new C(); const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(comp); comp.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  };
  A.hush = on => { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); };
  const tone = (f0, f1, dur, at = 0, vol = .3, type = 'sine') => {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .03);
  };
  const noise = (dur, freq, at = 0, vol = .2, q = 1, f2) => {
    const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .03);
  };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const arp = (ns, step = .08, dur = .3, vol = .16, type = 'triangle') => ns.forEach((n, i) => tone(N(n), N(n), dur, i * step, vol, type));
  const FX = {
    pick: () => tone(420, 640, .09, 0, .16), drop: () => tone(260, 140, .12, 0, .22),
    pop: () => tone(380, 900, .09, 0, .24), tap: () => tone(620, 520, .06, 0, .14, 'triangle'),
    boing: () => { tone(160, 420, .16, 0, .22, 'triangle'); tone(420, 240, .16, .14, .12, 'triangle'); },
    giggle: () => [0, .09, .18, .27].forEach((t, i) => tone(760 + i % 2 * 160, 980 + i % 2 * 100, .07, t, .1, 'triangle')),
    squeak: () => { tone(900, 1500, .09, 0, .12); tone(1400, 1000, .1, .1, .1); },
    munch: () => [0, .28, .56].forEach(t => { noise(.09, 1400, t, .28, .8); noise(.07, 900, t + .1, .2, .8); }),
    beep: () => tone(1180, 1180, .1, 0, .16, 'square'), click: () => { noise(.03, 2600, 0, .3, 2); tone(900, 700, .04, 0, .1); },
    water: () => noise(1.1, 1700, 0, .16, .6, 1200), flush: () => noise(1.5, 1500, 0, .24, .7, 260),
    sizzle: () => noise(1.2, 5200, 0, .12, .7), door: () => arp([76, 72], .16, .5, .18), fridge: () => { tone(120, 180, .12, 0, .2); arp([84, 88], .06, .16, .06); },
    tv: () => arp([67, 71, 74, 79], .07, .14, .1, 'square'), tune: () => arp([72, 76, 79, 84, 79, 76, 79, 72], .2, .5, .13),
    sparkles: () => arp([79, 83, 86, 91, 95], .06, .35, .1), bubbles: () => [0, .08, .2, .3, .44].forEach((t, i) => tone(500 + i * 90, 900 + i * 120, .07, t, .12)),
    rainbows: () => arp([60, 62, 64, 67, 69, 72, 76, 79], .07, .35, .1), hearts: () => arp([72, 76, 79], .12, .4, .14), snow: () => arp([96, 91, 98, 93, 100], .11, .5, .06, 'sine'),
    music: () => arp([72, 74, 76, 79, 76, 79, 84], .13, .3, .14), yay: () => arp([72, 76, 79, 84], .09, .4, .16), whoosh: () => noise(.35, 500, 0, .16, 1, 1800),
    hug: () => arp([67, 72, 76, 72], .14, .6, .14, 'sine'), lull: () => arp([76, 72, 67, 69, 72, 67, 64], .24, .7, .09, 'sine'),
    slide: () => noise(.9, 900, 0, .14, .8, 2400), skate: () => { noise(.22, 3200, 0, .1, 2, 2000); noise(.22, 3000, .3, .08, 2, 1900); },
    plane: () => { noise(2.2, 220, 0, .2, .7, 420); arp([72, 76, 79, 84], .16, .5, .12); }, gong: () => { tone(262, 258, 1.4, 0, .14); tone(393, 390, 1.1, .02, .07); },
    // a soft plucked tune on a five-note scale
    pluck: () => arp([62, 65, 67, 69, 72, 69, 67, 62], .17, .6, .15), piano: () => arp([TH.pick([60, 64, 67]), TH.pick([69, 72, 74]), TH.pick([76, 79, 81]), 84], .13, .5, .16), bird: () => [0, .12, .3].forEach(t => tone(1700, 2300, .08, t, .08)),
    duck: () => { tone(700, 480, .12, 0, .16, 'sawtooth'); tone(720, 460, .14, .16, .14, 'sawtooth'); }
  };
  A.play = k => { if (A.mute || !ac || ac.state !== 'running' || !FX[k]) return; try { FX[k](); } catch (e) { /* sound is optional */ } };
})();
