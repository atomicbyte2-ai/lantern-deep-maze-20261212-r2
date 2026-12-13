// The parchment-and-brass chart: fills as the lantern lights tiles, with
// the visited trail, found dead ends, chalk marks, spotted items and exit.
import { TILE, keyOf } from './mazeGenerator.js';
import { PALETTE } from './wallRenderer.js';
import { spottedItems } from './keyAndGateLogic.js';
import { chartCoveragePercent } from './fogOfWarMap.js';

export function drawMinimapChart(ctx, state, box, big = false) {
  const { maze, fog } = state;
  ctx.save();
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = big ? 5 : 3;
  ctx.strokeRect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
  ctx.fillStyle = '#5a4320';
  ctx.font = `900 ${big ? 24 : 17}px Georgia, serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`VAULT CHART - ${chartCoveragePercent(fog, maze)}% MAPPED`, box.x + 12, box.y + (big ? 22 : 16));
  const top = box.y + (big ? 42 : 32);
  const cell = Math.min((box.w - 20) / maze.w, (box.h - (big ? 58 : 46)) / maze.h);
  const ox = box.x + (box.w - cell * maze.w) / 2;
  const oy = top + ((box.h - (big ? 58 : 46)) - cell * maze.h) / 2;
  for (let y = 0; y < maze.h; y++) for (let x = 0; x < maze.w; x++) {
    if (!fog.seen.has(keyOf(x, y))) continue;
    const t = maze.tiles[y][x];
    ctx.fillStyle = t === TILE.WALL ? '#6d5836' : t === TILE.GATE ? '#1f8f8a' : t === TILE.FLOODED ? '#2b7fb8' : '#f7ecd2';
    ctx.fillRect(ox + x * cell, oy + y * cell, Math.ceil(cell), Math.ceil(cell));
  }
  // Visited trail.
  ctx.strokeStyle = '#c2571b'; ctx.lineWidth = big ? 3.5 : 2.4;
  ctx.beginPath();
  fog.trail.forEach((p, i) => {
    const px = ox + (p.x + 0.5) * cell, py = oy + (p.y + 0.5) * cell;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  const pin = (x, y, color, label) => {
    const px = ox + (x + 0.5) * cell, py = oy + (y + 0.5) * cell;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(px, py, Math.max(3.4, cell * 0.34), 0, Math.PI * 2); ctx.fill();
    if (label && cell > 11) {
      ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(cell * 0.62)}px Arial`;
      ctx.textAlign = 'center'; ctx.fillText(label, px, py + 1);
    }
  };
  for (const k of fog.deadEndsFound) {
    const [x, y] = k.split(',').map(Number);
    pin(x, y, PALETTE.danger, 'x');
  }
  for (const item of spottedItems(state)) {
    pin(item.x, item.y, item.kind === 'key' ? '#d99a16' : item.kind === 'flask' ? '#e07b1f' : '#7a4fd0',
      item.kind === 'key' ? 'K' : item.kind === 'flask' ? 'O' : 'R');
  }
  for (const m of state.chalkMarks) pin(m.x, m.y, '#ffffff', String(m.n));
  if (state.exitSeen || state.hasChart) pin(state.exit.x, state.exit.y, '#2fae1f', 'E');
  for (const w of state.wardens) {
    if (fog.seen.has(keyOf(w.x, w.y))) pin(w.x, w.y, PALETTE.magenta, 'W');
  }
  // Player arrow.
  const px = ox + (state.player.x + 0.5) * cell, py = oy + (state.player.y + 0.5) * cell;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(Math.atan2(state.facing.y, state.facing.x));
  ctx.fillStyle = '#b3540e';
  ctx.beginPath();
  ctx.moveTo(cell * 0.62, 0); ctx.lineTo(-cell * 0.42, cell * 0.4); ctx.lineTo(-cell * 0.42, -cell * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
}
