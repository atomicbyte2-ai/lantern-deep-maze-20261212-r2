// The vault board: all 12 named vaults with depth, size, rule, par,
// wardens, best time and grade - the breadth catalogue in one frame.
import { VAULTS } from './vaultCatalog.js';
import { PALETTE } from './wallRenderer.js';
import { drawFooterStrip } from './hudGauges.js';
import { formatRunTime } from './runTimer.js';
import { relicLedgerLine } from './relicLedger.js';

export function drawVaultBoard(ctx, w, h, records, selected) {
  ctx.save();
  ctx.fillStyle = '#07242f'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '900 44px Georgia, serif';
  ctx.fillText('THE VAULT BOARD', 44, 48);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '900 20px Arial, sans-serif';
  ctx.fillText(`${relicLedgerLine(records)} - CLICK A VAULT OR USE ARROWS + ENTER`, 44, 86);
  const cols = [
    ['VAULT', 44], ['NAME', 128], ['DEPTH', 470], ['SIZE', 560], ['RULE', 660],
    ['PAR', 990], ['WARDENS', 1062], ['BEST / GRADE', 1148],
  ];
  ctx.fillStyle = '#8fb8b2';
  ctx.font = '900 15px Arial, sans-serif';
  for (const [label, x] of cols) ctx.fillText(label, x, 118);
  VAULTS.forEach((v, i) => {
    const y = 146 + i * 47;
    const rec = records[i];
    ctx.fillStyle = i === selected ? '#14505e' : i % 2 ? '#0a2f3a' : '#082833';
    ctx.fillRect(34, y - 21, w - 68, 42);
    if (i === selected) { ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 2.5; ctx.strokeRect(34, y - 21, w - 68, 42); }
    ctx.font = '900 20px Arial, sans-serif';
    ctx.fillStyle = rec ? PALETTE.exit : PALETTE.cream;
    ctx.fillText(String(i + 1), 52, y);
    ctx.font = '900 20px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(v.name, 128, y);
    ctx.font = '800 18px Arial, sans-serif';
    ctx.fillStyle = '#cfe9e4';
    ctx.fillText(`${v.depth} M`, 470, y);
    ctx.fillText(`${v.w}x${v.h}`, 560, y);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillText(v.rule, 660, y);
    ctx.fillStyle = '#cfe9e4';
    ctx.fillText(formatRunTime(v.par), 990, y);
    ctx.fillStyle = v.wardens ? PALETTE.magenta : '#6d8a86';
    ctx.fillText(String(v.wardens), 1092, y);
    ctx.fillStyle = rec ? PALETTE.exit : '#6d8a86';
    ctx.fillText(rec ? `${formatRunTime(rec.elapsed)}  ${rec.grade}` : '- - -', 1148, y);
  });
  drawFooterStrip(ctx, w, h - 28);
  ctx.restore();
}
export function vaultIndexAtY(y) {
  const i = Math.floor((y - 125) / 47);
  return i >= 0 && i < VAULTS.length ? i : -1;
}
