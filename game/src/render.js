// CHAINLIGHT — paints the whole screen from the state, every frame the
// state changes. The page is plain DOM (no canvas): big readable letters,
// a row of ten paper lanterns that light as the chain grows, the chain
// itself as word tiles, and one feedback line that always says why a word
// was accepted or refused.

import { ROUND_WORD_TARGET, scoreWord } from './chain-rules.js';
import { nextLetter } from './game-state.js';
import { isMuted } from './sounds.js';

const LANTERN_LIT = '🏮';
const LANTERN_DARK = '🏮';

function lanternRow(state) {
  const lit = Math.min(state.lanternsLit, ROUND_WORD_TARGET);
  let row = '';
  for (let i = 0; i < ROUND_WORD_TARGET; i += 1) {
    row += `<span class="lantern ${i < lit ? 'lit' : 'dark'}" aria-hidden="true">${i < lit ? LANTERN_LIT : LANTERN_DARK}</span>`;
  }
  return row;
}

function chainTiles(state) {
  if (state.chain.length === 0) {
    return '<p class="chain-empty">Your chain starts here — type any word.</p>';
  }
  return state.chain.map((word, index) => {
    const points = scoreWord(word, state.lanternLetters, index + 1);
    void points;
    const arrow = index === 0 ? '' : '<span class="chain-arrow" aria-hidden="true">→</span>';
    return `${arrow}<span class="chain-word">${word}</span>`;
  }).join('');
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

function glowLetters(state) {
  return state.lanternLetters.map((letter) => `<span class="glow-letter">${letter.toUpperCase()}</span>`).join(' ');
}

function titleScreen(state, best) {
  return `
    <section class="panel title-panel">
      <p class="kicker">A WORD-CHAIN GAME UNDER THE LANTERNS</p>
      <h1 class="game-title">CHAINLIGHT</h1>
      <p class="tagline">Link words, light lanterns, outshine the night.</p>
      <div class="lanterns" aria-label="Ten lanterns">${lanternRow(state)}</div>
      <p class="best-line">${best > 0 ? `Best score so far: <strong>${best}</strong>` : 'No score yet — be the first to light the row.'}</p>
      <div class="button-row">
        <button id="start-button" class="button primary" type="button">▶ Start a round</button>
        <button id="howto-button" class="button" type="button">? How to play</button>
      </div>
      <p class="tiny-rules">Chain words together — each new word starts with the last letter of the one before.
      Glowing lantern letters are worth bonus points. 90 seconds, 10 words, one chain.</p>
    </section>`;
}

function howtoScreen() {
  return `
    <section class="panel howto-panel">
      <h2>How to play</h2>
      <h3>The chain rule</h3>
      <p>Every word you play must <strong>start with the last letter</strong> of the word before it.
      Play <strong>apple</strong>, then a word starting with <strong>E</strong> — like <strong>eagle</strong> —
      then one starting with <strong>E</strong> again, and so on. The first word can be anything.</p>
      <h3>The lantern twist</h3>
      <p>Three letters glow gold — the <strong>lantern letters</strong>. Any word holding one earns
      <strong>+15 bonus points</strong> per glowing letter and lights an extra lantern.
      The glow moves to new letters every 3 words, so chase it while it lasts.</p>
      <h3>Scoring &amp; the round</h3>
      <ul>
        <li>Each word scores <strong>10 points per letter</strong>, plus lantern bonuses, plus a chain bonus that grows as the chain gets longer.</li>
        <li>Words must be at least <strong>3 letters</strong>, in the Lantern Book (2,000 everyday words), and never repeated in a round.</li>
        <li>A round ends when you link <strong>10 words</strong> or the <strong>90-second</strong> candle burns out.</li>
        <li>Stuck? The <strong>Hint</strong> button reveals a word that fits — you get 3 per round.</li>
      </ul>
      <h3>Controls</h3>
      <ul>
        <li><strong>Type</strong> letters, then <strong>Enter</strong> to play the word · <strong>Backspace</strong> to fix it</li>
        <li><strong>Click</strong> Start, Hint, How to play, and Play again · <strong>M</strong> mute · <strong>Esc</strong> back to title</li>
      </ul>
      <div class="button-row">
        <button id="start-button" class="button primary" type="button">▶ Start a round</button>
        <button id="back-button" class="button" type="button">← Back to title</button>
      </div>
    </section>`;
}

function playScreen(state) {
  const required = nextLetter(state);
  const scored = state.lastScored;
  const scoredLine = scored === null ? '' : `
    <p class="scored-line">Last word: <strong>${scored.word}</strong> —
    ${scored.base} for letters${scored.glow > 0 ? ` + ${scored.glow} lantern` : ''}${scored.chain > 0 ? ` + ${scored.chain} chain` : ''} = <strong>+${scored.total}</strong></p>`;
  return `
    <section class="panel play-panel">
      <div class="hud">
        <div class="hud-item"><span class="hud-label">SCORE</span><span class="hud-value" id="score-value">${state.score}</span></div>
        <div class="hud-item"><span class="hud-label">CANDLE</span><span class="hud-value ${state.secondsLeft <= 15 ? 'urgent' : ''}" id="time-value">${formatTime(state.secondsLeft)}</span></div>
        <div class="hud-item"><span class="hud-label">CHAIN</span><span class="hud-value">${state.chain.length} / ${ROUND_WORD_TARGET}</span></div>
        <div class="hud-item"><span class="hud-label">HINTS</span><span class="hud-value">${state.hintsLeft} left</span></div>
      </div>
      <div class="lanterns" aria-label="Lanterns lit">${lanternRow(state)}</div>
      <p class="glow-line">Lantern letters glow: ${glowLetters(state)} — words holding one earn +15 each</p>
      <div class="chain-strip" id="chain-strip">${chainTiles(state)}</div>
      <p class="next-letter">Next word must start with <span class="required-letter">${required}</span></p>
      <div class="word-entry">
        <input id="word-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
          placeholder="type a word…" aria-label="Your word" value="${state.typed}">
        <button id="submit-button" class="button primary" type="button">Play word ⏎</button>
        <button id="hint-button" class="button" type="button">💡 Hint (${state.hintsLeft})</button>
      </div>
      <p class="feedback ${state.feedbackKind}" id="feedback-line" role="status">${state.feedback}</p>
      ${scoredLine}
      <div class="button-row small-row">
        <button id="howto-button" class="button" type="button">? How to play</button>
        <button id="quit-button" class="button" type="button">✕ End round</button>
        <button id="mute-button" class="button" type="button">${isMuted() ? '🔇 Unmute (M)' : '🔊 Mute (M)'}</button>
      </div>
    </section>`;
}

function endScreen(state) {
  const headline = state.endReason === 'target'
    ? 'The whole row is lit — chain complete!'
    : 'The candle burned out — the round is over.';
  const best = state.bestWord === null
    ? 'No word was played.'
    : `Best word: <strong>${state.bestWord.word}</strong> (+${state.bestWord.points} points)`;
  return `
    <section class="panel end-panel">
      <p class="kicker">ROUND OVER</p>
      <h2>${headline}</h2>
      <p class="final-score">Final score: <strong>${state.score}</strong></p>
      <div class="lanterns" aria-label="Lanterns lit">${lanternRow(state)}</div>
      <ul class="results-list">
        <li>Words linked: <strong>${state.chain.length} / ${ROUND_WORD_TARGET}</strong></li>
        <li>Lanterns lit: <strong>${state.lanternsLit}</strong></li>
        <li>${best}</li>
        <li>Chain: <strong>${state.chain.join(' → ') || '—'}</strong></li>
      </ul>
      <div class="button-row">
        <button id="again-button" class="button primary" type="button">↻ Play again</button>
        <button id="back-button" class="button" type="button">← Back to title</button>
      </div>
    </section>`;
}

/** Paint the current screen into #app and announce it for screen readers. */
export function renderGame(app, state, best) {
  let html = '';
  if (state.screen === 'howto') html = howtoScreen();
  else if (state.screen === 'play') html = playScreen(state);
  else if (state.screen === 'end') html = endScreen(state);
  else html = titleScreen(state, best);
  app.innerHTML = html;
  const status = document.getElementById('status');
  if (status) status.textContent = state.feedback;
}
