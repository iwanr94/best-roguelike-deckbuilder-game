// The things that live in the drowned lighthouse. Each enemy telegraphs its next move as an
// intent — attack, defend, buff or hex — so the player plans the turn around what is coming,
// which is the whole game. Intents are chosen from a weighted move list, never repeating
// the same heavy move twice in a row.

export const ENEMY_DEFS = {
  cinderImp: {
    name: 'Cinder Imp', hp: [22, 27], hue: 18, art: 'imp',
    moves: [
      { kind: 'attack', n: 6, weight: 3 },
      { kind: 'attack', n: 4, hits: 2, weight: 2 },
      { kind: 'buff', strength: 2, weight: 1 },
    ],
  },
  gloomMoth: {
    name: 'Gloom Moth', hp: [19, 23], hue: 265, art: 'moth',
    moves: [
      { kind: 'hex', status: 'vuln', n: 2, weight: 2 },
      { kind: 'attack', n: 4, hits: 2, weight: 3 },
      { kind: 'attack', n: 8, weight: 2 },
    ],
  },
  rustWarden: {
    name: 'Rust Warden', hp: [36, 43], hue: 32, art: 'warden',
    moves: [
      { kind: 'attack', n: 10, weight: 3 },
      { kind: 'defend', block: 12, strength: 1, weight: 2 },
      { kind: 'attackHex', n: 6, status: 'weak', turns: 2, weight: 2 },
    ],
  },
  sootBrute: {
    name: 'Soot Brute', hp: [64, 72], hue: 8, art: 'brute', elite: true,
    moves: [
      { kind: 'attack', n: 12, weight: 3 },
      { kind: 'buff', strength: 3, weight: 1 },
      { kind: 'attack', n: 8, hits: 2, weight: 2 },
    ],
  },
  bellWraith: {
    name: 'Bell Wraith', hp: [52, 59], hue: 200, art: 'wraith', elite: true,
    moves: [
      { kind: 'hex', status: 'weak', n: 2, weight: 2 },
      { kind: 'attack', n: 12, weight: 3 },
      { kind: 'defend', block: 14, heal: 6, weight: 1 },
    ],
  },
  hollowBell: {
    name: 'The Hollow Bell', hp: [104, 104], hue: 46, art: 'bell', boss: true,
    moves: [
      { kind: 'attack', n: 12, weight: 3 },
      { kind: 'attack', n: 8, hits: 2, weight: 2 },
      { kind: 'hex', status: 'vuln', n: 2, weight: 1 },
      { kind: 'buff', strength: 2, weight: 1 },
    ],
  },
};

// Which enemies share a room, by depth. Early rooms teach, late rooms combine intents
// (a hexer beside a heavy hitter) so blocking everything is never the whole answer.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['hollowBell'];
  if (kind === 'elite') return [floor > 5 ? 'bellWraith' : 'sootBrute'];
  const table = [
    [['cinderImp']],
    [['cinderImp'], ['gloomMoth']],
    [['cinderImp', 'gloomMoth'], ['rustWarden']],
    [['gloomMoth', 'gloomMoth'], ['rustWarden']],
    [['rustWarden', 'cinderImp'], ['gloomMoth', 'rustWarden']],
    [['cinderImp', 'cinderImp', 'gloomMoth'], ['rustWarden', 'gloomMoth']],
    [['rustWarden', 'gloomMoth'], ['cinderImp', 'rustWarden']],
    [['gloomMoth', 'rustWarden'], ['cinderImp', 'cinderImp', 'gloomMoth']],
    [['rustWarden', 'cinderImp'], ['gloomMoth', 'gloomMoth', 'cinderImp']],
  ];
  const band = table[Math.min(floor, table.length - 1)];
  return band[Math.floor(rng() * band.length)];
}

export function intentLabel(move, strength = 0) {
  switch (move.kind) {
    case 'attack': return { icon: '⚔', text: `${move.n + strength}${move.hits ? ` × ${move.hits}` : ''}`, cls: 'intent-attack' };
    case 'attackHex': return { icon: '⚔', text: `${move.n + strength} + ${move.status === 'weak' ? 'Weak' : 'Vuln'}`, cls: 'intent-attack' };
    case 'defend': return { icon: '⛨', text: `Block ${move.block}`, cls: 'intent-defend' };
    case 'buff': return { icon: '▲', text: `+${move.strength} Str`, cls: 'intent-buff' };
    case 'hex': return { icon: '☾', text: move.status === 'weak' ? 'Weak on you' : 'Vuln on you', cls: 'intent-hex' };
    default: return { icon: '?', text: '', cls: '' };
  }
}

export function chooseIntent(rng, enemy) {
  const def = ENEMY_DEFS[enemy.defId];
  let pool = def.moves;
  // No identical heavy attack twice running: keeps intents varied and readable.
  if (enemy.lastMove && enemy.lastMove.kind === 'attack' && enemy.lastMove.n >= 13) {
    pool = pool.filter((m) => m !== enemy.lastMove);
  }
  const total = pool.reduce((sum, m) => sum + m.weight, 0);
  let roll = rng() * total;
  for (const move of pool) {
    roll -= move.weight;
    if (roll <= 0) return move;
  }
  return pool[pool.length - 1];
}
