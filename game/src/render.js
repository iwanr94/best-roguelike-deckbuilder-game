// Rendering: one function per screen, HTML strings into #app. Combat is the heart —
// hero and enemies face off under their intent badges, the hand fans along the bottom
// beside the energy orb and the draw/discard piles, and the map strip stays on top.

import { cardHtml, deckOverlay, hpBar, mapStrip, statusChips, topBar } from './components.js';
import { endScreen, mapScreen, restScreen, rewardScreen, shopScreen, titleScreen, treasureScreen } from './screens.js';
import { enemyArt, heroArt } from './art.js';
import { ENEMY_DEFS, intentLabel } from './enemies.js';
import { cardDef } from './cards.js';

function enemyHtml(enemy, ui) {
  const def = ENEMY_DEFS[enemy.defId];
  const intent = intentLabel(enemy.intent, enemy.strength);
  const dead = enemy.hp <= 0;
  const targetable = ui.selectedCardUid !== null && !dead;
  return `<div class="fighter enemy ${dead ? 'fighter-dead' : ''} ${targetable ? 'enemy-targetable' : ''}"
      data-enemy="${enemy.uid}" ${targetable ? `data-action="enemy" data-arg="${enemy.uid}"` : ''}>
    <div class="intent ${intent.cls}" title="Intent: what ${enemy.name} will do next turn">
      <span class="intent-icon">${intent.icon}</span> ${intent.text}
      <span class="intent-label">intent</span></div>
    <div class="fighter-art">${enemyArt(def)}</div>
    <div class="fighter-name">${enemy.name}${def.elite ? ' ♛' : ''}${def.boss ? ' 🔔' : ''}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    ${statusChips(enemy)}
  </div>`;
}

function heroHtml(run, combat) {
  const powers = Object.entries(combat.powers).map(([id, n]) => {
    const label = { emberArmor: `♜ Armor ${n}`, infernoHeart: `♥ Inferno ${n}`, phoenix: '🕊 Phoenix' }[id] || id;
    return `<span class="chip chip-power">${label}</span>`;
  }).join('');
  return `<div class="fighter hero" data-hero="1">
    <div class="intent intent-hero"><span class="intent-icon">🕯</span> your move
      <span class="intent-label">turn ${combat.turn}</span></div>
    <div class="fighter-art">${heroArt()}</div>
    <div class="fighter-name">The Lantern Keeper</div>
    ${hpBar(run.hp, run.maxHp)}
    ${statusChips(combat)}
    ${powers ? `<div class="chips">${powers}</div>` : ''}
  </div>`;
}

function handHtml(combat, ui) {
  const n = combat.hand.length;
  return combat.hand.map((card, i) => {
    const def = cardDef(card);
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.5 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 7 : 0;
    return cardHtml(card, {
      action: 'card', arg: card.uid, hotkey: i + 1, rot, lift,
      selected: ui.selectedCardUid === card.uid,
      unaffordable: def.cost > combat.energy,
    });
  }).join('');
}

function combatScreen(run, ui) {
  const combat = run.combat;
  const selected = combat.hand.find((c) => c.uid === ui.selectedCardUid);
  const prompt = selected
    ? `Choose a target for <b>${cardDef(selected).name}</b> — click an enemy (Esc to cancel)`
    : combat.log;
  return `<main class="screen combat-screen">
    ${mapStrip(run)}
    <section class="arena">
      ${heroHtml(run, combat)}
      <div class="arena-mid">
        <div class="vs-badge">${combat.nodeType === 'boss' ? '🔔 BOSS' : combat.nodeType === 'elite' ? '♛ ELITE' : '⚔'}</div>
        <p class="combat-log">${prompt}</p>
      </div>
      <div class="enemies">${combat.enemies.map((e) => enemyHtml(e, ui)).join('')}</div>
    </section>
    <section class="hand-row">
      <div class="pile" title="Draw pile — your deck, shuffled">
        <span class="pile-icon">🂠</span><b>${combat.drawPile.length}</b><span>DECK</span></div>
      <div class="energy-orb" title="Energy: spend it to play cards, refills each turn">
        <b>${combat.energy}/${combat.maxEnergy}</b><span>ENERGY</span></div>
      <div class="hand">${handHtml(combat, ui) || '<p class="dim hand-empty">Hand empty — end the turn.</p>'}</div>
      <div class="pile" title="Discard pile">
        <span class="pile-icon">🂡</span><b>${combat.discardPile.length}</b><span>DISCARD</span></div>
      <div class="pile pile-exhaust" title="Exhausted cards are gone for this combat">
        <span class="pile-icon">♨</span><b>${combat.exhaustPile.length}</b><span>EXHAUST</span></div>
      <button class="btn btn-endturn" data-action="end-turn">END<br>TURN <span class="key-hint">E</span></button>
    </section>
  </main>`;
}

export function renderApp(run, ui) {
  let body = '';
  switch (run.screen) {
    case 'title': body = titleScreen(run); break;
    case 'map': body = mapScreen(run); break;
    case 'combat': body = combatScreen(run, ui); break;
    case 'reward': body = rewardScreen(run); break;
    case 'rest': body = restScreen(run, ui); break;
    case 'shop': body = shopScreen(run, ui); break;
    case 'treasure': body = treasureScreen(run); break;
    case 'victory': body = endScreen(run, true); break;
    case 'defeat': body = endScreen(run, false); break;
    default: body = titleScreen(run);
  }
  const showTop = run.screen !== 'title';
  return `${showTop ? topBar(run, ui) : ''}${body}${ui.deckOpen ? deckOverlay(run) : ''}`;
}
