// CHAINLIGHT — boot: read ?shot= and ?seed=, build the state, paint the
// first screen, wire input, and tick the candle once a second while a
// round is running. ?shot=start|howto|play|end stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a
// screenshot. ?seed=N fixes the lantern-letter draws.

import { SCREEN_PLAY } from './game-state.js';
import { createGameState, tickClock } from './game-state.js';
import { createInput } from './input.js';
import { renderGame } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'chainlight-best-score';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const app = document.getElementById('app');
const state = createGameState(seed);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

let best = readBest();

function rerender() {
  if (state.screen === 'end' && state.score > best) {
    best = state.score;
    saveBest(best);
  }
  renderGame(app, state, best);
}

function focusInput() {
  const input = document.getElementById('word-input');
  if (input !== null) input.focus();
}

createInput(state, { rerender, saveBest, focusInput });

if (shot !== null) {
  stageShot(shot, state);
  let painted = 0;
  const paint = () => {
    rerender();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  rerender();
  focusInput();
  window.setInterval(() => {
    if (state.screen === SCREEN_PLAY) {
      tickClock(state);
      rerender();
    }
  }, 1000);
}
