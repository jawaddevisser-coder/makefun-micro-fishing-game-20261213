// Twelve original species. Each has a silhouette kind, colours, weight and
// price ranges, a rarity band, preferred spots, depth zone and fight style.
export const RARITY = [
  { name: 'Common', color: '#bfe8dd', weight: 46 },
  { name: 'Uncommon', color: '#7fd08c', weight: 27 },
  { name: 'Rare', color: '#5bb8e8', weight: 15 },
  { name: 'Epic', color: '#c792ea', weight: 8 },
  { name: 'Legendary', color: '#f2a541', weight: 4 },
];

export const FISH = [
  { id:'minnow', name:'Ember Minnow', rarity:0, kind:'slim', body:'#e88a4a', belly:'#ffd9a0', fin:'#b85c2e', kg:[0.1,0.5], price:6, spots:[0,1,2], zone:0, stamina:18, fight:'dart' },
  { id:'perch', name:'Reed Perch', rarity:0, kind:'round', body:'#7fae5a', belly:'#e6efc0', fin:'#4a7a3a', kg:[0.3,1.2], price:11, spots:[1,2], zone:0, stamina:26, fight:'steady' },
  { id:'mackerel', name:'Harbour Mackerel', rarity:0, kind:'slim', body:'#4a90b8', belly:'#d6ecf5', fin:'#2c5f7a', kg:[0.4,1.6], price:14, spots:[0], zone:1, stamina:34, fight:'dart' },
  { id:'bream', name:'Copper Bream', rarity:1, kind:'round', body:'#c97b4a', belly:'#f2d5ae', fin:'#8a4f2c', kg:[0.8,2.6], price:24, spots:[0,1], zone:1, stamina:44, fight:'steady' },
  { id:'trout', name:'Moon Trout', rarity:1, kind:'slim', body:'#8fb8c9', belly:'#eef6f8', fin:'#5a8aa0', kg:[0.7,2.4], price:28, spots:[2], zone:1, stamina:48, fight:'leaper' },
  { id:'catfish', name:'Lantern Catfish', rarity:1, kind:'whisker', body:'#5a6b8a', belly:'#c9d2e0', fin:'#3a4a63', kg:[1.5,4.5], price:36, spots:[1], zone:2, stamina:62, fight:'bull' },
  { id:'koi', name:'Paper Koi', rarity:2, kind:'round', body:'#f2ead8', belly:'#fffaf0', fin:'#e4572e', kg:[1.0,3.2], price:58, spots:[1,2], zone:1, stamina:58, fight:'leaper' },
  { id:'pike', name:'Glass Pike', rarity:2, kind:'long', body:'#6fc7b8', belly:'#e0f5ee', fin:'#3a8a7a', kg:[2.0,6.0], price:72, spots:[1,2], zone:2, stamina:76, fight:'dart' },
  { id:'ray', name:'Dusk Ray', rarity:2, kind:'flat', body:'#7a6ba8', belly:'#d8cff0', fin:'#554a7a', kg:[3.0,9.0], price:95, spots:[0], zone:2, stamina:88, fight:'bull' },
  { id:'eel', name:'Storm Eel', rarity:3, kind:'long', body:'#3a5f8a', belly:'#a8c8e0', fin:'#f2a541', kg:[2.5,7.5], price:140, spots:[0,1], zone:2, stamina:104, fight:'dart' },
  { id:'sturgeon', name:'Old Sturgeon', rarity:3, kind:'long', body:'#6b7a6e', belly:'#d8e0d0', fin:'#47544a', kg:[8.0,22.0], price:210, spots:[2], zone:2, stamina:132, fight:'bull' },
  { id:'levi', name:'Lantern Leviathan', rarity:4, kind:'whisker', body:'#f2a541', belly:'#fff3d6', fin:'#e4572e', kg:[14.0,38.0], price:480, spots:[0,1,2], zone:2, stamina:180, fight:'leaper' },
];

// Pick a species for a cast: spot table + depth zone + bait rarity lift.
export function pickFish(rng, spotIdx, zone, baitPower) {
  const pool = FISH.filter(f => f.spots.includes(spotIdx) && Math.abs(f.zone - zone) <= 1);
  const table = pool.length ? pool : FISH;
  let total = 0;
  const weights = table.map(f => {
    const base = RARITY[f.rarity].weight;
    const lift = f.rarity >= 2 ? baitPower : 1;
    const zoneFit = f.zone === zone ? 1.6 : 0.55;
    const w = base * lift * zoneFit;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < table.length; i++) { roll -= weights[i]; if (roll <= 0) return table[i]; }
  return table[table.length - 1];
}

export function rollCatch(rng, species) {
  const kg = species.kg[0] + rng() * (species.kg[1] - species.kg[0]);
  const mid = (species.kg[0] + species.kg[1]) / 2;
  const value = Math.max(1, Math.round(species.price * (0.55 + 0.7 * (kg / mid))));
  return { species, kg: Math.round(kg * 10) / 10, value };
}
