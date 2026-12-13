// Lantern Tide — boot, main loop, and mode transitions.
import { W, H, SPOTS, clamp } from './config.js';
import { newState, loadProgress, startNextDay } from './game-state.js';
import {
  beginCharge, releaseCast, updateFlight, updateWait, updateBite,
  strikeHook, updateFight, updateParticles, addRipple,
} from './cast-and-reel.js';
import { buySelected, SHOP_KEYS } from './shop-and-ledger.js';
import { drawScene } from './render-scene.js';
import {
  drawHud, drawPrompt, drawPowerMeter, drawFightMeters, drawCatchCard,
  drawShopAndLedger, drawTitle, drawHelp, drawPauseAndDayEnd,
} from './render-ui.js';
import { attachInput } from './input.js';
import { applyShot, shotFromUrl } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = newState();
loadProgress(state);
const shot = shotFromUrl();
if (shot) applyShot(state, shot);

let holding = false;

function onPress() {
  holding = true;
  if (shot) return;
  if (state.mode === 'title') { state.mode = 'aim'; sfx.ui(); return; }
  if (state.mode === 'aim' || state.mode === 'caught') beginCharge(state);
  else if (state.mode === 'wait' || state.mode === 'bite') strikeHook(state);
  else if (state.mode === 'dayend') startNextDay(state);
}
function onRelease() {
  holding = false;
  if (shot) return;
  if (state.mode === 'charge') releaseCast(state);
}
function onKey(k) {
  if (shot) return;
  const key = k.length === 1 ? k.toLowerCase() : k;
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (state.mode === 'title' && (key === 'Enter')) { state.mode = 'aim'; sfx.ui(); return; }
  if (key === 'p' && !['title', 'dayend'].includes(state.mode)) {
    if (state.mode === 'pause') state.mode = state.prevMode;
    else { state.prevMode = state.mode; state.mode = 'pause'; }
    return;
  }
  if (key === 'h') {
    if (state.mode === 'help') state.mode = state.prevMode;
    else if (!['title'].includes(state.mode)) { state.prevMode = state.mode; state.mode = 'help'; }
    return;
  }
  if (key === 'Escape') {
    if (state.mode === 'shop' || state.mode === 'help') state.mode = 'aim';
    return;
  }
  if (key === 's' && ['aim', 'caught', 'shop'].includes(state.mode)) {
    state.mode = state.mode === 'shop' ? 'aim' : 'shop'; sfx.ui(); return;
  }
  if (state.mode === 'shop') {
    if (key === 'ArrowUp') state.shopSel = (state.shopSel + SHOP_KEYS.length - 1) % SHOP_KEYS.length;
    if (key === 'ArrowDown') state.shopSel = (state.shopSel + 1) % SHOP_KEYS.length;
    if (key === 'Enter') buySelected(state);
    return;
  }
  if (state.mode === 'dayend' && key === 'Enter') { startNextDay(state); return; }
  if (['aim', 'caught'].includes(state.mode)) {
    if (key === 'ArrowLeft' || key === 'a') moveSpot(-1);
    if (key === 'ArrowRight' || key === 'd') moveSpot(1);
    if (key === 'ArrowUp') state.angle = clamp(state.angle + 0.08, 0.3, 1);
    if (key === 'ArrowDown') state.angle = clamp(state.angle - 0.08, 0.3, 1);
  }
}
function moveSpot(dir) {
  state.spot = (state.spot + dir + SPOTS.length) % SPOTS.length;
  state.message = SPOTS[state.spot].name + ' — ' + SPOTS[state.spot].tag;
  state.messageT = 2.2;
  sfx.ui();
}
attachInput(canvas, { onPress, onRelease, onKey });

function update(dt) {
  state.time += dt;
  if (state.messageT > 0) state.messageT -= dt;
  if (state.shake > 0) state.shake -= dt;
  updateParticles(state, dt);
  if (shot || ['title', 'pause', 'help', 'shop', 'dayend'].includes(state.mode)) return;
  // the day runs dawn to night in about six minutes of fishing
  state.dayT += dt / 360;
  if (state.dayT >= 1) { state.dayT = 1; state.mode = 'dayend'; state.fight = null; return; }
  if (state.mode === 'charge') {
    state.power += state.powerDir * dt * 1.15;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === 'fly') updateFlight(state, dt);
  else if (state.mode === 'wait') updateWait(state, dt);
  else if (state.mode === 'bite') updateBite(state, dt);
  else if (state.mode === 'fight') updateFight(state, dt, holding);
  if (state.rng() < dt * 0.7) addRipple(state, 420 + state.rng() * 780, 460 + state.rng() * 40, 16);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state);
  drawHud(ctx, state);
  drawPowerMeter(ctx, state);
  drawFightMeters(ctx, state);
  drawCatchCard(ctx, state);
  drawPrompt(ctx, state);
  drawShopAndLedger(ctx, state);
  drawTitle(ctx, state);
  drawHelp(ctx, state);
  drawPauseAndDayEnd(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
