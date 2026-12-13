// Deterministic screenshot staging: ?shot=1..4 freezes a seeded scene that
// shows water, line, fish, counted catch, and the shop ledger at a glance.
import { FISH } from './fish-catalog.js';
import { makeRng } from './game-state.js';

function seedLedger(state) {
  const picks = [
    { species: FISH[2], kg: 1.1, value: 16 },
    { species: FISH[3], kg: 2.0, value: 30 },
    { species: FISH[6], kg: 2.4, value: 74 },
    { species: FISH[7], kg: 4.6, value: 96 },
    { species: FISH[9], kg: 5.2, value: 168 },
  ];
  state.caughtToday = picks;
  state.caughtTotal = 17;
  state.earnedToday = picks.reduce((n, c) => n + c.value, 0);
  state.coins = 457;
  state.bestKg = 7.4;
  state.gear = { rod: 1, line: 1, bait: 1 };
}

export function applyShot(state, n) {
  state.rng = makeRng(20261213);
  state.time = 12.4;
  state.day = 3;
  seedLedger(state);
  if (n === 1) { // cover: line in the water, fish rising, HUD counters live
    state.mode = 'bite'; state.spot = 0; state.dayT = 0.62;
    state.bobber = { x: 880, y: 468, vx: 0, vy: 0, zone: 2 };
    state.biteWindow = 0.8;
  } else if (n === 2) { // fight: fish on the line, tension meter mid-safe
    state.mode = 'fight'; state.spot = 2; state.dayT = 0.86;
    state.fight = {
      caught: { species: FISH[10], kg: 16.5, value: 265 },
      stamina: 74, maxStamina: 132, tension: 0.52, distance: 0.58,
      mood: 'run', moodT: 1, fishX: 820, fishY: 548, reelTick: 0,
    };
  } else if (n === 3) { // landed: catch card + counter already risen
    state.mode = 'caught'; state.spot = 1; state.dayT = 0.6;
    state.lastCatch = { species: FISH[11], kg: 21.6, value: 512 };
    state.caughtToday = [...state.caughtToday, state.lastCatch];
    state.earnedToday += 512; state.coins += 512; state.caughtTotal += 1;
  } else if (n === 4) { // shop + ledger: what the day was worth
    state.mode = 'shop'; state.spot = 0; state.dayT = 0.66; state.shopSel = 1;
  }
  return state;
}

export function shotFromUrl() {
  try {
    const n = Number(new URLSearchParams(location.search).get('shot'));
    return n >= 1 && n <= 4 ? n : 0;
  } catch { return 0; }
}
