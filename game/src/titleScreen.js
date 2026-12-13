// Title screen over a dim live maze: name, the dive in one line, controls.
import { PALETTE } from './wallRenderer.js';
import { drawFooterStrip } from './hudGauges.js';

export function drawTitleScreen(ctx, w, h, time) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#07242f'); grad.addColorStop(1, '#03141b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
  // Lantern glow.
  const glow = ctx.createRadialGradient(w / 2, 300, 20, w / 2, 300, 430);
  glow.addColorStop(0, 'rgba(255,179,64,0.5)');
  glow.addColorStop(1, 'rgba(255,179,64,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '900 104px Georgia, serif';
  ctx.shadowColor = PALETTE.amber; ctx.shadowBlur = 26;
  ctx.fillText('LANTERN DEEP', w / 2, 215);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '900 27px Arial, sans-serif';
  ctx.fillText('A FLOODED CATACOMB - 12 VAULTS - YOUR LIGHT IS YOUR MAP', w / 2, 292);
  ctx.fillStyle = '#cfe9e4';
  ctx.font = '700 23px Arial, sans-serif';
  const lines = [
    'Oil burns as you walk and the light shrinks. Dead ends cost oil and time.',
    'Find the chart, price the shortcut against the flood, outrun the wardens.',
    '',
    'WASD / ARROWS move - CLICK a seen tile to auto-walk - M big chart - ESC pause',
    '1 FLARE - 2 CHALK - 3 RUNE KEY - 4 PUMP CHARGE',
  ];
  lines.forEach((line, i) => ctx.fillText(line, w / 2, 368 + i * 38));
  const pulse = 0.75 + 0.25 * Math.sin(time * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.exit;
  ctx.font = '900 34px Arial, sans-serif';
  ctx.fillText('PRESS ENTER - DIVE TO VAULT 1', w / 2, 622);
  ctx.restore();
  ctx.fillStyle = '#9fc6c0';
  ctx.font = '700 19px Arial, sans-serif';
  ctx.fillText('B or TAB: the vault board - every vault, rule, par and grade', w / 2, 672);
  drawFooterStrip(ctx, w, h - 28);
  ctx.restore();
}
