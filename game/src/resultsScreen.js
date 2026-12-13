// Results: the finish lands with a burst and a stats table - time vs par,
// oil left, relics, wrong turns, near misses, tools used, grade.
import { PALETTE } from './wallRenderer.js';
import { drawFooterStrip } from './hudGauges.js';
import { formatRunTime } from './runTimer.js';
import { drawFinishBurst } from './juiceEffects.js';
import { VAULTS } from './vaultCatalog.js';

export function drawResultsScreen(ctx, state, w, h, time) {
  const r = state.finished;
  ctx.save();
  ctx.fillStyle = '#07242f'; ctx.fillRect(0, 0, w, h);
  if (r.won) drawFinishBurst(ctx, w / 2, 205, time);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = r.won ? PALETTE.exit : PALETTE.danger;
  ctx.font = '900 62px Georgia, serif';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 20;
  ctx.fillText(r.won ? `VAULT CLEARED - GRADE ${r.grade}` : 'THE DIVE IS LOST', w / 2, 108);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '900 25px Arial, sans-serif';
  ctx.fillText(r.won
    ? `VAULT ${r.vaultIndex + 1} ${state.vault.name} - ${formatRunTime(r.elapsed)} - GRADE ${r.grade}`
    : r.reason, w / 2, 162);
  const rows = [
    ['TIME vs PAR', `${formatRunTime(r.elapsed)}  /  PAR ${formatRunTime(r.par)}`],
    ['LANTERN OIL LEFT', `${r.oilLeft}%`],
    ['RELICS RECOVERED', `${r.relics}/${r.relicsTotal}`],
    ['WRONG TURNS (DEAD ENDS)', String(r.wrongTurns)],
    ['WARDEN NEAR MISSES', String(r.nearMisses)],
    ['TOOLS USED', String(r.toolsUsed)],
    ['SHORTCUTS OPENED', String(r.gatesOpened)],
    ['STEPS TAKEN', String(r.steps)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 232 + i * 52;
    ctx.fillStyle = i % 2 ? '#0a2f3a' : '#0d3947';
    ctx.fillRect(330, y - 23, 620, 46);
    ctx.strokeStyle = 'rgba(201,151,63,0.55)'; ctx.lineWidth = 1.5;
    ctx.strokeRect(330, y - 23, 620, 46);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9fc6c0';
    ctx.font = '900 19px Arial, sans-serif';
    ctx.fillText(label, 356, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '900 25px Arial, sans-serif';
    ctx.fillText(value, 924, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '900 24px Arial, sans-serif';
  const last = r.vaultIndex >= VAULTS.length - 1;
  ctx.fillText(r.won
    ? (last ? 'ENTER: FULL RUN SUMMARY - R: RETRY - B: VAULT BOARD' : `ENTER: DIVE VAULT ${r.vaultIndex + 2} - R: RETRY - B: VAULT BOARD`)
    : 'R: RETRY THIS VAULT - B: VAULT BOARD', w / 2, 700);
  drawFooterStrip(ctx, w, h - 28);
  ctx.restore();
}

export function drawRunSummary(ctx, records, w, h) {
  ctx.save();
  ctx.fillStyle = '#07242f'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.exit;
  ctx.font = '900 58px Georgia, serif';
  ctx.fillText('THE LANTERN HEART IS LIT', w / 2, 120);
  const cleared = Object.keys(records).length;
  const relics = Object.values(records).reduce((n, r) => n + r.relics, 0);
  const wrong = Object.values(records).reduce((n, r) => n + r.wrongTurns, 0);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '900 28px Arial, sans-serif';
  ctx.fillText(`VAULTS CLEARED ${cleared}/12 - RELICS ${relics}/36 - WRONG TURNS ${wrong}`, w / 2, 205);
  VAULTS.forEach((v, i) => {
    const rec = records[i];
    const x = i % 2 ? 680 : 120;
    const y = 285 + Math.floor(i / 2) * 58;
    ctx.textAlign = 'left';
    ctx.fillStyle = rec ? PALETTE.cream : '#5d7a76';
    ctx.font = '800 21px Arial, sans-serif';
    ctx.fillText(`${i + 1}. ${v.name}`, x, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = rec ? PALETTE.exit : '#5d7a76';
    ctx.fillText(rec ? `${formatRunTime(rec.elapsed)} ${rec.grade}` : '-', x + 480, y);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '900 24px Arial, sans-serif';
  ctx.fillText('B: VAULT BOARD - ENTER: DIVE AGAIN', w / 2, 700);
  drawFooterStrip(ctx, w, h - 28);
  ctx.restore();
}
