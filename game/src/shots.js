// Staged screenshot states (?shot=cover|hint|complete|ledger&seed=n).
// Each is a real game state reached through the same world functions a
// player uses — panel clicks, hints and scene completion included.

import { SCENES } from './config.js';
import { clickPanel, createGame, startGame, startScene, useHint } from './world.js';

function findFirst(game, count, at) {
  const diffs = SCENES[game.sceneIndex].differences;
  for (let i = 0; i < count; i++) {
    clickPanel(game, diffs[i].x, diffs[i].y, at + i * 2);
  }
}

export function stagedGame(shot, seed) {
  const game = createGame(seed);
  if (shot === 'cover') {
    // Scene 2 mid-hunt: three ringed, four still hiding, counter live.
    startGame(game);
    startScene(game, 1);
    game.score = 0;
    game.elapsed = 47;
    findFirst(game, 3, 10);
    game.elapsed = 47;
    game.message = 'Found: the kopi umbrella changed its stripes and point. +300';
    return game;
  }
  if (shot === 'hint') {
    // Scene 3, denser, with a hint pulse on an unfound difference.
    startGame(game);
    startScene(game, 2);
    game.score = 1450;
    findFirst(game, 4, 10);
    game.elapsed = 83;
    useHint(game, 100);
    game.hintUntil = 1e9;
    return game;
  }
  if (shot === 'complete') {
    // Scene 1 just finished: every difference ringed, card on top.
    startGame(game);
    game.elapsed = 64;
    findFirst(game, SCENES[0].differences.length, 10);
    game.elapsed = 64;
    if (game.sceneResults.length) game.sceneResults[0].seconds = 64;
    return game;
  }
  if (shot === 'ledger') {
    // Whole night done: play all three scenes through for real.
    startGame(game);
    for (let s = 0; s < SCENES.length; s++) {
      if (s > 0) startScene(game, s);
      game.elapsed = 58 + s * 31;
      findFirst(game, SCENES[s].differences.length, 10 + s * 40);
      if (game.sceneResults[s]) game.sceneResults[s].seconds = 58 + s * 31;
    }
    return game;
  }
  return null;
}
