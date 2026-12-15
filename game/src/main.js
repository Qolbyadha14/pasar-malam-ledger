// Pasar Malam entry point: canvas scaling, mouse and keyboard input,
// and the frame loop. Rules live in world.js; all the art in render.js.

import { VIEW } from './config.js';
import {
  clickPanel, createGame, nextScene, panelLocal, remaining,
  startGame, startScene, tick, useHint,
} from './world.js';
import { drawGame } from './render.js';
import { isMuted, playComplete, playFind, playHint, playWrong, setMuted } from './audio.js';
import { stagedGame } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');
const staged = shot ? stagedGame(shot, seed) : null;
const game = staged || createGame(seed);
const fx = { wrong: null, shake: true };

let scale = 1;
let offsetX = 0;
let offsetY = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  offsetX = (canvas.width - VIEW.w * scale) / 2;
  offsetY = (canvas.height - VIEW.h * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function announce() {
  if (status) {
    status.textContent = `${game.message} ${remaining(game)} differences remain. Score ${game.score}.`;
  }
}

function advance() {
  if (game.phase === 'title' || game.phase === 'gameDone') startGame(game);
  else if (game.phase === 'sceneDone') nextScene(game);
  announce();
}

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  const px = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const py = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}

canvas.addEventListener('pointerdown', (event) => {
  const p = toView(event);
  const now = performance.now() / 1000;
  if (game.phase !== 'play') {
    // The card button sits centre-screen; clicking it advances.
    if (Math.abs(p.x - VIEW.w / 2) < 190 && p.y > VIEW.h / 2) advance();
    return;
  }
  const local = panelLocal(p.x, p.y);
  if (!local) return;
  const result = clickPanel(game, local.x, local.y, now);
  if (result.type === 'found') {
    playFind(result.streak);
    if (game.phase !== 'play') playComplete();
  } else if (result.type === 'wrong') {
    playWrong();
    fx.wrong = { side: local.side, x: local.x, y: local.y, at: now };
  }
  announce();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const now = performance.now() / 1000;
  if (key === 'enter' || key === ' ') {
    if (game.phase !== 'play') advance();
    event.preventDefault();
  } else if (key === 'h') {
    if (useHint(game, now)) playHint();
    announce();
  } else if (key === 'r') {
    if (game.phase === 'play') startScene(game, game.sceneIndex);
    announce();
  } else if (key === 'm') {
    setMuted(!isMuted());
    game.message = isMuted() ? 'Sound off.' : 'Sound on.';
    announce();
  } else if (['1', '2', '3'].includes(key)) {
    startScene(game, Number(key) - 1);
    announce();
  }
});

let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(now - last, 0.1);
  last = now;
  if (!staged) tick(game, dt, now);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#17102e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawGame(ctx, game, staged ? 2.4 : now, fx);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
