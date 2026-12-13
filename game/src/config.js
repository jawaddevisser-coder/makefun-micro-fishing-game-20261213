// Lantern Tide — shared constants: canvas, palette, spots, gear tiers, day clock.
export const W = 1280;
export const H = 720;
export const WATER_Y = 452;
export const DOCK_X = 238;
export const ROD_TIP = { x: 356, y: 300 };

export const PALETTE = {
  ink: '#0b2229', deep: '#0e3a42', teal: '#14666b', foam: '#bfe8dd',
  amber: '#f2a541', ember: '#e4572e', cream: '#fff3d6', paper: '#f7e8c3',
  wood: '#6b4632', woodDark: '#4a2f22', night: '#102a3a',
};

export const SPOTS = [
  { id: 'pier', name: 'Lantern Pier', tag: 'calm harbour water', sky: ['#f7b267', '#e4572e', '#7a2e4f'], water: ['#14666b', '#0b3b47'], hill: '#274156', bite: 1.0 },
  { id: 'mouth', name: 'Reed Mouth', tag: 'river meets the tide', sky: ['#a8d8c8', '#4f9d8f', '#1f5f5b'], water: ['#1b7a6e', '#0d4a44'], hill: '#2c5f4a', bite: 0.9 },
  { id: 'lake', name: 'Moon Lake', tag: 'cold mountain stillness', sky: ['#c9d6ff', '#5b7fb8', '#22335c'], water: ['#24507e', '#122c4c'], hill: '#2a3d63', bite: 1.15 },
];

export const GEAR = {
  rod:  { name: 'Rod',  desc: 'longer cast, deeper zones', tiers: ['Bamboo Rod', 'Cedar Rod', 'Lantern Rod'], prices: [0, 90, 240], power: [1.0, 1.18, 1.38] },
  line: { name: 'Line', desc: 'higher safe tension',       tiers: ['Hemp Line', 'Silk Line', 'Moonthread'],  prices: [0, 80, 220], power: [1.0, 1.25, 1.55] },
  bait: { name: 'Bait', desc: 'rarer fish, faster bites',  tiers: ['Bread Bait', 'Glow Bait', 'Star Bait'],  prices: [0, 70, 200], power: [1.0, 1.35, 1.8] },
};

export const DAY_PHASES = [
  { name: 'Dawn', from: 0.00, tint: 'rgba(255,183,120,0.10)', bite: 1.15 },
  { name: 'Midday', from: 0.25, tint: 'rgba(255,255,220,0.05)', bite: 0.85 },
  { name: 'Dusk', from: 0.55, tint: 'rgba(228,87,46,0.14)', bite: 1.3 },
  { name: 'Night', from: 0.82, tint: 'rgba(10,20,60,0.28)', bite: 1.05 },
];

export function phaseAt(dayT) {
  let cur = DAY_PHASES[0];
  for (const p of DAY_PHASES) if (dayT >= p.from) cur = p;
  return cur;
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
