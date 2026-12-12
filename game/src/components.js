// Shared building blocks every screen uses: the top bar (health, gold, deck, relics),
// a card face, status chips, and the map of rooms — full-size for choosing a road,
// and as a slim strip that stays on screen during combat so the road ahead is always visible.

import { cardDef, cardName, describeCard, RELICS } from './cards.js';
import { NODE_META, reachableNodes } from './map.js';

export function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

export function topBar(run, ui) {
  const floor = run.currentNodeId
    ? (run.currentNodeId === 'boss' ? 'Bell Chamber' : `Floor ${Number(run.currentNodeId[1]) + 1} of 10`)
    : 'The climb begins';
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].glyph}</span>`).join('');
  return `<header class="topbar">
    <div class="brand">🕯 ASHEN LANTERN</div>
    <div class="topstat" title="Health">♥ ${hpBar(run.hp, run.maxHp, 'hpbar-top')}</div>
    <div class="topstat gold" title="Gold">◉ ${run.gold} gold</div>
    <button class="topstat btn-quiet" data-action="toggle-deck" title="View your deck">🂠 Deck ${run.deck.length}</button>
    <div class="topstat relics">${relics || '<span class="dim">no relics yet</span>'}</div>
    <div class="topstat dim">${floor}</div>
    <button class="topstat btn-quiet" data-action="mute" title="Mute (M)">${ui.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

export function statusChips(fighter) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="chip chip-block">⛨ ${fighter.block} Block</span>`);
  if (fighter.burn > 0) chips.push(`<span class="chip chip-burn">♨ Burn ${fighter.burn}</span>`);
  if (fighter.strength > 0) chips.push(`<span class="chip chip-str">▲ Str ${fighter.strength}</span>`);
  if (fighter.dexterity > 0) chips.push(`<span class="chip chip-str">▲ Dex ${fighter.dexterity}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="chip chip-weak">☾ Weak ${fighter.weak}</span>`);
  if (fighter.vuln > 0) chips.push(`<span class="chip chip-vuln">◎ Vuln ${fighter.vuln}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const classes = ['card', `card-${def.type}`, `rarity-${def.rarity}`];
  if (opts.selected) classes.push('card-selected');
  if (opts.unaffordable) classes.push('card-unaffordable');
  if (opts.small) classes.push('card-small');
  const style = `--hue:${def.hue};${opts.rot !== undefined ? `--rot:${opts.rot}deg;--lift:${opts.lift || 0}px;` : ''}`;
  const hotkey = opts.hotkey ? `<span class="card-hotkey">${opts.hotkey}</span>` : '';
  const price = opts.price !== undefined ? `<div class="card-price">◉ ${opts.price} gold</div>` : '';
  return `<button class="${classes.join(' ')}" style="${style}" ${opts.action ? `data-action="${opts.action}" data-arg="${opts.arg}"` : 'disabled'}
    title="${cardName(card)} — ${describeCard(card)}">
    <span class="card-cost" title="Energy cost">${def.cost}</span>${hotkey}
    <span class="card-name">${cardName(card)}</span>
    <span class="card-art">${def.glyph}</span>
    <span class="card-type">${def.type}${def.exhaust ? ' · exhaust' : ''}</span>
    <span class="card-text">${describeCard(card)}</span>
    ${price}
  </button>`;
}

// The slim map strip: every floor, every room, the boss at the end of the road.
export function mapStrip(run) {
  const reachable = new Set(reachableNodes(run.map, run.currentNodeId).map((n) => n.id));
  let cols = '';
  for (let floor = 0; floor <= 9; floor += 1) {
    const nodes = run.map.filter((n) => n.floor === floor);
    const dots = nodes.map((n) => {
      const cls = ['mapdot', `node-${n.type}`];
      if (n.id === run.currentNodeId) cls.push('mapdot-current');
      else if (n.visited) cls.push('mapdot-visited');
      else if (reachable.has(n.id) && run.screen === 'map') cls.push('mapdot-reachable');
      return `<span class="${cls.join(' ')}" title="Floor ${floor + 1}: ${NODE_META[n.type].label}">${NODE_META[n.type].icon}</span>`;
    }).join('');
    cols += `<div class="mapcol">${dots}<span class="mapfloor">${floor === 9 ? 'BOSS' : floor + 1}</span></div>`;
    if (floor < 9) cols += '<span class="maplink">›</span>';
  }
  return `<div class="mapstrip" title="The climb: nine floors of rooms, then the Hollow Bell">
    <span class="mapstrip-label">THE CLIMB<br>map of rooms →</span>${cols}</div>`;
}

// Full branching map for choosing the next room. Edges drawn as an SVG under the nodes.
export function fullMap(run, interactive) {
  const W = 880; const H = 330;
  const pos = (n) => n.type === 'boss'
    ? { x: W - 46, y: H / 2 }
    : { x: 52 + n.floor * ((W - 150) / 8), y: 58 + n.lane * ((H - 116) / 2) };
  const reachable = new Set(reachableNodes(run.map, run.currentNodeId).map((n) => n.id));
  let edges = '';
  for (const n of run.map) {
    for (const nextId of n.next) {
      const next = run.map.find((m) => m.id === nextId);
      const a = pos(n); const b = pos(next);
      const taken = n.visited && next.visited;
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="mapedge${taken ? ' mapedge-taken' : ''}"/>`;
    }
  }
  const nodes = run.map.map((n) => {
    const p = pos(n);
    const cls = ['mapnode', `node-${n.type}`];
    if (n.id === run.currentNodeId) cls.push('mapnode-current');
    else if (n.visited) cls.push('mapnode-visited');
    const canEnter = interactive && reachable.has(n.id);
    if (canEnter) cls.push('mapnode-reachable');
    const tag = canEnter ? 'button' : 'div';
    const attrs = canEnter ? `data-action="enter-node" data-arg="${n.id}"` : '';
    return `<${tag} class="${cls.join(' ')}" style="left:${p.x}px;top:${p.y}px" ${attrs}
      title="Floor ${n.floor + 1} — ${NODE_META[n.type].label}">${NODE_META[n.type].icon}
      <span class="mapnode-label">${n.type === 'boss' ? 'BOSS' : NODE_META[n.type].label.split(' ')[0]}</span></${tag}>`;
  }).join('');
  const legend = Object.entries(NODE_META)
    .map(([type, meta]) => `<span class="legend-item node-${type}">${meta.icon} ${meta.label}</span>`).join('');
  return `<div class="fullmap" style="width:${W}px;height:${H}px">
    <svg class="mapedges" width="${W}" height="${H}">${edges}</svg>${nodes}</div>
    <div class="maplegend">${legend}</div>`;
}

export function deckOverlay(run) {
  const cards = run.deck.map((c) => cardHtml(c, { small: true })).join('');
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-panel" >
      <h2>Your deck — ${run.deck.length} cards</h2>
      <div class="deck-grid">${cards}</div>
      <button class="btn" data-action="close-overlay">Close</button>
    </div></div>`;
}
