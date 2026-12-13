// Brass-and-glass diving gauges: big numbers on cream plates along the
// top and bottom edges, readable when the cover shrinks to 300px.
import { PALETTE } from './wallRenderer.js';
import { formatRunTime } from './runTimer.js';
import { floodCallout, floodIsUrgent } from './risingWaterTimer.js';
import { exitCallout } from './exitBeacon.js';
import { TOOLS } from './routeTools.js';
import { VAULTS, TOTAL_RELICS, MAZE_SIZES } from './vaultCatalog.js';
import { TRAPS } from './trapCatalog.js';
import { RULE_LADDER } from './difficultyLadder.js';

export function gaugePlate(ctx, x, y, w, h, label, value, accent = PALETTE.ink) {
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  ctx.fillStyle = '#7a5c22';
  ctx.font = '900 13px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 14);
  ctx.fillStyle = accent;
  ctx.font = `900 ${value.length > 7 ? 25 : 31}px Arial, sans-serif`;
  ctx.fillText(value, x + w / 2, y + h - 21);
  ctx.restore();
}

export function drawTopGauges(ctx, state, width) {
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, width, 76);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 76, width, 4);
  const oilAccent = state.oil < 25 ? PALETTE.danger : PALETTE.ink;
  gaugePlate(ctx, 10, 7, 132, 62, 'LANTERN OIL', `${Math.round(state.oil)}%`, oilAccent);
  // Oil bar inside the plate.
  ctx.fillStyle = '#d8c69a'; ctx.fillRect(20, 58, 112, 7);
  ctx.fillStyle = state.oil < 25 ? PALETTE.danger : PALETTE.amber;
  ctx.fillRect(20, 58, 112 * Math.max(0, state.oil) / 100, 7);
  gaugePlate(ctx, 152, 7, 150, 62, floodIsUrgent(state) ? 'FLOOD - HURRY' : 'RISING WATER',
    floodCallout(state).replace('FLOOD IN ', ''), floodIsUrgent(state) ? PALETTE.danger : '#0b5a74');
  gaugePlate(ctx, 312, 7, 150, 62, 'RUN TIME', formatRunTime(state.elapsed));
  gaugePlate(ctx, 472, 7, 118, 62, 'VAULT', `${state.vaultIndex + 1}/${VAULTS.length}`);
  gaugePlate(ctx, 600, 7, 118, 62, 'DEPTH', `${state.vault.depth} M`);
  gaugePlate(ctx, 728, 7, 118, 62, 'KEYS', `${state.keysFound}/${state.vault.keys}`);
  gaugePlate(ctx, 856, 7, 132, 62, 'RELICS', `${state.relics}/${state.vault.relics}`);
  gaugePlate(ctx, 998, 7, 132, 62, 'WRONG TURNS', String(state.wrongTurns),
    state.wrongTurns ? PALETTE.danger : PALETTE.ink);
  gaugePlate(ctx, 1140, 7, 130, 62, 'STEPS', String(state.steps));
}

export function drawToolBar(ctx, state, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,28,36,0.94)';
  ctx.fillRect(x, y, w, 64);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, 62);
  const cellW = w / TOOLS.length;
  TOOLS.forEach((tool, i) => {
    const cx = x + i * cellW;
    const count = state.tools[tool.id];
    ctx.fillStyle = count > 0 ? PALETTE.amber : '#5d6d70';
    ctx.font = '900 19px Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${tool.key} ${tool.name} x${count}`, cx + cellW / 2, y + 20);
    ctx.fillStyle = '#bfe6e0';
    ctx.font = '700 14px Arial, sans-serif';
    ctx.fillText(tool.hint, cx + cellW / 2, y + 45);
    if (i) { ctx.fillStyle = 'rgba(201,151,63,0.5)'; ctx.fillRect(cx, y + 8, 2, 48); }
  });
  ctx.restore();
}

export function drawExitStrip(ctx, state, x, y, w) {
  ctx.save();
  ctx.fillStyle = '#0d2f16';
  ctx.fillRect(x, y, w, 40);
  ctx.strokeStyle = PALETTE.exit; ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, 38);
  ctx.fillStyle = PALETTE.exit;
  ctx.font = '900 21px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(exitCallout(state), x + w / 2, y + 21);
  ctx.restore();
}

export function contentFooterLine() {
  return `${VAULTS.length} NAMED VAULTS - ${MAZE_SIZES} MAZE SIZES - ${RULE_LADDER.length} RULES - ${TOOLS.length} ROUTE TOOLS - ${TRAPS.length} TRAPS - ${TOTAL_RELICS} RELICS - 4 WARDENS DEEP`;
}
export function drawFooterStrip(ctx, width, y) {
  ctx.save();
  ctx.fillStyle = '#04141a';
  ctx.fillRect(0, y, width, 28);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '900 16px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(contentFooterLine(), width / 2, y + 15);
  ctx.restore();
}
