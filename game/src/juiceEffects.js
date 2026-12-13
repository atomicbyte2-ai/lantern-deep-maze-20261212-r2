// Feel, frozen into stills: water ripples behind the keeper, lantern
// sparks, warden glow trails, impact text and the finish burst.
import { PALETTE } from './wallRenderer.js';

export function drawRipples(ctx, state, toPx, size) {
  for (const r of state.ripples) {
    const p = toPx(r.x, r.y);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.55 - r.age * 0.35);
    ctx.strokeStyle = '#7fe8e2'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + size * 0.22, size * (0.18 + r.age * 0.3), size * (0.08 + r.age * 0.13), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
export function drawSparks(ctx, state, toPx) {
  ctx.save();
  ctx.fillStyle = PALETTE.amber;
  ctx.shadowColor = PALETTE.amber; ctx.shadowBlur = 8;
  for (const s of state.sparks) {
    const p = toPx(s.x, s.y);
    ctx.globalAlpha = Math.max(0, 1 - s.age);
    ctx.beginPath(); ctx.arc(p.x, p.y - 14, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
export function drawWardenTrail(ctx, warden, toPx, size) {
  warden.trail.forEach((t, i) => {
    const p = toPx(t.x, t.y);
    ctx.save();
    ctx.globalAlpha = 0.08 + (i / Math.max(1, warden.trail.length)) * 0.3;
    ctx.fillStyle = PALETTE.magenta;
    ctx.shadowColor = PALETTE.magenta; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(p.x, p.y, size * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
}
export function drawFinishBurst(ctx, cx, cy, time) {
  ctx.save();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2 + time * 0.4;
    const len = 60 + ((i * 37) % 90);
    ctx.strokeStyle = i % 3 ? PALETTE.exit : PALETTE.amber;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
}
export function drawImpactText(ctx, state, cx, cy) {
  if (!state.impact || state.elapsed > state.impactUntil) return;
  ctx.save();
  ctx.font = '900 27px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(state.impact).width + 36;
  ctx.fillStyle = 'rgba(6,22,28,0.88)';
  ctx.fillRect(cx - w / 2, cy - 24, w, 48);
  ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 2;
  ctx.strokeRect(cx - w / 2, cy - 24, w, 48);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(state.impact, cx, cy + 1);
  ctx.restore();
}
