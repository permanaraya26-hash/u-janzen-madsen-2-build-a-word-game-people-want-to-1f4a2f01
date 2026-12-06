// CHAINLIGHT — keyboard and mouse input: typing, Enter to play a word,
// buttons by click, M to mute, Esc back to the title screen.
// The word box is a real <input>, so typing, pasting and autocorrect-free
// editing all work the way a browser user expects.

import { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_TITLE, endRound, startRound, submitTypedWord, useHint } from './game-state.js';
import { playBadWord, playClick, playGoodWord, playRoundEnd, toggleMute } from './sounds.js';

function isLetterKey(event) {
  return event.key.length === 1 && /[a-zA-Z]/.test(event.key);
}

/**
 * Wire one round of input onto the page. `hooks` is what input may do:
 * `rerender()` repaints after every change, `saveBest(score)` remembers a
 * new best score, `focusInput()` puts the caret back in the word box.
 */
export function createInput(state, hooks) {
  function rerenderAndFocus() {
    hooks.rerender();
    hooks.focusInput();
  }

  function playCurrentWord() {
    const before = state.chain.length;
    const accepted = submitTypedWord(state);
    if (accepted) {
      playGoodWord();
      if (state.screen === SCREEN_END) playRoundEnd();
    } else if (state.chain.length === before) {
      playBadWord();
    }
    rerenderAndFocus();
  }

  function onKeyDown(event) {
    if (event.key === 'm' || event.key === 'M') {
      toggleMute();
      hooks.rerender();
      return;
    }
    if (event.key === 'Escape') {
      if (state.screen === SCREEN_HOWTO || state.screen === SCREEN_END) {
        state.screen = SCREEN_TITLE;
        hooks.rerender();
      }
      return;
    }
    if (state.screen === SCREEN_TITLE) {
      if (event.key === 'Enter') {
        playClick();
        startRound(state);
        rerenderAndFocus();
      }
      return;
    }
    if (state.screen !== SCREEN_PLAY) {
      if (event.key === 'Enter' && state.screen === SCREEN_END) {
        playClick();
        startRound(state);
        rerenderAndFocus();
      }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      playCurrentWord();
      return;
    }
    // Letters typed anywhere on the page land in the word box.
    if (isLetterKey(event) && document.activeElement?.id !== 'word-input') {
      state.typed = (state.typed + event.key.toLowerCase()).slice(0, 12);
      rerenderAndFocus();
    }
  }

  function onClick(event) {
    const target = event.target.closest('button');
    if (target === null) return;
    const id = target.id;
    if (id === 'start-button' || id === 'again-button') {
      playClick();
      startRound(state);
      rerenderAndFocus();
    } else if (id === 'howto-button') {
      playClick();
      state.screen = SCREEN_HOWTO;
      hooks.rerender();
    } else if (id === 'back-button') {
      playClick();
      state.screen = SCREEN_TITLE;
      hooks.rerender();
    } else if (id === 'submit-button') {
      playCurrentWord();
    } else if (id === 'hint-button') {
      playClick();
      useHint(state);
      rerenderAndFocus();
    } else if (id === 'quit-button') {
      playClick();
      endRound(state, 'time');
      playRoundEnd();
      hooks.rerender();
    } else if (id === 'mute-button') {
      toggleMute();
      hooks.rerender();
    }
  }

  function onInput(event) {
    if (event.target.id !== 'word-input') return;
    state.typed = event.target.value.replace(/[^a-zA-Z]/g, '').toLowerCase().slice(0, 12);
  }

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
}
