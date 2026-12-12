// Ashen Lantern — boot and flow. This file owns the run and the screen transitions:
// title → map → rooms (combat / rest / shop / treasure) → reward → map … → the Bell.
// Combat rules live in combat.js, drawing in render.js, input arrives as data-action clicks.

import { createRun, gainGold, heal } from './state.js';
import { startCombat, playCard, endTurn, living } from './combat.js';
import { renderApp } from './render.js';
import { playEvents } from './fx.js';
import { sfx, toggleMute } from './audio.js';
import { CARD_DEFS, REWARD_POOL, RELICS, cardDef, makeCard } from './cards.js';
import { nodeById } from './map.js';
import { randInt, sampleDistinct } from './rng.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let run = createRun(seed);
const ui = { selectedCardUid: null, deckOpen: false, picking: null, muted: false };

const app = document.getElementById('app');
const status = document.getElementById('status');

function render() {
  app.innerHTML = renderApp(run, ui);
  status.textContent = `${run.screen}. Health ${run.hp} of ${run.maxHp}. Gold ${run.gold}. Deck ${run.deck.length} cards.`;
}

function grantRelic() {
  const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (unowned.length === 0) return null;
  const id = unowned[Math.floor(run.rng() * unowned.length)];
  run.relics.push(id);
  if (id === 'emberCrown') { run.maxHp -= 6; run.hp = Math.min(run.hp, run.maxHp); }
  if (id === 'deepPockets') run.gold += 40;
  return id;
}

function rollRewardCard() {
  const roll = run.rng();
  const rarity = roll < 0.62 ? 'common' : roll < 0.9 ? 'uncommon' : 'rare';
  const pool = REWARD_POOL.filter((id) => CARD_DEFS[id].rarity === rarity);
  return pool[Math.floor(run.rng() * pool.length)];
}

function makeReward(nodeType) {
  const gold = gainGold(run, nodeType === 'elite' ? randInt(run.rng, 45, 65) : randInt(run.rng, 18, 32));
  const healed = run.relics.includes('ironRations') ? heal(run, 4) : 0;
  const count = run.relics.includes('luckyCoin') ? 4 : 3;
  const ids = new Set();
  while (ids.size < count) ids.add(rollRewardCard());
  return {
    gold, healed,
    relic: nodeType === 'elite' ? grantRelic() : null,
    cardChoices: [...ids].map((id) => makeCard(id)),
  };
}

function afterCombat() {
  const combat = run.combat;
  if (!combat || !combat.over) return;
  setTimeout(() => {
    if (combat.over === 'lost') { run.screen = 'defeat'; }
    else if (combat.nodeType === 'boss') { run.screen = 'victory'; sfx.bell(); }
    else { run.reward = makeReward(combat.nodeType); run.screen = 'reward'; }
    ui.selectedCardUid = null;
    render();
  }, 1100);
}

function tryPlayCard(cardUid, targetUid = null) {
  const combat = run.combat;
  const card = combat.hand.find((c) => c.uid === cardUid);
  if (!card) return;
  const def = cardDef(card);
  if (def.cost > combat.energy) {
    combat.log = `Not enough energy for ${def.name} — it costs ${def.cost}, you have ${combat.energy}.`;
    render();
    return;
  }
  if (def.target === 'enemy' && !targetUid && living(combat).length > 1) {
    ui.selectedCardUid = ui.selectedCardUid === cardUid ? null : cardUid;
    render();
    return;
  }
  ui.selectedCardUid = null;
  const events = playCard(run, combat, cardUid, targetUid);
  render();
  if (events) playEvents(events);
  afterCombat();
}

function enterNode(id) {
  const node = nodeById(run.map, id);
  if (!node) return;
  node.visited = true;
  run.currentNodeId = id;
  ui.picking = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
    run.screen = 'combat';
    if (node.type === 'boss') sfx.bell();
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    const ids = sampleDistinct(run.rng, REWARD_POOL, 3);
    const price = { common: 45, uncommon: 75, rare: 120 };
    run.shopStock = ids.map((cid) => ({
      card: makeCard(cid),
      price: price[CARD_DEFS[cid].rarity] + randInt(run.rng, -8, 8),
    }));
    run.screen = 'shop';
  } else if (node.type === 'treasure') {
    run.reward = { gold: randInt(run.rng, 40, 70), relic: null, taken: false };
    run.screen = 'treasure';
  }
  render();
}

function toMap(message) {
  run.screen = 'map';
  run.message = message || '';
  ui.picking = null;
  render();
}

const ACTIONS = {
  'start-run': () => toMap('Nine floors between you and the Bell. Choose a first room.'),
  'enter-node': (id) => enterNode(id),
  card: (uid) => tryPlayCard(Number(uid)),
  enemy: (uid) => { if (ui.selectedCardUid !== null) tryPlayCard(ui.selectedCardUid, Number(uid)); },
  'end-turn': () => {
    const events = endTurn(run, run.combat);
    ui.selectedCardUid = null;
    render();
    playEvents(events);
    afterCombat();
  },
  'reward-pick': (i) => {
    const card = run.reward.cardChoices[Number(i)];
    run.deck.push(card);
    sfx.card();
    toMap(`${cardDef(card).name} joins your deck (${run.deck.length} cards). Choose the next room.`);
  },
  'reward-skip': () => { gainGold(run, 15); toMap('You leave the cards and take the gold.'); },
  'rest-heal': () => {
    const got = heal(run, Math.round(run.maxHp * 0.3));
    sfx.heal();
    toMap(`You rest and recover ${got} HP. The climb continues.`);
  },
  'rest-upgrade': () => { ui.picking = 'upgrade'; render(); },
  'upgrade-pick': (uid) => {
    const card = run.deck.find((c) => c.uid === Number(uid));
    if (card) card.up = true;
    sfx.gold();
    toMap(`${card ? cardDef(card).name : 'Card'}+ forged in lantern-fire.`);
  },
  'shop-buy': (i) => {
    const item = run.shopStock[Number(i)];
    if (!item || run.gold < item.price) return;
    run.gold -= item.price;
    run.deck.push(item.card);
    run.shopStock.splice(Number(i), 1);
    sfx.gold();
    render();
  },
  'shop-heal': () => { if (run.gold >= 30) { run.gold -= 30; heal(run, 18); sfx.heal(); render(); } },
  'shop-remove': () => { ui.picking = 'remove'; render(); },
  'shop-back': () => { ui.picking = null; render(); },
  'remove-pick': (uid) => {
    if (run.gold < 50) return;
    run.gold -= 50;
    run.deck = run.deck.filter((c) => c.uid !== Number(uid));
    ui.picking = null;
    sfx.death();
    render();
  },
  'leave-room': () => {
    if (run.screen === 'treasure' && run.reward && !run.reward.taken) {
      run.reward.taken = true;
      const gold = gainGold(run, run.reward.gold);
      const relic = grantRelic();
      sfx.gold();
      toMap(`Cache claimed: ◉ ${gold} gold${relic ? ` and the ${RELICS[relic].name}` : ''}.`);
      return;
    }
    toMap('');
  },
  restart: () => {
    run = createRun(Math.floor(Math.random() * 1e9));
    ui.selectedCardUid = null; ui.picking = null; ui.deckOpen = false;
    toMap('A new lantern, a new deck, the same Bell. Choose a first room.');
  },
  'toggle-deck': () => { ui.deckOpen = !ui.deckOpen; render(); },
  'close-overlay': () => { ui.deckOpen = false; render(); },
  mute: () => { ui.muted = toggleMute(); render(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'close-overlay' && event.target.closest('.overlay-panel')
      && !event.target.closest('button')) return;
  if (ACTIONS[action]) ACTIONS[action](el.dataset.arg);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { ACTIONS.mute(); return; }
  if (key === 'd') { ACTIONS['toggle-deck'](); return; }
  if (key === 'escape') { ui.selectedCardUid = null; ui.deckOpen = false; render(); return; }
  if (run.screen !== 'combat' || ui.deckOpen) return;
  if (key === 'e' || key === ' ') { event.preventDefault(); ACTIONS['end-turn'](); return; }
  const n = Number(key);
  if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) tryPlayCard(run.combat.hand[n - 1].uid);
});

const shot = params.get('shot');
if (shot) applyShot(run, shot);
render();
