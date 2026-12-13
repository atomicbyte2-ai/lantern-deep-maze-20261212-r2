// Warm amber lantern pool over the maze; explored-but-unlit tiles stay
// dimly visible so the chart and the world agree, darkness hides the rest.
export function applyLanternLight(ctx, view, playerPx, radiusPx, flareOn) {
  const grad = ctx.createRadialGradient(playerPx.x, playerPx.y, radiusPx * 0.12, playerPx.x, playerPx.y, radiusPx * 1.55);
  grad.addColorStop(0, 'rgba(255,190,80,0.20)');
  grad.addColorStop(0.55, 'rgba(255,150,50,0.07)');
  grad.addColorStop(1, 'rgba(2,10,14,0.34)');
  ctx.fillStyle = grad;
  ctx.fillRect(view.x, view.y, view.w, view.h);
  // Dark beyond the light so shrinking oil is felt, but charted corridors
  // stay readable - the maze itself must never vanish into black.
  const dark = ctx.createRadialGradient(playerPx.x, playerPx.y, radiusPx * (flareOn ? 1.6 : 1.05), playerPx.x, playerPx.y, radiusPx * 2.3);
  dark.addColorStop(0, 'rgba(2,10,14,0)');
  dark.addColorStop(1, 'rgba(1,6,9,0.52)');
  ctx.fillStyle = dark;
  ctx.fillRect(view.x, view.y, view.w, view.h);
}
export function litAmount(distanceTiles, radiusTiles) {
  return Math.max(0, Math.min(1, 1.15 - distanceTiles / (radiusTiles + 0.6)));
}
