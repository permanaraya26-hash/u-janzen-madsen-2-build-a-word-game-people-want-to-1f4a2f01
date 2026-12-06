// CHAINLIGHT — the round state: screens, chain, score, clock, lanterns.
// Nothing here touches the DOM; render.js paints whatever this holds.

import {
  HINT_LIMIT, ROUND_SECONDS, ROUND_WORD_TARGET, drawLanternLetters,
  hintWord, rejectMessage, rejectReason, scoreWord,
} from './chain-rules.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh round, waiting on the title screen. */
export function createGameState(seed) {
  const random = createRandom(seed);
  return {
    seed,
    random,
    screen: SCREEN_TITLE,
    chain: [],           // accepted words, in order
    usedWords: new Set(),
    score: 0,
    bestWord: null,      // { word, points }
    lanternsLit: 0,
    lanternLetters: drawLanternLetters(random, []),
    wordsSinceGlowChange: 0,
    hintsLeft: HINT_LIMIT,
    lastHint: null,
    typed: '',
    feedback: '',
    feedbackKind: '',    // '', 'good', 'bad'
    lastScored: null,    // { word, base, glow, chain, total }
    secondsLeft: ROUND_SECONDS,
    endReason: '',       // 'target' | 'time'
    startedAt: 0,
  };
}

/** Start a round: clear the chain, redraw the glow, start the clock. */
export function startRound(state) {
  state.screen = SCREEN_PLAY;
  state.chain = [];
  state.usedWords = new Set();
  state.score = 0;
  state.bestWord = null;
  state.lanternsLit = 0;
  state.lanternLetters = drawLanternLetters(state.random, state.lanternLetters);
  state.wordsSinceGlowChange = 0;
  state.hintsLeft = HINT_LIMIT;
  state.lastHint = null;
  state.typed = '';
  state.feedback = 'Type any word to light the first lantern.';
  state.feedbackKind = '';
  state.lastScored = null;
  state.secondsLeft = ROUND_SECONDS;
  state.endReason = '';
  state.startedAt = Date.now();
}

/**
 * Try to play the typed word. Returns true when the word links onto the
 * chain; on failure it only sets the feedback line, nothing else changes.
 */
export function submitTypedWord(state) {
  const word = state.typed.toLowerCase().trim();
  if (word.length === 0) return false;
  const reason = rejectReason(word, state.chain);
  if (reason !== null) {
    state.feedback = rejectMessage(reason, word, state.chain);
    state.feedbackKind = 'bad';
    state.typed = '';
    return false;
  }
  const points = scoreWord(word, state.lanternLetters, state.chain.length + 1);
  state.chain.push(word);
  state.usedWords.add(word);
  state.score += points.total;
  state.lanternsLit += 1 + (points.glow > 0 ? 1 : 0);
  if (state.bestWord === null || points.total > state.bestWord.points) {
    state.bestWord = { word, points: points.total };
  }
  state.lastScored = { word, ...points };
  state.typed = '';
  state.wordsSinceGlowChange += 1;
  if (state.wordsSinceGlowChange >= 3) {
    state.lanternLetters = drawLanternLetters(state.random, state.lanternLetters);
    state.wordsSinceGlowChange = 0;
  }
  const glowNote = points.glow > 0 ? ` Lantern letters shine: +${points.glow}!` : '';
  state.feedback = `"${word}" lights a lantern! +${points.total} points.${glowNote}`;
  state.feedbackKind = 'good';
  if (state.chain.length >= ROUND_WORD_TARGET) endRound(state, 'target');
  return true;
}

/** Spend one hint: reveal a legal next word, or say the book is dry. */
export function useHint(state) {
  if (state.hintsLeft <= 0) {
    state.lastHint = null;
    state.feedback = 'No hints left — trust your vocabulary!';
    state.feedbackKind = 'bad';
    return null;
  }
  const word = hintWord(state.chain, state.usedWords);
  state.hintsLeft -= 1;
  state.lastHint = word;
  if (word === null) {
    state.feedback = 'The Lantern Book has no word for this link.';
    state.feedbackKind = 'bad';
    return null;
  }
  state.feedback = `Hint: a word that fits is "${word}".`;
  state.feedbackKind = '';
  return word;
}

/** Tick the clock down by one second; ends the round at zero. */
export function tickClock(state) {
  if (state.screen !== SCREEN_PLAY) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    endRound(state, 'time');
  }
}

/** Close the round and show the end screen. */
export function endRound(state, reason) {
  state.screen = SCREEN_END;
  state.endReason = reason;
  state.typed = '';
  state.feedback = '';
  state.feedbackKind = '';
}

/** The letter the next word must start with, as a capital, or 'ANY'. */
export function nextLetter(state) {
  if (state.chain.length === 0) return 'ANY';
  return state.chain[state.chain.length - 1].slice(-1).toUpperCase();
}
