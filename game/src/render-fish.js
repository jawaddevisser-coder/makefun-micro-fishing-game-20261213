// Fish silhouettes drawn per species kind: slim, round, long, flat, whisker.
export function drawFish(ctx, species, x, y, size, flip, wobble) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.rotate(Math.sin(wobble) * 0.08);
  const s = size;
  const tail = Math.sin(wobble * 2.2) * s * 0.16;
  ctx.fillStyle = species.fin;
  // tail fin
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, 0);
  ctx.lineTo(-s * 0.78, -s * 0.30 + tail);
  ctx.lineTo(-s * 0.70, tail * 0.4);
  ctx.lineTo(-s * 0.78, s * 0.30 + tail);
  ctx.closePath(); ctx.fill();
  // body by kind
  const dims = {
    slim: [0.52, 0.20], round: [0.46, 0.34], long: [0.72, 0.15],
    flat: [0.55, 0.40], whisker: [0.55, 0.24],
  }[species.kind] || [0.5, 0.22];
  const grad = ctx.createLinearGradient(0, -s * dims[1], 0, s * dims[1]);
  grad.addColorStop(0, species.body); grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * dims[0], s * dims[1], 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-s * 0.18, -s * dims[1] * 0.85);
  ctx.quadraticCurveTo(s * 0.05, -s * (dims[1] + 0.22), s * 0.28, -s * dims[1] * 0.8);
  ctx.closePath(); ctx.fill();
  // side fin
  ctx.beginPath();
  ctx.ellipse(s * 0.08, s * 0.10, s * 0.16, s * 0.07, 0.6, 0, Math.PI * 2);
  ctx.fill();
  // stripes / spots by rarity band
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  if (species.rarity >= 1) for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(-s * 0.22 + i * s * 0.2, -s * 0.03, s * 0.035, s * dims[1] * 0.7, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  if (species.kind === 'whisker') {
    ctx.strokeStyle = species.fin; ctx.lineWidth = Math.max(2, s * 0.03); ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.48, dir * s * 0.05);
      ctx.quadraticCurveTo(s * 0.72, dir * s * 0.22, s * 0.86, dir * s * 0.10 + tail * 0.3);
      ctx.stroke();
    }
  }
  if (species.kind === 'flat') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-s * 0.05, -s * 0.12, s * 0.1, s * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  }
  // eye + gill
  ctx.fillStyle = '#10222a';
  ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.05, Math.max(2.5, s * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(s * 0.355, -s * 0.07, Math.max(1, s * 0.016), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(16,34,42,0.35)'; ctx.lineWidth = Math.max(1.5, s * 0.02);
  ctx.beginPath(); ctx.arc(s * 0.22, 0, s * dims[1] * 0.75, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}

// A shadow school drifting under the surface, pure mood.
export function drawShadowFish(ctx, x, y, size, t, seed) {
  ctx.save();
  ctx.globalAlpha = 0.20;
  ctx.fillStyle = '#06222b';
  const wob = Math.sin(t * 2 + seed) * 4;
  ctx.beginPath();
  ctx.ellipse(x, y + wob, size, size * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - size, y + wob);
  ctx.lineTo(x - size * 1.5, y + wob - size * 0.4);
  ctx.lineTo(x - size * 1.5, y + wob + size * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
