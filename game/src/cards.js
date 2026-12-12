// Every card in Ashen Lantern, as data. A card is a list of small ops (damage, block, draw,
// burn...) that combat.js interprets, so combos come from sequencing ops across cards:
// lay Burn with Fan the Flames, then cash it in with Detonate; Stoke Strength, then Twin Fangs.
// Card text is generated from the same ops, so what a card says is always what it does.

export const CARD_DEFS = {
  // ---- starting deck ----
  emberJab: { name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '✦', hue: 18,
    ops: [{ op: 'damage', n: 6 }], upOps: [{ op: 'damage', n: 9 }] },
  ashenGuard: { name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', glyph: '⛨', hue: 36,
    ops: [{ op: 'block', n: 6 }], upOps: [{ op: 'block', n: 9 }] },
  kindle: { name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', target: 'self', glyph: '♨', hue: 44,
    ops: [{ op: 'draw', n: 1 }, { op: 'burn', n: 1, scope: 'all' }],
    upOps: [{ op: 'draw', n: 2 }, { op: 'burn', n: 1, scope: 'all' }] },
  sparkToss: { name: 'Spark Toss', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '✧', hue: 28,
    ops: [{ op: 'damage', n: 3 }, { op: 'burn', n: 2 }], upOps: [{ op: 'damage', n: 5 }, { op: 'burn', n: 3 }] },

  // ---- common pool ----
  twinFangs: { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '⚔', hue: 12,
    ops: [{ op: 'damage', n: 4, hits: 2 }], upOps: [{ op: 'damage', n: 5, hits: 2 }] },
  cinderShield: { name: 'Cinder Shield', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '🛡', hue: 40,
    ops: [{ op: 'block', n: 7 }, { op: 'draw', n: 1 }], upOps: [{ op: 'block', n: 10 }, { op: 'draw', n: 1 }] },
  sweepingArc: { name: 'Sweeping Arc', cost: 2, type: 'attack', rarity: 'common', target: 'all', glyph: '☄', hue: 8,
    ops: [{ op: 'damage', n: 9, scope: 'all' }], upOps: [{ op: 'damage', n: 13, scope: 'all' }] },
  fanFlames: { name: 'Fan the Flames', cost: 1, type: 'skill', rarity: 'common', target: 'all', glyph: '♨', hue: 24,
    ops: [{ op: 'burn', n: 4, scope: 'all' }], upOps: [{ op: 'burn', n: 6, scope: 'all' }] },
  heavyMaul: { name: 'Heavy Maul', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', glyph: '⚒', hue: 4,
    ops: [{ op: 'damage', n: 15 }], upOps: [{ op: 'damage', n: 20 }] },
  sap: { name: 'Sap', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '☾', hue: 210,
    ops: [{ op: 'damage', n: 5 }, { op: 'weak', n: 2 }], upOps: [{ op: 'damage', n: 7 }, { op: 'weak', n: 3 }] },
  expose: { name: 'Expose', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', glyph: '◎', hue: 265,
    ops: [{ op: 'vuln', n: 2 }, { op: 'draw', n: 1 }], upOps: [{ op: 'vuln', n: 3 }, { op: 'draw', n: 1 }] },
  quickstep: { name: 'Quickstep', cost: 0, type: 'skill', rarity: 'common', target: 'self', glyph: '➤', hue: 150,
    ops: [{ op: 'draw', n: 2 }], upOps: [{ op: 'draw', n: 3 }], exhaust: true },
  mend: { name: 'Mend', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '✚', hue: 130,
    ops: [{ op: 'heal', n: 6 }], upOps: [{ op: 'heal', n: 10 }], exhaust: true },
  coinBite: { name: 'Coin Bite', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '◉', hue: 48,
    ops: [{ op: 'damage', n: 7 }, { op: 'gold', n: 6 }], upOps: [{ op: 'damage', n: 10 }, { op: 'gold', n: 9 }] },
  braceWall: { name: 'Brace Wall', cost: 2, type: 'skill', rarity: 'common', target: 'self', glyph: '▦', hue: 200,
    ops: [{ op: 'block', n: 13 }], upOps: [{ op: 'block', n: 18 }] },

  // ---- uncommon pool ----
  stoke: { name: 'Stoke', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', glyph: '▲', hue: 16,
    ops: [{ op: 'strength', n: 2 }], upOps: [{ op: 'strength', n: 3 }] },
  detonate: { name: 'Detonate', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '✸', hue: 32,
    ops: [{ op: 'detonate', mult: 3 }], upOps: [{ op: 'detonate', mult: 4 }] },
  adrenalSurge: { name: 'Adrenal Surge', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '⚡', hue: 52,
    ops: [{ op: 'energy', n: 2 }], upOps: [{ op: 'energy', n: 3 }], exhaust: true },
  emberArmor: { name: 'Ember Armor', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', glyph: '♜', hue: 38,
    ops: [{ op: 'power', id: 'emberArmor', n: 3 }], upOps: [{ op: 'power', id: 'emberArmor', n: 5 }] },
  infernoHeart: { name: 'Inferno Heart', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', glyph: '♥', hue: 0,
    ops: [{ op: 'power', id: 'infernoHeart', n: 2 }], upOps: [{ op: 'power', id: 'infernoHeart', n: 3 }] },
  glassStorm: { name: 'Glass Storm', cost: 2, type: 'attack', rarity: 'uncommon', target: 'random', glyph: '❖', hue: 185,
    ops: [{ op: 'damage', n: 3, hits: 5, scope: 'random' }], upOps: [{ op: 'damage', n: 4, hits: 5, scope: 'random' }] },
  secondWind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '↻', hue: 160,
    ops: [{ op: 'block', n: 4 }, { op: 'draw', n: 2 }], upOps: [{ op: 'block', n: 7 }, { op: 'draw', n: 2 }] },
  bloodPrice: { name: 'Blood Price', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '†', hue: 350,
    ops: [{ op: 'loseHp', n: 3 }, { op: 'energy', n: 2 }, { op: 'draw', n: 1 }],
    upOps: [{ op: 'loseHp', n: 2 }, { op: 'energy', n: 2 }, { op: 'draw', n: 2 }] },
  riposte: { name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '↩', hue: 220,
    ops: [{ op: 'damageFromBlock', mult: 1 }], upOps: [{ op: 'damageFromBlock', mult: 2 }] },

  // ---- rare pool ----
  cataclysm: { name: 'Cataclysm', cost: 3, type: 'attack', rarity: 'rare', target: 'all', glyph: '☀', hue: 20,
    ops: [{ op: 'damage', n: 20, scope: 'all' }, { op: 'burn', n: 5, scope: 'all' }],
    upOps: [{ op: 'damage', n: 27, scope: 'all' }, { op: 'burn', n: 7, scope: 'all' }] },
  timeLantern: { name: 'Time Lantern', cost: 2, type: 'skill', rarity: 'rare', target: 'self', glyph: '⌛', hue: 275,
    ops: [{ op: 'draw', n: 3 }, { op: 'energy', n: 1 }], upOps: [{ op: 'draw', n: 4 }, { op: 'energy', n: 2 }] },
  phoenixVerse: { name: 'Phoenix Verse', cost: 2, type: 'power', rarity: 'rare', target: 'self', glyph: '🕊', hue: 42,
    ops: [{ op: 'power', id: 'phoenix', n: 20 }], upOps: [{ op: 'power', id: 'phoenix', n: 32 }] },
  colossus: { name: 'Colossus Form', cost: 3, type: 'power', rarity: 'rare', target: 'self', glyph: '♞', hue: 14,
    ops: [{ op: 'strength', n: 4 }, { op: 'dexterity', n: 3 }], upOps: [{ op: 'strength', n: 6 }, { op: 'dexterity', n: 4 }] },
};

export const STARTER_DECK = [
  'emberJab', 'emberJab', 'emberJab', 'emberJab',
  'ashenGuard', 'ashenGuard', 'ashenGuard', 'ashenGuard',
  'kindle', 'sparkToss',
];

export const REWARD_POOL = Object.keys(CARD_DEFS).filter((id) => CARD_DEFS[id].rarity !== 'starter');

let nextUid = 1;
export function makeCard(id, up = false) {
  return { uid: nextUid++, id, up };
}

export function cardDef(card) {
  return CARD_DEFS[card.id];
}

export function cardOps(card) {
  const def = CARD_DEFS[card.id];
  return card.up && def.upOps ? def.upOps : def.ops;
}

export function cardName(card) {
  return CARD_DEFS[card.id].name + (card.up ? '+' : '');
}

const OP_TEXT = {
  damage: (o) => `Deal ${o.n}${o.hits ? ` × ${o.hits}` : ''} damage${o.scope === 'all' ? ' to ALL enemies' : o.scope === 'random' ? ' to random enemies' : ''}.`,
  block: (o) => `Gain ${o.n} Block.`,
  draw: (o) => `Draw ${o.n} card${o.n > 1 ? 's' : ''}.`,
  energy: (o) => `Gain ${o.n} Energy.`,
  burn: (o) => `Apply ${o.n} Burn${o.scope === 'all' ? ' to ALL enemies' : ''}.`,
  weak: (o) => `Apply ${o.n} Weak.`,
  vuln: (o) => `Apply ${o.n} Vulnerable.`,
  strength: (o) => `Gain ${o.n} Strength.`,
  dexterity: (o) => `Gain ${o.n} Dexterity.`,
  heal: (o) => `Heal ${o.n} HP.`,
  gold: (o) => `Gain ${o.n} gold.`,
  loseHp: (o) => `Lose ${o.n} HP.`,
  detonate: (o) => `Deal damage equal to the enemy's Burn × ${o.mult}, then remove its Burn.`,
  damageFromBlock: (o) => `Deal damage equal to your Block${o.mult > 1 ? ` × ${o.mult}` : ''}.`,
  power: (o) => ({
    emberArmor: `At the start of your turn, gain ${o.n} Block.`,
    infernoHeart: `At the start of your turn, apply ${o.n} Burn to ALL enemies.`,
    phoenix: `The first time you would die, heal ${o.n} HP instead.`,
  }[o.id] || ''),
};

export function describeCard(card) {
  const def = CARD_DEFS[card.id];
  const lines = cardOps(card).map((o) => OP_TEXT[o.op](o));
  if (def.exhaust) lines.push('Exhaust.');
  return lines.join(' ');
}

export const RELICS = {
  brassKey: { name: 'Brass Key', glyph: '⚷', text: 'Start each combat with 6 Block.' },
  oilFlask: { name: 'Oil Flask', glyph: '⚱', text: 'Enemies start combat with 3 Burn.' },
  warDrum: { name: 'War Drum', glyph: '◍', text: 'Start each combat with 1 Strength.' },
  deepPockets: { name: 'Deep Pockets', glyph: '▣', text: 'Gain 40 gold now; +25% gold from battles.' },
  secondLantern: { name: 'Second Lantern', glyph: '☼', text: 'Draw 1 extra card on turn 1.' },
  ironRations: { name: 'Iron Rations', glyph: '✚', text: 'Heal 4 HP after each battle.' },
  emberCrown: { name: 'Ember Crown', glyph: '♛', text: '+1 max Energy, but lose 6 max HP.' },
  luckyCoin: { name: 'Lucky Coin', glyph: '◉', text: 'Card rewards offer 4 choices.' },
};
