const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const scripts = [
  'js/effects.js',
  'js/audio.js',
  'js/powerups.js',
  'js/player.js',
  'js/enemies.js',
  'js/boss.js',
  'js/ui.js',
  'js/playables.js',
  'js/game.js'
];

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

function minifyJs(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

fs.mkdirSync(dist, { recursive: true });

const css = read('css/style.css');
const js = scripts.map(read).join('\n');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#050510">
<title>Cosmic Ace: Alien Assault</title>
<style>${css}</style>
</head>
<body>
<canvas id="gc" aria-label="Cosmic Ace: Alien Assault game canvas"></canvas>
<script>${js}</script>
</body>
</html>`;

const minHtml = html
  .replace(/<script>[\s\S]*<\/script>/, `<script>${minifyJs(js)}</script>`)
  .replace(/>\s+</g, '><')
  .replace(/\s{2,}/g, ' ');

fs.writeFileSync(path.join(dist, 'index.html'), html);
fs.writeFileSync(path.join(dist, 'cosmic-ace.min.html'), minHtml);
console.log('Built dist/index.html and dist/cosmic-ace.min.html');
