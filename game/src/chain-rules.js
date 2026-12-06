// CHAINLIGHT — the chain rules: the pure wordplay, no DOM, no timers.
// A round is a chain of words. Each new word must start with the last
// letter of the previous word, be at least 3 letters, be in the Lantern
// Book, and not have been used already in this round. The twist: three
// "lantern letters" glow each turn — a word holding one scores a bonus
// and lights an extra lantern.

import { WORD_SET, wordsStartingWith } from './wordlist.js';

export const MIN_WORD_LENGTH = 3;
export const ROUND_WORD_TARGET = 10;
export const ROUND_SECONDS = 90;
export const LANTERN_LETTER_COUNT = 3;
export const POINTS_PER_LETTER = 10;
export const LANTERN_LETTER_BONUS = 15;
export const CHAIN_STEP_BONUS = 5;
export const HINT_LIMIT = 3;

export const REJECT_TOO_SHORT = 'too-short';
export const REJECT_WRONG_START = 'wrong-start';
export const REJECT_NOT_IN_BOOK = 'not-in-book';
export const REJECT_ALREADY_USED = 'already-used';

/** The letter the next word must start with, or null before the first word. */
export function requiredStartLetter(chain) {
  if (chain.length === 0) return null;
  return chain[chain.length - 1].slice(-1);
}

/** Why `word` cannot follow `chain`, or null when it is a legal link. */
export function rejectReason(word, chain) {
  const clean = word.toLowerCase().trim();
  if (clean.length < MIN_WORD_LENGTH) return REJECT_TOO_SHORT;
  const required = requiredStartLetter(chain);
  if (required !== null && clean[0] !== required) return REJECT_WRONG_START;
  if (!WORD_SET.has(clean)) return REJECT_NOT_IN_BOOK;
  if (chain.includes(clean)) return REJECT_ALREADY_USED;
  return null;
}

/** A human-readable line for a rejection, shown under the word box. */
export function rejectMessage(reason, word, chain) {
  const required = requiredStartLetter(chain);
  switch (reason) {
    case REJECT_TOO_SHORT:
      return `"${word}" is too short — words need at least ${MIN_WORD_LENGTH} letters.`;
    case REJECT_WRONG_START:
      return `"${word}" must start with "${required.toUpperCase()}" to continue the chain.`;
    case REJECT_NOT_IN_BOOK:
      return `"${word}" is not in the Lantern Book — try another word.`;
    case REJECT_ALREADY_USED:
      return `"${word}" is already in your chain — find a fresh one.`;
    default:
      return 'That word does not fit the chain.';
  }
}

/** How many of the glowing lantern letters `word` holds. */
export function countLanternLetters(word, lanternLetters) {
  const glow = new Set(lanternLetters);
  return [...word.toLowerCase()].filter((letter) => glow.has(letter)).length;
}

/** Points for playing `word` as the `chainLength`-th link (1-based). */
export function scoreWord(word, lanternLetters, chainLength) {
  const base = word.length * POINTS_PER_LETTER;
  const glow = countLanternLetters(word, lanternLetters) * LANTERN_LETTER_BONUS;
  const chain = Math.max(0, chainLength - 1) * CHAIN_STEP_BONUS;
  return { base, glow, chain, total: base + glow + chain };
}

/** Pick three fresh lantern letters, different from the previous set. */
export function drawLanternLetters(random, previous) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const old = new Set(previous);
  const fresh = alphabet.filter((letter) => !old.has(letter));
  const drawn = [];
  while (drawn.length < LANTERN_LETTER_COUNT) {
    const letter = fresh.splice(Math.floor(random() * fresh.length), 1)[0];
    drawn.push(letter);
  }
  return drawn.sort();
}

/** One legal next word for the hint button, or null when the book is dry. */
export function hintWord(chain, used) {
  const required = requiredStartLetter(chain);
  const candidates = required === null
    ? [...WORD_SET].filter((word) => !used.has(word))
    : wordsStartingWith(required).filter((word) => !used.has(word));
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
