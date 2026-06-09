const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(root, file));

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const requiredFiles = [
  'index.html',
  'css/style.css',
  'js/game.js',
  'js/player.js',
  'js/enemies.js',
  'js/boss.js',
  'js/powerups.js',
  'js/audio.js',
  'js/ui.js',
  'js/effects.js',
  'assets/audio/.gitkeep',
  'assets/images/.gitkeep',
  'assets/images/icon-512.svg',
  'assets/images/icon-192.svg',
  'assets/images/screenshot-landscape.svg',
  'assets/images/screenshot-portrait.svg',
  'assets/images/promotional-thumbnail.svg',
  'dist/index.html',
  'dist/cosmic-ace.min.html',
  'README.md',
];

for (const file of requiredFiles) {
  assert(exists(file), `Missing required file: ${file}`);
}

const allSource = [
  'index.html',
  'js/game.js',
  'js/player.js',
  'js/enemies.js',
  'js/boss.js',
  'js/powerups.js',
  'js/audio.js',
  'js/ui.js',
  'js/effects.js',
].map(read).join('\n');

assert(!/history\.pushState\s*\(/.test(allSource), 'history.pushState must not be used');
assert(!/popstate/.test(allSource), 'popstate handlers must not be used');
assert(!/Back=Pause|Back to pause/i.test(allSource), 'back-button pause copy must be removed');
assert(/AudioContext|webkitAudioContext/.test(read('js/audio.js')), 'audio.js must use Web Audio API');
assert(/localStorage/.test(read('js/game.js')), 'game.js must include safe localStorage persistence');
assert(/state:\s*'loading'/.test(read('js/game.js')), 'game must start from loading state');
assert(/settings/.test(read('js/ui.js')), 'ui.js must expose a settings menu');
assert(/Sound|Music|Vibration|Reset High Score/.test(read('js/ui.js')), 'settings menu labels missing');
assert(/Highest Combo|Enemies Destroyed|Wave Reached|Bosses Defeated/.test(read('js/ui.js')), 'game over stats missing');

console.log('Cosmic Ace Playables smoke checks passed.');
