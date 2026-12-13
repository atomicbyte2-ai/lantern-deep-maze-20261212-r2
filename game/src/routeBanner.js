// The centre banner states the current route decision in numbers, so a
// still frame shows the choice the player is actually making.
import { PALETTE } from './wallRenderer.js';

export function drawRouteBanner(ctx, state, cx, y) {
  const text = state.banner;
  if (!text) return;
  ctx.save();
  ctx.font = '900 23px Arial, sans-serif';
  const w = Math.min(860, ctx.measureText(text).width + 52);
  ctx.fillStyle = 'rgba(5,24,32,0.92)';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, y);
  ctx.lineTo(cx + w / 2, y);
  ctx.lineTo(cx + w / 2 - 18, y + 44);
  ctx.lineTo(cx - w / 2 + 18, y + 44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 23);
  ctx.restore();
}
export function drawVaultTitlePlate(ctx, state, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,28,36,0.94)';
  ctx.fillRect(x, y, w, 58);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, 56);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '900 20px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`VAULT ${state.vaultIndex + 1} - ${state.vault.name}`, x + w / 2, y + 19);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '900 16px Arial, sans-serif';
  ctx.fillText(`${state.vault.rule} - PAR ${Math.floor(state.vault.par / 60)}:${String(state.vault.par % 60).padStart(2, '0')} - ${state.vault.w}x${state.vault.h}`, x + w / 2, y + 42);
  ctx.restore();
}
