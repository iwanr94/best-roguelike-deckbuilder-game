// The non-combat screens: title, choosing a road on the map, card rewards, resting,
// shopping, treasure, and the end of the run — victory at the Bell or defeat in the dark.

import { cardHtml, fullMap, hpBar } from './components.js';
import { heroArt } from './art.js';
import { RELICS } from './cards.js';

export function titleScreen(run) {
  return `<main class="screen title-screen">
    <div class="title-hero">${heroArt()}</div>
    <div class="title-main">
      <h1 class="game-title">ASHEN<br>LANTERN</h1>
      <p class="tagline">A roguelike deckbuilder. Climb the drowned lighthouse, build a deck
        of ember and ash, read every enemy's intent — and silence the Hollow Bell.</p>
      <ul class="howto">
        <li>🂠 <b>Hand &amp; deck:</b> draw 5 cards a turn; winning rooms adds new cards to your deck.</li>
        <li>⚡ <b>Energy:</b> 3 per turn. Spend it on attacks, block and combos — Burn, then Detonate.</li>
        <li>⚔ <b>Intents:</b> enemies show their next move. Block the big hit, punish the buff.</li>
        <li>🗺 <b>Map:</b> nine floors of branching rooms — battles, elites, rests, shops — then the boss.</li>
      </ul>
      <button class="btn btn-big" data-action="start-run">🕯 Begin the climb</button>
      <p class="dim small">Mouse or keys 1–7 to play cards · E ends the turn · M mutes</p>
    </div>
    <div class="title-map"><h3>The road ahead</h3>${fullMap(run, false)}</div>
  </main>`;
}

export function mapScreen(run) {
  return `<main class="screen map-screen">
    <h2 class="screen-title">Choose your road</h2>
    <p class="dim">${run.message || 'Glowing rooms are within reach. Elites guard relics; rests mend or upgrade.'}</p>
    ${fullMap(run, true)}
    <p class="dim small">Your deck: ${run.deck.length} cards · ♥ ${run.hp}/${run.maxHp} · ◉ ${run.gold} gold
      ${run.relics.length ? `· relics: ${run.relics.map((id) => RELICS[id].glyph).join(' ')}` : ''}</p>
  </main>`;
}

export function rewardScreen(run) {
  const r = run.reward;
  const choices = r.cardChoices.map((card, i) =>
    cardHtml(card, { action: 'reward-pick', arg: i })).join('');
  const relic = r.relic ? `<div class="reward-relic">Relic claimed: <b>${RELICS[r.relic].glyph} ${RELICS[r.relic].name}</b>
    — ${RELICS[r.relic].text}</div>` : '';
  return `<main class="screen reward-screen">
    <h2 class="screen-title">✦ Victory ✦</h2>
    <p class="reward-gold">Spoils: <b>◉ ${r.gold} gold</b>${r.healed ? ` · healed ${r.healed} HP` : ''}</p>
    ${relic}
    <h3>Add a card to your deck</h3>
    <div class="reward-choices">${choices}</div>
    <button class="btn" data-action="reward-skip">Skip — take ◉ 15 gold instead</button>
  </main>`;
}

export function restScreen(run, ui) {
  if (ui.picking === 'upgrade') {
    const cards = run.deck.filter((c) => !c.up)
      .map((c) => cardHtml(c, { action: 'upgrade-pick', arg: c.uid })).join('');
    return `<main class="screen"><h2 class="screen-title">✚ Forge a card</h2>
      <p class="dim">Choose a card to upgrade for the rest of the run.</p>
      <div class="deck-grid">${cards}</div></main>`;
  }
  const healAmount = Math.round(run.maxHp * 0.3);
  return `<main class="screen rest-screen">
    <h2 class="screen-title">✚ A quiet landing</h2>
    <p class="dim">The lantern dims. Somewhere above, the Bell is listening.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">
        <span class="choice-icon">✚</span><b>Rest</b>
        <span>Heal ${healAmount} HP<br>(${run.hp} → ${Math.min(run.maxHp, run.hp + healAmount)})</span></button>
      <button class="choice-card" data-action="rest-upgrade">
        <span class="choice-icon">⚒</span><b>Forge</b>
        <span>Upgrade a card<br>in your deck</span></button>
    </div>
    ${hpBar(run.hp, run.maxHp)}
  </main>`;
}

export function shopScreen(run, ui) {
  if (ui.picking === 'remove') {
    const cards = run.deck.map((c) => cardHtml(c, { action: 'remove-pick', arg: c.uid })).join('');
    return `<main class="screen"><h2 class="screen-title">$ Burn a card from your deck</h2>
      <p class="dim">A thinner deck draws its best cards more often.</p>
      <div class="deck-grid">${cards}</div>
      <button class="btn" data-action="shop-back">Back</button></main>`;
  }
  const stock = run.shopStock.map((item, i) =>
    cardHtml(item.card, { action: 'shop-buy', arg: i, price: item.price, unaffordable: run.gold < item.price })).join('');
  return `<main class="screen shop-screen">
    <h2 class="screen-title">$ The Ash Merchant</h2>
    <p class="dim">“Cards for the climb, keeper. Gold for my fire.” You have ◉ ${run.gold}.</p>
    <div class="reward-choices">${stock || '<p class="dim">Sold out.</p>'}</div>
    <div class="choice-row">
      <button class="choice-card small-choice" data-action="shop-heal" ${run.gold < 30 ? 'disabled' : ''}>
        <span class="choice-icon">✚</span><b>Tonic</b><span>Heal 18 HP · ◉ 30</span></button>
      <button class="choice-card small-choice" data-action="shop-remove" ${run.gold < 50 ? 'disabled' : ''}>
        <span class="choice-icon">♨</span><b>Card removal</b><span>Burn a card · ◉ 50</span></button>
      <button class="choice-card small-choice" data-action="leave-room">
        <span class="choice-icon">➤</span><b>Leave</b><span>Back to the map</span></button>
    </div>
  </main>`;
}

export function treasureScreen(run) {
  const r = run.reward;
  return `<main class="screen treasure-screen">
    <h2 class="screen-title">◆ A drowned cache</h2>
    <div class="treasure-chest">◆</div>
    <p>Inside, dry against all reason: <b>◉ ${r.gold} gold</b>
      ${r.relic ? `and the <b>${RELICS[r.relic].glyph} ${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text}` : ''}</p>
    <button class="btn btn-big" data-action="leave-room">Take it and climb on</button>
  </main>`;
}

export function endScreen(run, won) {
  const s = run.stats;
  const deck = run.deck.map((c) => cardHtml(c, { small: true })).join('');
  return `<main class="screen end-screen">
    <h2 class="screen-title ${won ? 'victory-title' : 'defeat-title'}">${won ? '🔔 THE BELL IS SILENT' : '🕯 THE LANTERN GOES OUT'}</h2>
    <p class="tagline">${won
      ? 'Dawn breaks over the drowned lighthouse. Your deck of ember and ash carried the light all the way up.'
      : 'The dark keeps what it catches. But every run deals a new hand — climb again.'}</p>
    <div class="stats-grid">
      <div><b>${s.battlesWon}</b><span>battles won</span></div>
      <div><b>${run.deck.length}</b><span>cards in final deck</span></div>
      <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${s.damageDealt}</b><span>damage dealt</span></div>
      <div><b>◉ ${s.goldEarned}</b><span>gold earned</span></div>
      <div><b>${run.relics.length}</b><span>relics claimed</span></div>
    </div>
    <h3>Your final deck</h3>
    <div class="deck-grid end-deck">${deck}</div>
    <button class="btn btn-big" data-action="restart">🕯 New run</button>
  </main>`;
}
