/* Offline copy. Bump VERSION whenever any game file changes, or players keep the old copy (tools/sync.py in
   family-shared raises it by itself when a shared file changes). Never touches other sites.
   The logic is the shared one: shared/offline/sw_core.js (family-shared), way 'own-cache'. */
const VERSION = 'v2.7', PREFIX = 'thimblewink-';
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
];
const SHARED_STAMP = 'cf8af27fabe6';
// end shared-files
const CORE = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  ...['core', 'audio', 'chars', 'wardrobe', 'chars2', 'items', 'items2', 'rooms', 'engine', 'places', 'snow', 'korea', 'deco', 'ui', 'holidays', 'makers', 'input', 'names', 'online', 'main'].map(f => 'js/' + f + '.js'),
  ...SHARED_FILES];
importScripts('shared/offline/sw_core.js?v=' + VERSION);   // ?v=: a new version never pairs with an old copy of the shared logic
familyOffline({ prefix: PREFIX, version: VERSION, files: CORE, way: 'own-cache' });
