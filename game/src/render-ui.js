// HUD, title, catch card, shop + ledger panels, help, pause, day summary.
// Big type and high contrast: every panel must read in a shrunk contact sheet.
import { W, H, SPOTS, PALETTE, GEAR, phaseAt, clamp } from './config.js';
import { RARITY } from './fish-catalog.js';
import { drawFish } from './render-fish.js';
import { ledgerLines, SHOP_KEYS, nextTier } from './shop-and-ledger.js';
import { isMuted } from './audio.js';

function panel(ctx, x, y, w, h, r = 18) {
  ctx.fillStyle = 'rgba(8,30,38,0.88)';
  ctx.strokeStyle = 'rgba(242,165,65,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
function text(ctx, s, x, y, size, color = PALETTE.cream, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

export function drawHud(ctx, state) {
  panel(ctx, 18, 16, 560, 86, 16);
  const led = ledgerLines(state);
  text(ctx, 'LANTERN TIDE', 38, 52, 30, PALETTE.amber, 'left', 900);
  text(ctx, 'Day ' + state.day + ' · ' + phaseAt(state.dayT).name + ' · ' + SPOTS[state.spot].name, 38, 84, 21, PALETTE.foam);
  panel(ctx, W - 470, 16, 452, 86, 16);
  text(ctx, 'Coins ' + state.coins, W - 440, 52, 30, '#ffd98c', 'left', 900);
  text(ctx, 'Caught today: ' + led.count + '   Day value: ' + led.value + ' coin', W - 440, 84, 21, PALETTE.foam);
  // day progress bar
  ctx.fillStyle = 'rgba(255,243,214,0.25)'; ctx.fillRect(18, 112, 560, 8);
  ctx.fillStyle = PALETTE.amber; ctx.fillRect(18, 112, 560 * clamp(state.dayT, 0, 1), 8);
  text(ctx, isMuted() ? 'M: sound off' : 'M: sound on', W - 30, 132, 17, 'rgba(255,243,214,0.75)', 'right', 600);
  if (state.messageT > 0) {
    panel(ctx, W / 2 - 330, 126, 660, 54, 14);
    text(ctx, state.message, W / 2, 162, 25, PALETTE.cream, 'center', 800);
  }
}

export function drawPrompt(ctx, state) {
  const hints = {
    aim: 'HOLD Space / mouse to charge the cast · ◀ ▶ change spot · S shop · H help',
    charge: 'Release to cast — farther reaches deeper, rarer water!',
    wait: 'Wait for the bite… striking early spooks the fish',
    bite: 'BITE! Press Space / click NOW to hook it!',
    fight: 'HOLD to reel while it rests · RELEASE while it runs or the line snaps',
    caught: 'Press Space to cast again · S shop & ledger',
  };
  const hint = hints[state.mode];
  if (!hint) return;
  panel(ctx, W / 2 - 470, H - 66, 940, 50, 14);
  text(ctx, hint, W / 2, H - 33, 23, PALETTE.cream, 'center', 800);
}

export function drawPowerMeter(ctx, state) {
  if (state.mode !== 'charge') return;
  const x = 470, y = 196, w = 420, h = 34;
  panel(ctx, x - 16, y - 46, w + 32, 104, 16);
  text(ctx, 'CAST POWER', x + w / 2, y - 14, 24, PALETTE.amber, 'center', 900);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#7fd08c'); g.addColorStop(0.55, '#f2a541'); g.addColorStop(1, '#e4572e');
  ctx.fillStyle = 'rgba(255,243,214,0.2)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = g; ctx.fillRect(x, y, w * state.power, h);
  ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  const zone = state.power < 0.34 ? 'SHALLOW' : state.power < 0.68 ? 'MIDWATER' : 'DEEP — rare fish!';
  text(ctx, zone, x + w / 2, y + h + 30, 22, PALETTE.cream, 'center', 800);
}

export function drawFightMeters(ctx, state) {
  if (state.mode !== 'fight' || !state.fight) return;
  const f = state.fight;
  const x = W / 2 - 300, y = 150, w = 600;
  panel(ctx, x - 20, y - 44, w + 40, 138, 16);
  text(ctx, 'LINE TENSION', x, y - 12, 22, PALETTE.amber, 'left', 900);
  text(ctx, f.mood === 'run' ? 'FISH RUNNING' : 'FISH RESTING', x + w, y - 12, 22,
    f.mood === 'run' ? '#ff8a6b' : '#7fd08c', 'right', 900);
  ctx.fillStyle = 'rgba(255,243,214,0.2)'; ctx.fillRect(x, y, w, 26);
  ctx.fillStyle = 'rgba(127,208,140,0.55)'; ctx.fillRect(x + w * 0.25, y, w * 0.45, 26);
  ctx.fillStyle = f.tension > 0.78 ? '#e4572e' : '#f2a541';
  ctx.fillRect(x, y, w * clamp(f.tension, 0, 1), 26);
  ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, 26);
  text(ctx, 'SAFE', x + w * 0.475, y + 20, 17, '#0b2229', 'center', 900);
  text(ctx, 'SNAP!', x + w - 34, y + 20, 17, '#ffd9d0', 'center', 900);
  text(ctx, 'Fish stamina', x, y + 56, 20, PALETTE.foam);
  ctx.fillStyle = 'rgba(255,243,214,0.2)'; ctx.fillRect(x + 150, y + 38, w - 150, 18);
  ctx.fillStyle = '#5bb8e8';
  ctx.fillRect(x + 150, y + 38, (w - 150) * clamp(f.stamina / f.maxStamina, 0, 1), 18);
  text(ctx, 'Distance ' + Math.round(f.distance * 42) + ' m', x, y + 84, 20, PALETTE.foam);
}

export function drawCatchCard(ctx, state) {
  if (state.mode !== 'caught' || !state.lastCatch) return;
  const c = state.lastCatch;
  const x = W / 2 + 60, y = 168, w = 500, h = 300;
  panel(ctx, x, y, w, h, 20);
  text(ctx, 'CAUGHT!', x + w / 2, y + 52, 40, PALETTE.amber, 'center', 900);
  drawFish(ctx, c.species, x + w / 2, y + 128, 150, false, state.time * 4);
  text(ctx, c.species.name, x + w / 2, y + 208, 36, PALETTE.cream, 'center', 900);
  text(ctx, RARITY[c.species.rarity].name.toUpperCase(), x + w / 2, y + 240, 23,
    RARITY[c.species.rarity].color, 'center', 900);
  text(ctx, c.kg.toFixed(1) + ' kg   ·   +' + c.value + ' coin', x + w / 2, y + 280, 29, '#ffd98c', 'center', 900);
}

export function drawShopAndLedger(ctx, state) {
  if (state.mode !== 'shop') return;
  ctx.fillStyle = 'rgba(4,18,24,0.55)'; ctx.fillRect(0, 0, W, H);
  const x = 90, y = 120, w = 1100, h = 500;
  panel(ctx, x, y, w, h, 22);
  text(ctx, 'TACKLE SHOP', x + 44, y + 62, 40, PALETTE.amber, 'left', 900);
  text(ctx, 'Coins ' + state.coins, x + w - 44, y + 62, 34, '#ffd98c', 'right', 900);
  SHOP_KEYS.forEach((key, i) => {
    const ry = y + 104 + i * 92;
    const sel = state.shopSel === i;
    ctx.fillStyle = sel ? 'rgba(242,165,65,0.22)' : 'rgba(255,243,214,0.06)';
    ctx.strokeStyle = sel ? PALETTE.amber : 'rgba(255,243,214,0.25)';
    ctx.lineWidth = sel ? 3 : 2;
    ctx.beginPath(); ctx.roundRect(x + 36, ry, 600, 80, 14); ctx.fill(); ctx.stroke();
    const gear = GEAR[key];
    text(ctx, (sel ? '▶ ' : '') + gear.name + ': ' + gear.tiers[state.gear[key]], x + 60, ry + 36, 27, PALETTE.cream, 'left', 900);
    text(ctx, gear.desc, x + 60, ry + 66, 20, PALETTE.foam);
    const next = nextTier(state, key);
    text(ctx, next ? 'Next: ' + next.name + ' — ' + next.price + ' coin' : 'FINEST TIER',
      x + 612, ry + 50, 22, next ? '#ffd98c' : '#7fd08c', 'right', 800);
  });
  text(ctx, '↑ ↓ choose · Enter buy · S / Esc back to the water', x + 44, y + h - 30, 22, PALETTE.foam);
  // ledger column: what the day was worth
  const lx = x + 676;
  ctx.strokeStyle = 'rgba(242,165,65,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx - 20, y + 96); ctx.lineTo(lx - 20, y + h - 70); ctx.stroke();
  text(ctx, "TODAY'S LEDGER", lx, y + 140, 28, PALETTE.amber, 'left', 900);
  const led = ledgerLines(state);
  if (!led.lines.length) text(ctx, 'No fish yet today.', lx, y + 186, 22, PALETTE.foam);
  led.lines.forEach((line, i) => text(ctx, line, lx, y + 186 + i * 34, 21, PALETTE.cream));
  const ty = y + 196 + Math.max(1, led.lines.length) * 34;
  text(ctx, 'Fish today: ' + led.count, lx, ty + 18, 25, PALETTE.cream, 'left', 900);
  text(ctx, 'Day value: ' + led.value + ' coin', lx, ty + 56, 27, '#ffd98c', 'left', 900);
  text(ctx, 'Best ever: ' + state.bestKg.toFixed(1) + ' kg', lx, ty + 94, 21, PALETTE.foam);
}

export function drawTitle(ctx, state) {
  if (state.mode !== 'title') return;
  ctx.fillStyle = 'rgba(4,18,24,0.38)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'LANTERN TIDE', W / 2, 196, 96, PALETTE.cream, 'center', 900);
  text(ctx, 'Cast far. Read the run. Land the legend.', W / 2, 248, 30, '#ffd98c', 'center', 800);
  panel(ctx, W / 2 - 420, 292, 840, 218, 20);
  const rows = [
    'HOLD Space to charge the cast, release to throw',
    'Press the instant the bobber plunges and ! appears',
    'Reel while the fish rests — ease off while it runs',
    'Sell catches, upgrade rod, line and bait, fill the ledger',
  ];
  rows.forEach((r, i) => text(ctx, r, W / 2, 348 + i * 44, 26, PALETTE.cream, 'center', 700));
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER or click to fish', W / 2, 584, 34, PALETTE.amber, 'center', 900);
  ctx.globalAlpha = 1;
}

export function drawHelp(ctx, state) {
  if (state.mode !== 'help') return;
  ctx.fillStyle = 'rgba(4,18,24,0.6)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 110, 800, 500, 22);
  text(ctx, 'HOW TO FISH', W / 2, 176, 42, PALETTE.amber, 'center', 900);
  const rows = [
    ['Space / mouse / touch (hold)', 'charge cast, then reel'],
    ['Space / click (tap)', 'strike when the ! appears'],
    ['◀ ▶ or A / D', 'move between the 3 spots'],
    ['S', 'tackle shop + day ledger'],
    ['↑ ↓ + Enter', 'choose and buy upgrades'],
    ['P', 'pause        M  mute        H  help'],
    ['', ''],
    ['Dusk bites hardest. Deep casts find rarer fish.'],
    ['A running fish spikes tension — let it tire.'],
  ];
  rows.forEach((r, i) => {
    if (r.length === 2 && r[0]) {
      text(ctx, r[0], 300, 238 + i * 42, 24, '#ffd98c', 'left', 800);
      text(ctx, r[1], 700, 238 + i * 42, 24, PALETTE.cream);
    } else if (r[0]) text(ctx, r[0], W / 2, 238 + i * 42, 24, PALETTE.foam, 'center', 700);
  });
  text(ctx, 'Press H or Esc to return', W / 2, 580, 22, PALETTE.foam, 'center');
}

export function drawPauseAndDayEnd(ctx, state) {
  if (state.mode === 'pause') {
    ctx.fillStyle = 'rgba(4,18,24,0.55)'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', W / 2, 340, 72, PALETTE.cream, 'center', 900);
    text(ctx, 'Press P to keep fishing', W / 2, 400, 28, PALETTE.foam, 'center');
  }
  if (state.mode === 'dayend') {
    ctx.fillStyle = 'rgba(4,18,24,0.6)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, W / 2 - 400, 150, 800, 420, 22);
    const led = ledgerLines(state);
    text(ctx, 'DAY ' + state.day + ' — LANTERN OUT', W / 2, 228, 44, PALETTE.amber, 'center', 900);
    text(ctx, 'Fish caught: ' + led.count, W / 2, 300, 32, PALETTE.cream, 'center', 800);
    text(ctx, 'The day was worth ' + led.value + ' coin', W / 2, 352, 34, '#ffd98c', 'center', 900);
    text(ctx, 'Coins in pocket: ' + state.coins + '   ·   Best ever: ' + state.bestKg.toFixed(1) + ' kg',
      W / 2, 406, 25, PALETTE.foam, 'center');
    led.lines.slice(-4).forEach((l, i) => text(ctx, l, W / 2, 452 + i * 32, 22, PALETTE.cream, 'center'));
    text(ctx, 'Press ENTER for the next dawn', W / 2, 548, 28, PALETTE.amber, 'center', 900);
  }
}
