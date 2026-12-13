// The world: layered sky, hills, parallax water, the pier, the angler, line.
import { W, H, WATER_Y, ROD_TIP, SPOTS, PALETTE, phaseAt, clamp } from './config.js';
import { drawFish, drawShadowFish } from './render-fish.js';

export function drawScene(ctx, state) {
  const spot = SPOTS[state.spot];
  const t = state.time;
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * state.shake, (Math.random() - 0.5) * 6 * state.shake);
  drawSky(ctx, state, spot, t);
  drawHills(ctx, spot, t);
  drawWater(ctx, state, spot, t);
  drawPierAndAngler(ctx, state, t);
  drawLineAndBobber(ctx, state, t);
  ctx.restore();
  ctx.fillStyle = phaseAt(state.dayT).tint;
  ctx.fillRect(0, 0, W, H);
}

function drawSky(ctx, state, spot, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, spot.sky[2]); g.addColorStop(0.55, spot.sky[1]); g.addColorStop(1, spot.sky[0]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y + 2);
  // sun / moon travelling with the day clock
  const sunX = 180 + state.dayT * 920;
  const sunY = 330 - Math.sin(state.dayT * Math.PI) * 230;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,236,190,0.95)'); glow.addColorStop(0.25, 'rgba(242,165,65,0.55)'); glow.addColorStop(1, 'rgba(242,165,65,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 150, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.dayT > 0.8 ? '#f4ecd8' : '#ffe9b8';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  if (state.dayT > 0.75) { // stars come out
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % W, sy = (i * 97) % 300;
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.5 + i));
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  // drifting cloud bands
  ctx.fillStyle = 'rgba(255,243,214,0.35)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + t * (6 + i * 2)) % (W + 320)) - 160;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 84, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds
  ctx.strokeStyle = 'rgba(20,40,50,0.7)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 260 + t * 26) % (W + 120)) - 60;
    const by = 110 + i * 34 + Math.sin(t * 2 + i * 2) * 6;
    const flap = Math.sin(t * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function drawHills(ctx, spot, t) {
  ctx.fillStyle = spot.hill; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 120 - Math.sin(x * 0.004 + 2) * 70 - Math.sin(x * 0.011) * 26);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.85; ctx.fillStyle = spot.hill;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 46 - Math.sin(x * 0.006) * 42 - Math.sin(x * 0.017 + 1) * 14);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // pine silhouettes on the near ridge
  ctx.fillStyle = '#16303a';
  for (let i = 0; i < 16; i++) {
    const px = 420 + i * 56 + Math.sin(i * 7) * 10;
    const py = WATER_Y - 52 - Math.sin(px * 0.006) * 42;
    const ph = 34 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(px, py - ph); ctx.lineTo(px - 11, py); ctx.lineTo(px + 11, py); ctx.closePath(); ctx.fill();
    ctx.fillRect(px - 2, py - 4, 4, 8);
  }
}

function drawWater(ctx, state, spot, t) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, spot.water[0]); g.addColorStop(1, spot.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  const sunX = 180 + state.dayT * 920;
  ctx.fillStyle = 'rgba(255,220,160,0.30)';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 10 + i * 5.6;
    const spread = 26 + i * 3.4;
    const x = sunX + Math.sin(t * 2.2 + i * 1.9) * spread * 0.6 + ((i * 61) % 40) - 20;
    ctx.fillRect(x, y, 16 + (i % 5) * 7, 2.6);
  }
  // layered wave strokes (parallax)
  for (let layer = 0; layer < 3; layer++) {
    ctx.strokeStyle = layer === 0 ? 'rgba(191,232,221,0.75)' : 'rgba(191,232,221,' + (0.34 - layer * 0.09) + ')';
    ctx.lineWidth = layer === 0 ? 3 : 2;
    ctx.beginPath();
    const baseY = WATER_Y + 4 + layer * 52;
    for (let x = 0; x <= W; x += 16) {
      const y = baseY + Math.sin(x * 0.02 + t * (1.6 + layer * 0.5) + layer * 2) * (3 + layer * 2);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // depth zone markers: shallow / mid / deep
  ctx.font = '700 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  const zones = [[560, 'SHALLOW'], [830, 'MIDWATER'], [1110, 'DEEP']];
  for (const [zx, label] of zones) {
    ctx.fillStyle = 'rgba(255,243,214,0.5)';
    ctx.fillText(label, zx, H - 88);
    ctx.strokeStyle = 'rgba(255,243,214,0.22)'; ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.moveTo(zx - 120, WATER_Y + 26); ctx.lineTo(zx - 120, H - 34); ctx.stroke();
    ctx.setLineDash([]);
  }
  // shadow fish cruising below
  for (let i = 0; i < 5; i++) {
    const fx = ((i * 290 + t * (14 + i * 4)) % (W + 240)) - 120;
    drawShadowFish(ctx, fx, WATER_Y + 96 + i * 34, 30 + (i % 3) * 12, t, i * 2.3);
  }
  // ripples + splashes
  ctx.strokeStyle = 'rgba(220,250,240,0.9)';
  for (const r of state.ripples) {
    ctx.globalAlpha = clamp(r.a, 0, 1); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#eafaf2';
  for (const p of state.splashes) { ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill(); }
}

function drawPierAndAngler(ctx, state, t) {
  // pier deck + posts
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, WATER_Y - 26, 330, 16);
  ctx.fillStyle = PALETTE.woodDark;
  for (let x = 8; x < 330; x += 42) ctx.fillRect(x, WATER_Y - 26, 3, 16);
  for (const px of [36, 150, 292]) { ctx.fillRect(px, WATER_Y - 10, 16, 120); }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, WATER_Y - 12, 330, 4);
  // lantern post with warm glow (the namesake)
  ctx.fillStyle = PALETTE.woodDark; ctx.fillRect(52, WATER_Y - 190, 10, 166);
  ctx.fillRect(52, WATER_Y - 190, 52, 9);
  const flicker = 0.85 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.05;
  const lg = ctx.createRadialGradient(96, WATER_Y - 156, 4, 96, WATER_Y - 156, 110 * flicker);
  lg.addColorStop(0, 'rgba(255,214,140,0.9)'); lg.addColorStop(1, 'rgba(242,165,65,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(96, WATER_Y - 156, 110 * flicker, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c1c12'; ctx.fillRect(84, WATER_Y - 178, 24, 40);
  ctx.fillStyle = '#ffd98c'; ctx.fillRect(88, WATER_Y - 172, 16, 28);
  ctx.fillStyle = '#fff6dd'; ctx.beginPath(); ctx.arc(96, WATER_Y - 158, 6, 0, Math.PI * 2); ctx.fill();
  // bucket + tackle box
  ctx.fillStyle = '#8a4f2c'; ctx.beginPath();
  ctx.moveTo(150, WATER_Y - 62); ctx.lineTo(196, WATER_Y - 62); ctx.lineTo(190, WATER_Y - 26); ctx.lineTo(156, WATER_Y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5bb8e8'; ctx.fillRect(152, WATER_Y - 62, 42, 7);
  ctx.fillStyle = '#a83e2a'; ctx.fillRect(96, WATER_Y - 54, 46, 28);
  ctx.fillStyle = '#7c2c1e'; ctx.fillRect(96, WATER_Y - 54, 46, 8);

  // angler silhouette with hat, scarf, bent rod
  const ax = 238, ay = WATER_Y - 26;
  const lean = state.mode === 'fight' ? -0.10 : state.mode === 'charge' ? 0.06 + state.power * 0.1 : 0;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(lean);
  ctx.strokeStyle = '#12262e'; ctx.lineCap = 'round';
  ctx.lineWidth = 15; // legs
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(-16, 0); ctx.moveTo(0, -78); ctx.lineTo(22, 0); ctx.stroke();
  ctx.lineWidth = 24; // coat body
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(6, -138); ctx.stroke();
  ctx.fillStyle = '#e4572e'; // scarf tail in the wind
  ctx.beginPath();
  ctx.moveTo(2, -132);
  ctx.quadraticCurveTo(-34, -128 + Math.sin(t * 5) * 6, -52, -112 + Math.sin(t * 5 + 1) * 8);
  ctx.quadraticCurveTo(-30, -112, 0, -118);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0c297'; // head
  ctx.beginPath(); ctx.arc(10, -156, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#274156'; // wide hat
  ctx.beginPath(); ctx.ellipse(10, -168, 30, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(10, -170, 17, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#12262e'; ctx.lineWidth = 12; // arms to rod grip
  ctx.beginPath(); ctx.moveTo(6, -128); ctx.lineTo(52, -104); ctx.moveTo(6, -122); ctx.lineTo(38, -96); ctx.stroke();
  ctx.restore();
  // rod: bends with power / tension
  const bend = state.mode === 'charge' ? state.power * 46
    : state.mode === 'fight' && state.fight ? state.fight.tension * 74 : 12;
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax + 30, ay - 92);
  ctx.quadraticCurveTo(ax + 86, ay - 150 - bend * 0.4, ROD_TIP.x, ROD_TIP.y + bend * 0.55);
  ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ax + 44, ay - 100, 9, 0, Math.PI * 2); ctx.stroke();
}

function drawLineAndBobber(ctx, state, t) {
  const tipY = ROD_TIP.y + (state.mode === 'fight' && state.fight ? state.fight.tension * 40 : 6);
  ctx.lineCap = 'round';
  if (state.mode === 'fight' && state.fight) {
    const f = state.fight;
    const taut = f.tension;
    ctx.strokeStyle = taut > 0.78 ? '#ff6b4a' : 'rgba(255,250,235,0.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, tipY);
    ctx.quadraticCurveTo((ROD_TIP.x + f.fishX) / 2, Math.min(tipY, f.fishY) - 30 + (1 - taut) * 90, f.fishX, f.fishY);
    ctx.stroke();
    // the fish on the end of the line, thrashing near the surface
    const size = 74 + Math.min(60, f.caught.kg * 3);
    drawFish(ctx, f.caught.species, f.fishX, f.fishY, size, true, t * 6);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '800 21px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(f.mood === 'run' ? 'RUNNING — ease off!' : 'RESTING — reel now!', f.fishX, WATER_Y - 16);
  } else if (['fly', 'wait', 'bite'].includes(state.mode)) {
    const b = state.bobber;
    ctx.strokeStyle = 'rgba(255,250,235,0.9)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, tipY);
    ctx.quadraticCurveTo((ROD_TIP.x + b.x) / 2, Math.min(tipY, b.y) - 46, b.x, b.y);
    ctx.stroke();
    // bobber: red over white
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(b.x, b.y - 3, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath(); ctx.arc(b.x, b.y - 3, 10, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#2c1c12'; ctx.fillRect(b.x - 1.6, b.y - 24, 3.2, 12);
    if (state.mode === 'bite') {
      const pop = 1 + Math.sin(t * 16) * 0.12;
      ctx.save(); ctx.translate(b.x, b.y - 74); ctx.scale(pop, pop);
      ctx.fillStyle = '#f2a541';
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#fff3d6'; ctx.stroke();
      ctx.fillStyle = '#7a2e12'; ctx.font = '900 40px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 2);
      ctx.restore(); ctx.textBaseline = 'alphabetic';
      // a fish shape rises to the bobber
      drawFish(ctx, { kind: 'slim', body: '#4a90b8', belly: '#d6ecf5', fin: '#2c5f7a', rarity: 1 },
        b.x - 6, WATER_Y + 44, 66, false, t * 5);
    }
    if (state.mode === 'wait') {
      drawShadowFish(ctx, b.x - 70 + Math.sin(t * 0.9) * 26, WATER_Y + 66, 34, t, 1.3);
    }
  } else if (state.mode === 'caught' && state.lastCatch) {
    // landed fish arcs over the pier with the line still attached
    const fx = ROD_TIP.x + 130, fy = WATER_Y - 120 + Math.sin(t * 3) * 8;
    ctx.strokeStyle = 'rgba(255,250,235,0.95)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, tipY); ctx.lineTo(fx, fy); ctx.stroke();
    drawFish(ctx, state.lastCatch.species, fx, fy, 92 + Math.min(50, state.lastCatch.kg * 2.4), true, t * 7);
  } else {
    // idle: lure dangling from the tip, swaying
    const lx = ROD_TIP.x + Math.sin(t * 1.8) * 7, ly = tipY + 64;
    ctx.strokeStyle = 'rgba(255,250,235,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, tipY); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath(); ctx.ellipse(lx, ly + 8, 6, 11, 0.3, 0, Math.PI * 2); ctx.fill();
  }
}
