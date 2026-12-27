/* Thimblewink House: the game's name and where its house is kept. Loaded first (before the engine) and has no drawing in it.
   SAVE_ID is the browser database the house lives in and the tag inside a "Save to file" file. It is NOT the name:
   never change it, or the game opens with a new empty house (the old one stays hidden in the browser).
   SHORT is the label under the Home Screen icon. The offline-copy name ('thimblewink-') is in sw.js and never changes either. */
'use strict';
self.GAME = Object.freeze({
  NAME: 'Thimblewink House',
  SHORT: 'Thimblewink',
  SAVE_ID: 'thimblewink-house'
});
