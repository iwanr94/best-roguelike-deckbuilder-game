// The climb: nine floors of branching rooms, then the Bell Chamber. Each floor holds three
// rooms in lanes; a room leads onward to the same lane and its neighbours, so the road ahead
// is a real choice — detour to the shop, risk the elite for a relic, or rest before the boss.

import { randInt } from './rng.js';

export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '♛', label: 'Elite — relic' },
  rest: { icon: '✚', label: 'Rest' },
  shop: { icon: '$', label: 'Shop' },
  treasure: { icon: '◆', label: 'Treasure' },
  boss: { icon: '🔔', label: 'The Hollow Bell' },
};

export const FLOORS = 9; // battle floors, then one boss floor

function rollNodeType(rng, floor, lane) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return lane === 1 ? 'rest' : 'battle'; // a breather before the bell
  const roll = rng();
  if (floor >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'rest';
  if (roll < 0.42) return 'shop';
  if (roll < 0.50) return 'treasure';
  return 'battle';
}

export function generateMap(rng) {
  const nodes = [];
  for (let floor = 0; floor < FLOORS; floor += 1) {
    for (let lane = 0; lane < 3; lane += 1) {
      nodes.push({
        id: `f${floor}l${lane}`, floor, lane,
        type: rollNodeType(rng, floor, lane),
        next: [], visited: false,
      });
    }
  }
  // Guarantee at least one shop and one elite on every climb.
  const mid = nodes.filter((n) => n.floor >= 2 && n.floor <= 6);
  if (!nodes.some((n) => n.type === 'shop')) mid[randInt(rng, 0, mid.length - 1)].type = 'shop';
  if (!nodes.some((n) => n.type === 'elite')) {
    const late = nodes.filter((n) => n.floor >= 4 && n.floor <= 7);
    late[randInt(rng, 0, late.length - 1)].type = 'elite';
  }
  for (const node of nodes) {
    if (node.floor === FLOORS - 1) { node.next = ['boss']; continue; }
    const lanes = [node.lane];
    if (node.lane > 0 && rng() < 0.75) lanes.push(node.lane - 1);
    if (node.lane < 2 && rng() < 0.75) lanes.push(node.lane + 1);
    node.next = lanes.map((lane) => `f${node.floor + 1}l${lane}`);
  }
  nodes.push({ id: 'boss', floor: FLOORS, lane: 1, type: 'boss', next: [], visited: false });
  return nodes;
}

export function nodeById(map, id) {
  return map.find((n) => n.id === id) || null;
}

// Rooms the player may enter next: any first-floor room at the start, then only the
// rooms the current room leads to.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.filter((n) => n.floor === 0);
  const current = nodeById(map, currentId);
  if (!current) return [];
  return current.next.map((id) => nodeById(map, id)).filter(Boolean);
}
