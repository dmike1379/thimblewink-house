/* Thimblewink House: what makes this house itself. The engine (shared/dollhouse/, from family-shared) does everything else.
   Loaded after the engine's holidays.js; the engine calls these:
   firstDay({ put, on })  the furnished house and its 2 creatures on the very first day (no save yet). Never runs again.
   roofIcon, homeTop, logo  the roof floor button (the bunny), the bunny on the house on the Map, the splash picture.
   The order of things added in firstDay gives each its number in the save: keep it as it is. */
'use strict';
TH.house = {
  firstDay({ put, on }) {
    TH.S.crit.c1 = { name: 'Fizzlebee', body: 0, ears: 4, eyes: 1, wings: 5, tail: 3, pat: 2, c1: 2, c2: 1, pow: 0 }; TH.S.crit.c2 = { name: 'Plumdrop', body: 1, ears: 5, eyes: 1, wings: 3, tail: 0, pat: 5, c1: 6, c2: 8, pow: 1 };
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
  },
  roofIcon: (c, R0) => { c.translate(4, 0); TH.bunny(c, R0(), 1); },
  homeTop: (c, R0) => { c.save(); c.translate(6, -104); c.scale(.36, .36); TH.bunny(c, R0(), 1); c.restore(); },
  logo: (c, R0) => { c.save(); c.translate(-104, 0); c.scale(1.05, 1.05); TH.choc(c, Object.assign(R0(), { up: .5 }), 1); c.restore(); c.save(); c.scale(1.12, 1.12); TH.girl(c, { skin: TH.SKIN[1], hair: 'long', hairC: TH.HAIRC[1], outfit: 'dress', outC: TH.CLOTHC[0], hat: 'bow', shoes: 'mary' }, Object.assign(R0(), { happy: 1, up: .3 }), 1); c.restore(); c.save(); c.translate(86, 0); c.scale(1.1, 1.1); TH.critter(c, { body: 0, ears: 4, eyes: 1, wings: 5, tail: 3, pat: 2, c1: 2, c2: 1 }, R0(), 1); c.restore(); c.save(); c.translate(158, 0); TH.bunny(c, R0(), 1); c.restore(); }
};
