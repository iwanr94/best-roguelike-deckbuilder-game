// Juice: floating damage numbers that land, shakes, flashes and ember bursts. Events come
// from combat.js; this layer only looks up where the target stands on screen and performs.

import { sfx } from './audio.js';

function anchorFor(target) {
  const sel = target === 'hero' ? '[data-hero]' : `[data-enemy="${target}"]`;
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { el, x: r.left + r.width / 2, y: r.top + r.height * 0.32 };
}

export function floatText(x, y, text, cls) {
  const layer = document.getElementById('fx-layer');
  const node = document.createElement('div');
  node.className = `floater ${cls}`;
  node.textContent = text;
  node.style.left = `${x + (Math.random() * 36 - 18)}px`;
  node.style.top = `${y}px`;
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1150);
}

function burst(x, y, count = 10) {
  const layer = document.getElementById('fx-layer');
  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement('div');
    spark.className = 'spark';
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 34 + Math.random() * 46;
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * dist - 22}px`);
    layer.appendChild(spark);
    setTimeout(() => spark.remove(), 720);
  }
}

export function playEvents(events) {
  let delay = 0;
  for (const ev of events) {
    const at = delay;
    delay += ev.kind === 'damage' ? 130 : 40;
    setTimeout(() => perform(ev), at);
  }
}

function perform(ev) {
  const anchor = ev.target !== undefined ? anchorFor(ev.target) : null;
  switch (ev.kind) {
    case 'cardPlayed': sfx.card(); break;
    case 'damage':
      if (anchor && ev.amount > 0) {
        floatText(anchor.x, anchor.y, `-${ev.amount}`, ev.target === 'hero' ? 'floater-hero' : 'floater-damage');
        anchor.el.classList.remove('shake'); void anchor.el.offsetWidth;
        anchor.el.classList.add('shake', 'flash');
        burst(anchor.x, anchor.y + 30, 8);
      }
      sfx.hit();
      break;
    case 'blocked':
      if (anchor) floatText(anchor.x, anchor.y - 26, `⛨ ${ev.amount}`, 'floater-block');
      sfx.block();
      break;
    case 'block':
      if (anchor) floatText(anchor.x, anchor.y - 30, `+${ev.amount} Block`, 'floater-block');
      break;
    case 'heal':
      if (anchor && ev.amount > 0) floatText(anchor.x, anchor.y - 30, `+${ev.amount} HP`, 'floater-heal');
      sfx.heal();
      break;
    case 'status':
      if (anchor) floatText(anchor.x, anchor.y - 34, ev.text, 'floater-burn');
      break;
    case 'gold': sfx.gold(); break;
    case 'death':
      if (anchor) burst(anchor.x, anchor.y + 40, 22);
      sfx.death();
      break;
    case 'phoenix':
      if (anchor) { floatText(anchor.x, anchor.y - 44, 'PHOENIX!', 'floater-heal'); burst(anchor.x, anchor.y + 30, 26); }
      sfx.win();
      break;
    case 'summon': sfx.bell(); break;
    case 'turnEnded': sfx.turn(); break;
    case 'combatWon': sfx.win(); break;
    case 'combatLost': sfx.lose(); break;
    default: break;
  }
}
