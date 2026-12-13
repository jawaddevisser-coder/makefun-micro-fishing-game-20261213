// The tackle shop and the day ledger: what the day was worth, in coin.
import { GEAR } from './config.js';
import { dayLedger, saveProgress } from './game-state.js';
import { sfx } from './audio.js';

export const SHOP_KEYS = ['rod', 'line', 'bait'];

export function nextTier(state, key) {
  const tier = state.gear[key];
  if (tier >= 2) return null;
  return { tier: tier + 1, name: GEAR[key].tiers[tier + 1], price: GEAR[key].prices[tier + 1] };
}

export function buySelected(state) {
  const key = SHOP_KEYS[state.shopSel];
  const next = nextTier(state, key);
  if (!next) { state.message = 'Already the finest ' + GEAR[key].name.toLowerCase() + ' on the pier.'; state.messageT = 2; return; }
  if (state.coins < next.price) {
    state.message = 'Not enough coin — the ledger needs ' + (next.price - state.coins) + ' more.';
    state.messageT = 2.4; return;
  }
  state.coins -= next.price;
  state.gear[key] = next.tier;
  state.message = 'Bought the ' + next.name + '.';
  state.messageT = 2.4;
  saveProgress(state);
  sfx.coin();
}

export function ledgerLines(state) {
  const led = dayLedger(state);
  const lines = state.caughtToday.slice(-7).map(c =>
    c.species.name + '  ' + c.kg.toFixed(1) + ' kg  +' + c.value + ' coin');
  return { lines, count: led.count, value: led.value, byRarity: led.byRarity };
}
