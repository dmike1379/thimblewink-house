/* Players' own names, set only by Mike (the same file in Thimblewink House and Starlight House).
   Mike sets a name with the town's admin tool; it lives at cutesy/names/<uid> = { n, at }. No page can write it, and the
   database lets only players on the town list read it. There is no box to type a name anywhere.
   A name is shown only if it is plain letters, spaces, hyphens and apostrophes, at most 20 characters; otherwise (or with
   no name, or when the read is refused, or when not signed in) the town nickname shows, as before.
   Names are read at run time only: no real name is ever in this file, the code, the tests or the screenshots. */
'use strict';
(() => {
  const clean = n => {
    if (typeof n !== 'string') return '';
    const s = n.replace(/\s+/g, ' ').trim();
    return s && s.length <= 20 && /^[A-Za-z]+(?:[ '\-][A-Za-z]+)*$/.test(s) ? s : '';
  };
  let names = {}, first = null;
  const N = TH.names = {
    clean,
    // listen once the page is signed in (online.js calls it); a refused read leaves no names
    load: db => {
      if (first || !db) return first || Promise.resolve();
      first = new Promise(ok => {
        const r = db.ref('cutesy/names'), set = v => { names = v && typeof v === 'object' ? v : {}; ok(); };
        try { r.on('value', sn => set(sn.val()), () => set(null)); if (r.once) Promise.resolve(r.once('value')).catch(() => set(null)); } catch (e) { set(null); }
        setTimeout(ok, 4000);          // never wait longer than this for names: the nicknames show meanwhile
      });
      return first;
    },
    ready: () => first || Promise.resolve(),
    get: u => { const r = typeof u === 'string' && names[u]; return r && typeof r === 'object' ? clean(r.n) : ''; }
  };
  TH.shown = (u, nick) => N.get(u) || nick;
})();
