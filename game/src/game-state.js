// Central game state, seeded RNG, save/load, and the day ledger.
import { GEAR } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newState() {
  return {
    mode: 'title', // title|aim|charge|fly|wait|bite|fight|caught|shop|help|pause|dayend
    prevMode: 'aim',
    spot: 0, day: 1, dayT: 0.58, coins: 40,
    gear: { rod: 0, line: 0, bait: 0 },
    caughtToday: [], caughtTotal: 0, earnedToday: 0, bestKg: 0,
    power: 0, powerDir: 1, angle: 0.72,
    bobber: { x: 0, y: 0, vx: 0, vy: 0, zone: 0 },
    waitT: 0, biteAt: 0, biteWindow: 0, nibbles: 0,
    fight: null, lastCatch: null, message: '', messageT: 0,
    shopSel: 0, time: 0, ripples: [], splashes: [], shake: 0,
    rng: makeRng((Date.now() % 2147483647) || 7),
  };
}

export function gearPower(state, key) { return GEAR[key].power[state.gear[key]]; }

export function recordCatch(state, caught) {
  state.caughtToday.push(caught);
  state.caughtTotal += 1;
  state.earnedToday += caught.value;
  state.coins += caught.value;
  if (caught.kg > state.bestKg) state.bestKg = caught.kg;
  state.lastCatch = caught;
  saveProgress(state);
}

export function dayLedger(state) {
  const byRarity = [0, 0, 0, 0, 0];
  for (const c of state.caughtToday) byRarity[c.species.rarity]++;
  return { count: state.caughtToday.length, value: state.earnedToday, byRarity };
}

export function startNextDay(state) {
  state.day += 1; state.dayT = 0.04;
  state.caughtToday = []; state.earnedToday = 0;
  state.mode = 'aim'; state.fight = null; state.lastCatch = null;
  saveProgress(state);
}

const SAVE_KEY = 'lantern-tide-save-v1';
export function saveProgress(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: state.coins, gear: state.gear, day: state.day,
      caughtTotal: state.caughtTotal, bestKg: state.bestKg,
    }));
  } catch { /* private mode: play on without saving */ }
}
export function loadProgress(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (typeof d.coins === 'number') state.coins = d.coins;
    if (d.gear) for (const k of ['rod', 'line', 'bait']) if (d.gear[k] >= 0 && d.gear[k] <= 2) state.gear[k] = d.gear[k];
    if (d.day > 0) state.day = d.day;
    if (d.caughtTotal >= 0) state.caughtTotal = d.caughtTotal;
    if (d.bestKg >= 0) state.bestKg = d.bestKg;
  } catch { /* corrupted save: keep defaults */ }
}
