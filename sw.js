/* Offline copy. Bump VERSION whenever any game file changes, or players keep the old copy (tools/sync.py in
   family-shared raises it by itself when a shared file changes). Never touches other sites.
   The logic is the shared one: shared/offline/sw_core.js (family-shared), way 'own-cache'. */
const VERSION = 'v2.9', PREFIX = 'thimblewink-';
// shared-files: written by family-shared tools/sync.py from shared.json. Do not edit by hand.
const SHARED_FILES = [
  'shared/config/firebase.js',
  'shared/config/libraries.js',
  'shared/core/signin.js',
  'shared/vendor/firebase/10.12.2/firebase-app-compat.js',
  'shared/vendor/firebase/10.12.2/firebase-auth-compat.js',
  'shared/vendor/firebase/10.12.2/firebase-database-compat.js',
  'shared/core/report.js',
  'shared/ui/sound.js',
  'shared/dollhouse/core.js',
  'shared/dollhouse/audio.js',
  'shared/dollhouse/chars.js',
  'shared/dollhouse/wardrobe.js',
  'shared/dollhouse/chars2.js',
  'shared/dollhouse/items.js',
  'shared/dollhouse/items2.js',
  'shared/dollhouse/rooms.js',
  'shared/dollhouse/engine.js',
  'shared/dollhouse/places.js',
  'shared/dollhouse/snow.js',
  'shared/dollhouse/korea.js',
  'shared/dollhouse/deco.js',
  'shared/dollhouse/ui.js',
  'shared/dollhouse/holidays.js',
  'shared/dollhouse/makers.js',
  'shared/dollhouse/input.js',
  'shared/dollhouse/names.js',
  'shared/dollhouse/online.js',
  'shared/dollhouse/main.js',
  'shared/dollhouse/style.css',
];
const SHARED_STAMP = '4bbc51648f86';
// end shared-files
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  ...['name', 'house'].map(f => 'js/' + f + '.js'),   // this house's own files; the engine is in SHARED_FILES (shared/dollhouse/)
  ...SHARED_FILES];
importScripts('shared/offline/sw_core.js?v=' + VERSION);   // ?v=: a new version never pairs with an old copy of the shared logic
familyOffline({ prefix: PREFIX, version: VERSION, files: CORE, way: 'own-cache' });
