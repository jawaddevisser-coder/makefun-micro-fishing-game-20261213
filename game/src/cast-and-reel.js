// The fishing itself: charge and cast, the wait, the bite window, and the
// tension fight where the fish must be read, not mashed.
import { ROD_TIP, WATER_Y, clamp, phaseAt, SPOTS } from './config.js';
import { pickFish, rollCatch } from './fish-catalog.js';
import { gearPower, recordCatch } from './game-state.js';
import { sfx } from './audio.js';

export function beginCharge(state) {
  state.mode = 'charge'; state.power = 0; state.powerDir = 1;
}

export function releaseCast(state) {
  const reach = (0.35 + state.power * 0.85) * gearPower(state, 'rod');
  const dist = clamp(reach, 0.2, 1.25);
  state.bobber.x = ROD_TIP.x; state.bobber.y = ROD_TIP.y;
  state.bobber.vx = 300 + dist * 430;
  state.bobber.vy = -(330 + state.angle * 260) * (0.55 + state.power * 0.6);
  state.bobber.zone = dist < 0.55 ? 0 : dist < 0.9 ? 1 : 2;
  state.mode = 'fly';
  sfx.cast();
}

export function updateFlight(state, dt) {
  const b = state.bobber;
  b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
  if (b.y >= WATER_Y + 6 && b.vy > 0) {
    b.y = WATER_Y + 6;
    state.mode = 'wait'; state.waitT = 0; state.nibbles = 0;
    const phase = phaseAt(state.dayT);
    const spot = SPOTS[state.spot];
    const base = 2.2 + state.rng() * 4.5;
    state.biteAt = base / (phase.bite * spot.bite * (0.8 + gearPower(state, 'bait') * 0.25));
    addRipple(state, b.x, WATER_Y + 8, 26);
    sfx.plop();
  }
  if (b.x > 1240) { b.x = 1240; }
}

export function updateWait(state, dt) {
  state.waitT += dt;
  const b = state.bobber;
  b.y = WATER_Y + 6 + Math.sin(state.time * 2.4) * 2.5;
  if (state.waitT > state.biteAt * 0.55 && state.nibbles === 0) {
    state.nibbles = 1; addRipple(state, b.x, WATER_Y + 8, 14); sfx.nibble();
  }
  if (state.waitT >= state.biteAt) {
    state.mode = 'bite'; state.biteWindow = 0.85;
    b.y = WATER_Y + 16;
    addRipple(state, b.x, WATER_Y + 8, 40);
    sfx.bite();
  }
}

export function strikeHook(state) {
  if (state.mode === 'wait') {
    state.message = 'Too soon — the fish spooked.'; state.messageT = 2.2;
    state.mode = 'aim'; return;
  }
  if (state.mode !== 'bite') return;
  const species = pickFish(state.rng, state.spot, state.bobber.zone, gearPower(state, 'bait'));
  const caught = rollCatch(state.rng, species);
  state.fight = {
    caught, stamina: species.stamina, maxStamina: species.stamina,
    tension: 0.35, distance: clamp((state.bobber.x - ROD_TIP.x) / 760, 0.25, 1),
    mood: 'run', moodT: 0.9 + state.rng() * 0.8, fishX: state.bobber.x, fishY: WATER_Y + 90,
    reelTick: 0,
  };
  state.mode = 'fight';
  sfx.hook();
}

export function updateBite(state, dt) {
  state.biteWindow -= dt;
  state.bobber.y = WATER_Y + 16 + Math.sin(state.time * 18) * 2;
  if (state.biteWindow <= 0) {
    state.message = 'Too late — it slipped the hook.'; state.messageT = 2.2;
    state.mode = 'aim';
  }
}

// Hold to reel: tension climbs and distance shrinks. While the fish runs,
// reeling spikes tension; while it rests, reeling is safe and drains stamina.
export function updateFight(state, dt, holding) {
  const f = state.fight; if (!f) return;
  const lineMax = gearPower(state, 'line');
  f.moodT -= dt;
  if (f.moodT <= 0) {
    const style = f.caught.species.fight;
    const runChance = style === 'bull' ? 0.62 : style === 'dart' ? 0.55 : style === 'leaper' ? 0.45 : 0.38;
    f.mood = state.rng() < runChance ? 'run' : 'rest';
    f.moodT = f.mood === 'run' ? 0.7 + state.rng() * 0.9 : 0.8 + state.rng() * 1.1;
    if (style === 'leaper' && f.mood === 'run' && state.rng() < 0.5) {
      addSplash(state, f.fishX, WATER_Y + 4, 26); sfx.splash();
    }
  }
  const running = f.mood === 'run';
  if (holding) {
    f.tension += (running ? 0.85 : 0.34) * dt / lineMax;
    f.distance -= (running ? 0.045 : 0.16) * dt;
    f.stamina -= (running ? 2.5 : 13) * dt;
    f.reelTick -= dt;
    if (f.reelTick <= 0) { f.reelTick = 0.14; sfx.reel(); }
  } else {
    f.tension -= 0.55 * dt;
    f.distance += (running ? 0.10 : 0.015) * dt;
    f.stamina -= 1.2 * dt;
  }
  if (running) f.tension += 0.16 * dt / lineMax;
  f.tension = clamp(f.tension, 0, 1.25);
  f.distance = clamp(f.distance, 0, 1.15);
  const targetX = ROD_TIP.x + 90 + f.distance * 640;
  f.fishX += (targetX - f.fishX) * Math.min(1, dt * 3.2);
  f.fishY = WATER_Y + 70 + Math.sin(state.time * (running ? 7 : 2.6)) * (running ? 22 : 9) + f.distance * 60;
  if (state.rng() < dt * (running ? 6 : 1.5)) addRipple(state, f.fishX, WATER_Y + 8, 18);

  if (f.tension >= 1) {
    state.message = 'Snap! The line gave way.'; state.messageT = 2.6;
    state.fight = null; state.mode = 'aim'; state.shake = 0.35;
    sfx.snap(); return;
  }
  if (f.distance >= 1.14) {
    state.message = 'It ran the spool dry and was gone.'; state.messageT = 2.6;
    state.fight = null; state.mode = 'aim'; return;
  }
  if (f.stamina <= 0 || f.distance <= 0.02) landFish(state);
}

export function landFish(state) {
  const f = state.fight; if (!f) return;
  recordCatch(state, f.caught);
  addSplash(state, ROD_TIP.x + 120, WATER_Y + 4, 44);
  state.fight = null; state.mode = 'caught'; state.shake = 0.18;
  sfx.splash(); sfx.caught(); sfx.coin();
}

export function addRipple(state, x, y, r) {
  state.ripples.push({ x, y, r: 4, max: r, a: 0.75 });
  if (state.ripples.length > 40) state.ripples.shift();
}
export function addSplash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.splashes.push({
      x, y, vx: (state.rng() - 0.5) * 340, vy: -(120 + state.rng() * 300), life: 0.7 + state.rng() * 0.5,
    });
  }
}
export function updateParticles(state, dt) {
  for (const r of state.ripples) { r.r += 46 * dt; r.a = 0.75 * (1 - r.r / r.max); }
  state.ripples = state.ripples.filter(r => r.r < r.max);
  for (const p of state.splashes) { p.vy += 760 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  state.splashes = state.splashes.filter(p => p.life > 0 && p.y < WATER_Y + 30);
}
