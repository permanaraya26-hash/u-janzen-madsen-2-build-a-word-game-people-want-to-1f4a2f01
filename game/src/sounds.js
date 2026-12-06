// CHAINLIGHT — tiny synthesised sounds (WebAudio oscillators, no audio files).
// A lantern chime on a good word, a dull thud on a rejection, a little
// fanfare when the round ends. Mute with M; nothing plays before the first
// user gesture, so the title screen stays silent.

let audioContext = null;
let muted = false;

/** True while sound is silenced. */
export function isMuted() {
  return muted;
}

/** Flip the mute switch; returns the new state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (audioContext === null) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

/** Play one short note: `frequency` in Hz, `seconds` long, `kind` of wave. */
function playTone(frequency, seconds, kind, when = 0) {
  if (muted) return;
  const context = ensureContext();
  if (context === null) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = kind;
  oscillator.frequency.value = frequency;
  const start = context.currentTime + when;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.05);
}

/** Two rising notes: a word lit a lantern. */
export function playGoodWord() {
  playTone(523.25, 0.18, 'sine');
  playTone(783.99, 0.28, 'sine', 0.09);
}

/** One low note: the word did not fit the chain. */
export function playBadWord() {
  playTone(196.0, 0.22, 'triangle');
}

/** A short rising arpeggio: the round is over. */
export function playRoundEnd() {
  playTone(523.25, 0.2, 'sine');
  playTone(659.25, 0.2, 'sine', 0.12);
  playTone(783.99, 0.35, 'sine', 0.24);
}

/** A soft click for buttons. */
export function playClick() {
  playTone(880.0, 0.07, 'square');
}
