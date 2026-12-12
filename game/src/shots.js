// Deterministic screenshot scenes behind ?shot=play|start|reward|end&seed=1. Each scene
// drives the real run/combat state into a representative moment — mid-combat with intents
// showing, the title over the map, a card reward, and a finished run — so the screenshots
// are honest renders of the game itself, identical on every load with the same seed.

import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { nodeById } from './map.js';
import { floatText } from './fx.js';

function dressMap(run) {
  // A believable road so far, and a tempting road ahead, in the map strip / full map.
  const types = {
    f0l1: 'battle', f1l1: 'battle', f2l0: 'treasure', f3l1: 'battle',
    f4l0: 'elite', f4l1: 'shop', f4l2: 'battle', f5l1: 'rest',
    f6l0: 'battle', f6l2: 'elite', f7l1: 'shop', f8l1: 'rest',
  };
  for (const [id, type] of Object.entries(types)) {
    const node = nodeById(run.map, id);
    if (node) node.type = type;
  }
  for (const id of ['f0l1', 'f1l1', 'f2l0']) nodeById(run.map, id).visited = true;
  run.currentNodeId = 'f3l1';
  nodeById(run.map, 'f3l1').visited = true;
}

function dressRun(run) {
  dressMap(run);
  run.hp = 58; run.maxHp = 80; run.gold = 137;
  run.relics = ['brassKey', 'oilFlask'];
  run.deck = [
    'emberJab', 'emberJab', 'ashenGuard', 'ashenGuard', 'kindle', 'sparkToss',
    'twinFangs', 'cinderShield', 'fanFlames', 'stoke', 'detonate', 'sweepingArc',
    'expose', 'quickstep',
  ].map((id, i) => makeCard(id, i === 6 || i === 10));
}

function playScene(run) {
  dressRun(run);
  const node = nodeById(run.map, 'f3l1');
  const combat = startCombat(run, node);
  combat.turn = 3;
  combat.energy = 3; combat.maxEnergy = 3;
  combat.block = 9; combat.strength = 1;
  combat.enemies = [
    { uid: 901, defId: 'rustWarden', name: 'Rust Warden', hp: 29, maxHp: 43, block: 0,
      strength: 0, burn: 6, weak: 0, vuln: 2, intent: { kind: 'attack', n: 10 }, lastMove: null },
    { uid: 902, defId: 'gloomMoth', name: 'Gloom Moth', hp: 18, maxHp: 24, block: 0,
      strength: 0, burn: 3, weak: 0, vuln: 0, intent: { kind: 'hex', status: 'vuln', n: 2 }, lastMove: null },
  ];
  combat.hand = ['detonate', 'twinFangs', 'cinderShield', 'stoke', 'cataclysm']
    .map((id) => makeCard(id, id === 'twinFangs'));
  combat.drawPile = Array.from({ length: 7 }, () => makeCard('emberJab'));
  combat.discardPile = Array.from({ length: 4 }, () => makeCard('ashenGuard'));
  combat.exhaustPile = [makeCard('quickstep')];
  combat.log = 'Turn 3 — the Warden winds up for 10 and the Moth is hexing. Detonate the Burn, or block?';
  run.screen = 'combat';
  // Damage numbers mid-flight, exactly as a real hit leaves them.
  setTimeout(() => {
    const warden = document.querySelector('[data-enemy="901"]');
    const moth = document.querySelector('[data-enemy="902"]');
    if (warden) { const r = warden.getBoundingClientRect(); floatText(r.left + r.width / 2, r.top + 90, '-12', 'floater-damage'); }
    if (moth) { const r = moth.getBoundingClientRect(); floatText(r.left + r.width / 2, r.top + 118, 'Burn 3', 'floater-burn'); }
  }, 60);
}

function rewardScene(run) {
  dressRun(run);
  run.relics = ['brassKey', 'oilFlask', 'warDrum'];
  run.reward = {
    gold: 52, healed: 0, relic: 'warDrum',
    cardChoices: [makeCard('timeLantern'), makeCard('detonate', true), makeCard('glassStorm')],
  };
  run.screen = 'reward';
}

function endScene(run) {
  dressRun(run);
  run.hp = 38; run.gold = 214;
  run.relics = ['brassKey', 'oilFlask', 'warDrum', 'secondLantern'];
  run.deck.push(makeCard('cataclysm'), makeCard('emberArmor', true), makeCard('adrenalSurge'));
  run.stats = { battlesWon: 11, cardsPlayed: 96, damageDealt: 812, goldEarned: 463, turns: 41 };
  run.currentNodeId = 'boss';
  nodeById(run.map, 'boss').visited = true;
  run.screen = 'victory';
}

export function applyShot(run, shot) {
  if (shot === 'play') playScene(run);
  else if (shot === 'reward') rewardScene(run);
  else if (shot === 'end') endScene(run);
  else { // title: show the road ahead, untouched — no visited rooms yet
    dressMap(run);
    for (const n of run.map) n.visited = false;
    run.currentNodeId = null;
    run.screen = 'title';
  }
}
