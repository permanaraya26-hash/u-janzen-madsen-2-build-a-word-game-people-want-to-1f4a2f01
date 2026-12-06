// CHAINLIGHT — staged scenes for screenshots (?shot=start|play|end&seed=N).
// Each scene sets the state exactly as a real player would reach it, then
// paints twice and sets window.__shotReady so the screenshot tool knows
// the frame is settled. Nothing here edits the game; it only drives it.

import { drawLanternLetters } from './chain-rules.js';
import { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_TITLE, startRound, submitTypedWord } from './game-state.js';

/** The mid-round chain the play and end scenes stage. */
const PLAY_WORDS = ['apple', 'eagle', 'ember', 'river', 'rose'];

function stageStart(state) {
  state.screen = SCREEN_TITLE;
  state.lanternsLit = 4;
  state.feedback = '';
}

function stageHowto(state) {
  state.screen = SCREEN_HOWTO;
}

function stagePlay(state) {
  startRound(state);
  // A mid-round chain a real player could have typed: apple -> eagle ->
  // ember -> river -> rose. The last word ends in E, so the next word
  // must start with E, and the feedback shows the latest score.
  state.lanternLetters = ['a', 'e', 'r'];
  for (const word of PLAY_WORDS) {
    state.typed = word;
    submitTypedWord(state);
  }
  state.typed = 'earth';
  state.secondsLeft = 47;
}

function stageEnd(state) {
  stagePlay(state);
  state.secondsLeft = 0;
  state.screen = SCREEN_END;
  state.endReason = 'time';
  state.feedback = '';
  state.typed = '';
}

/** Stage `name` on `state` and return the screen it shows. */
export function stageShot(name, state) {
  if (name === 'start') stageStart(state);
  else if (name === 'howto') stageHowto(state);
  else if (name === 'play') stagePlay(state);
  else if (name === 'end') stageEnd(state);
  else stageStart(state);
  return state.screen;
}
