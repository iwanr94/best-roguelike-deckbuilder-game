// The turn engine. Player turn: energy refills, draw five, play cards in any order while
// energy lasts, end turn when you mean it. Then Burn ticks, enemies act on the intents they
// showed you, and new intents are rolled. Every function returns fx events (damage numbers,
// heals, deaths) so render.js can make hits land without the engine knowing about the DOM.

import { ENEMY_DEFS, encounterFor, chooseIntent } from './enemies.js';
import { cardDef, cardOps } from './cards.js';
import { randInt, shuffle } from './rng.js';
import { hasRelic, heal } from './state.js';

let nextEnemyUid = 1;

function spawnEnemy(run, defId, floor) {
  const def = ENEMY_DEFS[defId];
  const hp = randInt(run.rng, def.hp[0], def.hp[1]) + (def.boss || def.elite || floor < 5 ? 0 : floor - 4);
  const enemy = {
    uid: nextEnemyUid++, defId, name: def.name, hp, maxHp: hp, block: 0,
    strength: 0, burn: 0, weak: 0, vuln: 0, intent: null, lastMove: null, summoned: false,
  };
  enemy.intent = chooseIntent(run.rng, enemy);
  return enemy;
}

export function startCombat(run, node) {
  const defIds = encounterFor(run.rng, node.floor, node.type);
  const combat = {
    nodeType: node.type, floor: node.floor,
    enemies: defIds.map((id) => spawnEnemy(run, id, node.floor)),
    hand: [], drawPile: shuffle(run.rng, run.deck.slice()),
    discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3 + (hasRelic(run, 'emberCrown') ? 1 : 0),
    block: hasRelic(run, 'brassKey') ? 6 : 0,
    strength: hasRelic(run, 'warDrum') ? 1 : 0, dexterity: 0,
    weak: 0, vuln: 0, powers: {}, turn: 0, over: null,
    log: node.type === 'boss' ? 'The Hollow Bell tolls. It has been waiting for your light.'
      : node.type === 'elite' ? 'Something old guards this room. A relic glints behind it.'
        : 'The lantern flares. They have seen you.',
  };
  if (hasRelic(run, 'oilFlask')) for (const e of combat.enemies) e.burn += 3;
  run.combat = combat;
  beginPlayerTurn(run, combat, []);
  return combat;
}

function drawCards(run, combat, count, events) {
  for (let i = 0; i < count; i += 1) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = shuffle(run.rng, combat.discardPile);
      combat.discardPile = [];
      events.push({ kind: 'reshuffle' });
    }
    if (combat.hand.length >= 10) break;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, combat, events) {
  combat.turn += 1;
  run.stats.turns += 1;
  combat.energy = combat.maxEnergy;
  if (combat.turn > 1) combat.block = 0;
  if (combat.powers.emberArmor) combat.block += combat.powers.emberArmor;
  if (combat.powers.infernoHeart) {
    for (const e of living(combat)) e.burn += combat.powers.infernoHeart;
  }
  const draw = 5 + (combat.turn === 1 && hasRelic(run, 'secondLantern') ? 1 : 0);
  drawCards(run, combat, draw, events);
}

export function living(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

function damageEnemy(run, combat, enemy, raw, events, pierce = false) {
  if (enemy.hp <= 0) return 0;
  let amount = raw;
  if (!pierce && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, amount);
    enemy.block -= absorbed;
    amount -= absorbed;
    if (absorbed > 0) events.push({ kind: 'blocked', target: enemy.uid, amount: absorbed });
  }
  enemy.hp -= amount;
  run.stats.damageDealt += amount;
  events.push({ kind: 'damage', target: enemy.uid, amount });
  if (enemy.hp <= 0) {
    events.push({ kind: 'death', target: enemy.uid, name: enemy.name });
    combat.log = `${enemy.name} crumbles into ash.`;
  } else if (enemy.defId === 'hollowBell' && !enemy.summoned && enemy.hp <= enemy.maxHp / 2) {
    enemy.summoned = true;
    const imp = spawnEnemy(run, 'cinderImp', combat.floor);
    combat.enemies.push(imp);
    combat.log = 'The Bell cracks — a Cinder Imp spills out!';
    events.push({ kind: 'summon', target: imp.uid });
  }
  return amount;
}

function damagePlayer(run, combat, raw, events) {
  let amount = raw;
  if (combat.block > 0) {
    const absorbed = Math.min(combat.block, amount);
    combat.block -= absorbed;
    amount -= absorbed;
    if (absorbed > 0) events.push({ kind: 'blocked', target: 'hero', amount: absorbed });
  }
  run.hp -= amount;
  events.push({ kind: 'damage', target: 'hero', amount });
  if (run.hp <= 0 && combat.powers.phoenix) {
    run.hp = combat.powers.phoenix;
    delete combat.powers.phoenix;
    combat.log = 'The Phoenix Verse burns — you rise again!';
    events.push({ kind: 'phoenix', target: 'hero', amount: run.hp });
  }
  return amount;
}

function attackDamage(base, strength, attackerWeak, targetVuln) {
  let dmg = base + strength;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

// Play a card from hand. `targetUid` names the enemy for single-target cards.
// Returns fx events, or null if the play is not legal (energy / target / combat over).
export function playCard(run, combat, cardUid, targetUid) {
  if (combat.over) return null;
  const index = combat.hand.findIndex((c) => c.uid === cardUid);
  if (index === -1) return null;
  const card = combat.hand[index];
  const def = cardDef(card);
  if (def.cost > combat.energy) return null;
  const target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0) || living(combat)[0];
  if (def.target === 'enemy' && !target) return null;

  combat.energy -= def.cost;
  combat.hand.splice(index, 1);
  run.stats.cardsPlayed += 1;
  const events = [{ kind: 'cardPlayed', cardUid, name: def.name }];

  for (const op of cardOps(card)) {
    const targets = op.scope === 'all' ? living(combat)
      : op.scope === 'random' ? null : target ? [target] : [];
    switch (op.op) {
      case 'damage': {
        const hits = op.hits || 1;
        for (let h = 0; h < hits; h += 1) {
          const pool = op.scope === 'random' ? living(combat) : targets;
          if (pool.length === 0) break;
          const chosen = op.scope === 'random'
            ? pool[Math.floor(run.rng() * pool.length)] : pool;
          for (const e of (Array.isArray(chosen) ? chosen : [chosen])) {
            damageEnemy(run, combat, e,
              attackDamage(op.n, combat.strength, combat.weak, e.vuln), events);
          }
        }
        break;
      }
      case 'detonate': {
        if (target && target.burn > 0) {
          const amount = target.burn * op.mult;
          target.burn = 0;
          damageEnemy(run, combat, target, amount, events, true);
        } else if (target) damageEnemy(run, combat, target, 2, events);
        break;
      }
      case 'damageFromBlock':
        if (target) damageEnemy(run, combat, target, combat.block * op.mult, events);
        break;
      case 'block': combat.block += op.n + combat.dexterity; events.push({ kind: 'block', target: 'hero', amount: op.n + combat.dexterity }); break;
      case 'draw': drawCards(run, combat, op.n, events); break;
      case 'energy': combat.energy += op.n; events.push({ kind: 'energy', amount: op.n }); break;
      case 'burn': for (const e of targets) { e.burn += op.n; events.push({ kind: 'status', target: e.uid, text: `Burn ${e.burn}` }); } break;
      case 'weak': for (const e of targets) e.weak += op.n; break;
      case 'vuln': for (const e of targets) e.vuln += op.n; break;
      case 'strength': combat.strength += op.n; break;
      case 'dexterity': combat.dexterity += op.n; break;
      case 'heal': { const got = heal(run, op.n); events.push({ kind: 'heal', target: 'hero', amount: got }); break; }
      case 'gold': run.gold += op.n; run.stats.goldEarned += op.n; events.push({ kind: 'gold', amount: op.n }); break;
      case 'loseHp': run.hp -= op.n; events.push({ kind: 'damage', target: 'hero', amount: op.n }); break;
      case 'power': combat.powers[op.id] = (combat.powers[op.id] || 0) + op.n; break;
      default: break;
    }
  }

  if (def.type === 'power' || def.exhaust) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  checkCombatEnd(run, combat, events);
  return events;
}

function checkCombatEnd(run, combat, events) {
  if (living(combat).length === 0) {
    combat.over = 'won';
    run.stats.battlesWon += 1;
    events.push({ kind: 'combatWon' });
  } else if (run.hp <= 0) {
    combat.over = 'lost';
    events.push({ kind: 'combatLost' });
  }
}

// End the player turn: discard the hand, Burn ticks, enemies act on their shown intents,
// statuses decay, fresh intents roll, and the next player turn begins.
export function endTurn(run, combat) {
  if (combat.over) return [];
  const events = [{ kind: 'turnEnded' }];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of living(combat)) {
    if (enemy.burn > 0) {
      damageEnemy(run, combat, enemy, enemy.burn, events, true);
      enemy.burn = Math.max(0, enemy.burn - 1);
    }
  }
  checkCombatEnd(run, combat, events);
  if (combat.over) return events;

  for (const enemy of living(combat)) {
    enemy.block = 0;
    const move = enemy.intent;
    enemy.lastMove = move;
    events.push({ kind: 'enemyActs', target: enemy.uid, move: move.kind });
    if (move.kind === 'attack' || move.kind === 'attackHex') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h += 1) {
        damagePlayer(run, combat, attackDamage(move.n, enemy.strength, enemy.weak, combat.vuln), events);
      }
      if (move.kind === 'attackHex') combat[move.status] += move.turns;
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      if (move.strength) enemy.strength += move.strength;
      if (move.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.heal);
    } else if (move.kind === 'buff') {
      enemy.strength += move.strength;
    } else if (move.kind === 'hex') {
      combat[move.status] += move.n;
      combat.log = `${enemy.name} hexes you: ${move.status === 'weak' ? 'Weak' : 'Vulnerable'} ${move.n}.`;
    }
    if (run.hp <= 0) break;
  }
  checkCombatEnd(run, combat, events);
  if (combat.over) return events;

  combat.weak = Math.max(0, combat.weak - 1);
  combat.vuln = Math.max(0, combat.vuln - 1);
  for (const enemy of combat.enemies) {
    enemy.weak = Math.max(0, enemy.weak - 1);
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    if (enemy.hp > 0) enemy.intent = chooseIntent(run.rng, enemy);
  }
  beginPlayerTurn(run, combat, events);
  return events;
}
