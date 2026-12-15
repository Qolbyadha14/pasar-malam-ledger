// Pure game state for Pasar Malam: no canvas, no clock, no randomness
// beyond the seeded generator below, so tests can replay a whole night.

import { HINTS_PER_GAME, PANEL, SCORE, SCENES } from './config.js';

// Small deterministic PRNG (mulberry32) — stars and crowds are seeded,
// never Math.random, so both panels and every screenshot agree.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGame(seed = 7) {
  return {
    seed,
    sceneIndex: 0,
    phase: 'title', // title | play | sceneDone | gameDone
    found: new Set(),
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: HINTS_PER_GAME,
    hintId: null,
    hintUntil: 0,
    clicks: 0,
    wrongClicks: 0,
    elapsed: 0, // seconds in the current scene
    totalElapsed: 0,
    shakeUntil: 0,
    lastFindAt: -99,
    sceneResults: [],
    message: 'Click a difference in either picture.',
  };
}

export function sceneOf(game) {
  return SCENES[game.sceneIndex];
}

export function remaining(game) {
  return sceneOf(game).differences.length - game.found.size;
}

export function startScene(game, index) {
  game.sceneIndex = index;
  game.found = new Set();
  game.streak = 0;
  game.hintId = null;
  game.elapsed = 0;
  game.phase = 'play';
  game.message = sceneOf(game).subtitle;
  return game;
}

export function startGame(game) {
  game.score = 0;
  game.bestStreak = 0;
  game.hintsLeft = HINTS_PER_GAME;
  game.clicks = 0;
  game.wrongClicks = 0;
  game.totalElapsed = 0;
  game.sceneResults = [];
  return startScene(game, 0);
}

// Panel-local hit test: returns the unfound difference under the point,
// or null. Already-found differences never re-trigger.
export function differenceAt(game, x, y) {
  for (const d of sceneOf(game).differences) {
    if (game.found.has(d.id)) continue;
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return d;
  }
  return null;
}

// Convert a canvas point to panel-local coordinates, or null outside
// both panels. Either panel counts — that is the whole game.
export function panelLocal(px, py) {
  const y = py - PANEL.y;
  if (y < 0 || y > PANEL.h) return null;
  for (const [side, ox] of [['left', PANEL.leftX], ['right', PANEL.rightX]]) {
    const x = px - ox;
    if (x >= 0 && x <= PANEL.w) return { side, x, y };
  }
  return null;
}

// One click in panel-local coordinates. Returns an event describing what
// happened so main.js can play the right sound and flash the right mark.
export function clickPanel(game, x, y, now) {
  if (game.phase !== 'play') return { type: 'ignored' };
  game.clicks += 1;
  const d = differenceAt(game, x, y);
  if (!d) {
    game.wrongClicks += 1;
    game.streak = 0;
    game.score = Math.max(0, game.score + SCORE.wrong);
    game.shakeUntil = now + 0.28;
    game.message = 'Nothing changed there — the ledger docks 25.';
    return { type: 'wrong', x, y };
  }
  game.found.add(d.id);
  game.streak = now - game.lastFindAt <= 12 ? game.streak + 1 : 1;
  game.lastFindAt = now;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const gained = SCORE.find * Math.min(game.streak, 3);
  game.score += gained;
  if (game.hintId === d.id) game.hintId = null;
  game.message = `Found: ${d.label}. +${gained}`;
  if (remaining(game) === 0) finishScene(game);
  return { type: 'found', difference: d, gained, streak: game.streak };
}

export function finishScene(game) {
  const scene = sceneOf(game);
  const timeLeft = Math.max(0, scene.timeLimit - Math.floor(game.elapsed));
  const bonus = timeLeft * SCORE.timeBonusPerSecond;
  game.score += bonus;
  game.sceneResults.push({
    scene: scene.name,
    found: scene.differences.length,
    seconds: Math.floor(game.elapsed),
    timeBonus: bonus,
  });
  game.phase = game.sceneIndex >= SCENES.length - 1 ? 'gameDone' : 'sceneDone';
  game.message = `Scene complete — time bonus +${bonus}.`;
  return { bonus };
}

export function nextScene(game) {
  if (game.phase !== 'sceneDone') return game;
  return startScene(game, game.sceneIndex + 1);
}

// A hint pulses one still-unfound difference for a few seconds.
export function useHint(game, now) {
  if (game.phase !== 'play' || game.hintsLeft <= 0) return null;
  const open = sceneOf(game).differences.filter((d) => !game.found.has(d.id));
  if (open.length === 0) return null;
  const rng = makeRng(game.seed * 31 + game.sceneIndex * 7 + game.found.size);
  const pick = open[Math.floor(rng() * open.length)];
  game.hintsLeft -= 1;
  game.hintId = pick.id;
  game.hintUntil = now + 3.2;
  game.score = Math.max(0, game.score + SCORE.hint);
  game.message = 'The lantern-keeper points… (−50)';
  return pick;
}

export function tick(game, dt, now) {
  if (game.phase !== 'play') return;
  game.elapsed += dt;
  game.totalElapsed += dt;
  if (game.hintId && now > game.hintUntil) game.hintId = null;
}

export function accuracy(game) {
  if (game.clicks === 0) return 100;
  return Math.round((100 * (game.clicks - game.wrongClicks)) / game.clicks);
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
