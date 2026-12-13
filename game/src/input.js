// Keyboard, mouse and touch unified into press / release / key events.
export function attachInput(canvas, handlers) {
  let held = false;
  const press = (src) => { if (!held) { held = true; handlers.onPress(src); } };
  const release = (src) => { if (held) { held = false; handlers.onRelease(src); } };

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key;
    if (k === ' ' || k === 'Spacebar') { e.preventDefault(); press('key'); }
    else handlers.onKey(k);
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); release('key'); }
  });
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press('pointer'); });
  window.addEventListener('pointerup', () => release('pointer'));
  canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  return { isHeld: () => held };
}
