# Ashen Lantern

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/iwanr94/best-roguelike-deckbuilder-game/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/iwanr94/best-roguelike-deckbuilder-game/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A complete, original **roguelike deckbuilder** that runs offline in a desktop browser
from plain static files — no build step, no network requests, no libraries.

You are the Lantern Keeper, climbing a drowned lighthouse to silence **The Hollow Bell**.
Nine floors of branching rooms — battles, elites guarding relics, rests, shops and
treasure — then the boss. Your health, gold, relics and deck persist from room to room;
winning a battle offers a choice of new cards, so every run deals a different deck.

## How it plays

- **Deck & hand** — a 10-card starter deck (Ember Jabs, Ashen Guards, Kindle, Spark Toss);
  draw 5 cards each turn, discard the rest, reshuffle when the draw pile runs out.
  28 cards in all: attacks, skills and powers across common / uncommon / rare.
- **Energy** — 3 per turn, shown in the blue orb; unspent energy is lost, so sequencing matters.
- **Enemy intents** — every enemy telegraphs its next move (⚔ attack with exact damage,
  ⛨ defend, ▲ buff, ☾ hex) so you plan the turn around what is coming.
- **Combos** — lay **Burn** with Fan the Flames, cash it in with **Detonate**; **Stoke**
  Strength, then Twin Fangs; Expose for Vulnerable, then Heavy Maul; block up, then Riposte.
  Statuses: Burn, Weak, Vulnerable, Strength, Dexterity. Powers persist for the combat
  (Ember Armor, Inferno Heart, Phoenix Verse).
- **Map of rooms** — a branching climb that ends the run at the boss; the slim map strip
  stays on screen during combat so the road ahead is always visible.
- **Meta choices** — rest to heal or forge (upgrade) a card, shop for cards / tonics /
  card removal, risk elites for relics (8 relics that bend the rules).

Controls: mouse to play cards and pick targets, keys **1–7** to play hand cards,
**E** / Space to end the turn, **D** to view the deck, **M** to mute the synthesized SFX.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server. Deterministic screenshot
scenes: `?shot=play|start|reward|end&seed=1`.

Hand in the entry (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/src/cards.js` — every card and relic as data (ops the engine interprets); card text is generated from the same ops
- `game/src/enemies.js` — enemy definitions, encounters, intent selection and labels
- `game/src/map.js` — the branching nine-floor climb plus boss
- `game/src/combat.js` — the turn engine: energy, draw/discard/exhaust, statuses, intents, fx events
- `game/src/state.js` — run state that persists between rooms
- `game/src/render.js` / `screens.js` / `components.js` — combat view, non-combat screens, shared pieces (top bar, card face, maps)
- `game/src/art.js` — original SVG portraits drawn in code
- `game/src/fx.js` / `audio.js` — damage numbers, shakes, ember bursts; synthesized WebAudio SFX
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `game/src/main.js` — boot, screen flow, input
- `game/style/` — `base.css`, `combat.css`, `screens.css`
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — make.fun kit hand-in, unchanged

MIT licensed. All names, art and text are original.
