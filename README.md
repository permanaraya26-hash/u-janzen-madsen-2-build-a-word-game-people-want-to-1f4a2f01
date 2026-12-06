# CHAINLIGHT — a word-chain game under the lanterns

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/permanaraya26-hash/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/permanaraya26-hash/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A complete, original word game for make.fun's **Build a Word Game People Want to Play** bounty (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`). Under a row of paper lanterns, you link words into a chain — each new word must start with the last letter of the one before it — while three glowing lantern letters pay bonus points. Ten words or ninety seconds, one chain, and the whole row to light.

## The game

- **One clear mechanic, one twist**: the chain rule (each word starts with the previous word's last letter) plus glowing **lantern letters** — three letters worth +15 bonus points each and an extra lit lantern, moving to fresh letters every 3 words.
- **A round that ends**: link 10 words or beat the 90-second candle. The end screen shows your score, words linked, lanterns lit, best word, and the whole chain.
- **Readable feedback on every word**: accepted words fly onto the chain with their points broken down (letters + lantern + chain bonus); rejected words say exactly why — too short, wrong starting letter, not in the Lantern Book, or already used.
- **A book of 2,000 words**: everyday English, 3–10 letters, covering every starting letter, so a hint is always possible — and the Hint button (3 per round) reveals a word that fits.
- **Sound**: fully synthesised chimes and thuds (WebAudio, no audio files). Mute with M.
- **Offline**: static files under `game/`, zero network requests at runtime, no library vendored.

## Controls

- **Type** letters, then **Enter** to play the word · **Backspace** to fix it
- **Click** Start, Play word, Hint, How to play, Play again · **M** mute · **Esc** back to title

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No install, no network.

## Files

- `game/index.html` — the page; `game/styles.css` — the lantern-night look
- `game/src/wordlist.js` — the Lantern Book (2,000 words)
- `game/src/chain-rules.js` — the pure wordplay: chain rule, scoring, lantern letters, hints
- `game/src/game-state.js` — the round state: screens, chain, score, clock
- `game/src/render.js` — paints every screen from the state
- `game/src/input.js` — keyboard and mouse input
- `game/src/sounds.js` — synthesised WebAudio sounds
- `game/src/shots.js` — staged scenes for screenshots (`?shot=start|howto|play|end&seed=N`)
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
