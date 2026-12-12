// One run of the climb: the keeper's health, gold, deck and relics persist from room to
// room; only combat state (hand, energy, block) resets. A run ends at the Hollow Bell —
// win or lose, the deck you built is the story of the run.

import { makeRng } from './rng.js';
import { STARTER_DECK, makeCard } from './cards.js';
import { generateMap } from './map.js';

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: 80,
    maxHp: 80,
    gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    screen: 'title', // title | map | combat | reward | rest | shop | treasure | victory | defeat
    combat: null,
    reward: null,
    shopStock: null,
    message: '',
    stats: { battlesWon: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainGold(run, amount) {
  const bonus = hasRelic(run, 'deepPockets') ? Math.round(amount * 0.25) : 0;
  run.gold += amount + bonus;
  run.stats.goldEarned += amount + bonus;
  return amount + bonus;
}
