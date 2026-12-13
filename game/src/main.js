// LANTERN DEEP entry point: canvas, camera, world rendering, screen flow.
// Layout: gauge plates on top, maze left, parchment chart right, tool bar
// and exit strip below, content footer at the very bottom.
import { createRun, tryMove, applyTool, tickRun } from './gameState.js';
import { TILE, keyOf, pathBetween } from './mazeGenerator.js';
import { drawFloorTile, drawWallTile, drawGateTile, drawExitSluice, PALETTE } from './wallRenderer.js';
import { applyLanternLight, litAmount } from './lightingPass.js';
import { lightRadiusTiles } from './lanternOilModel.js';
import { drawMinimapChart } from './minimapChart.js';
import { drawTopGauges, drawToolBar, drawExitStrip, drawFooterStrip } from './hudGauges.js';
import { drawRouteBanner, drawVaultTitlePlate } from './routeBanner.js';
import { drawRipples, drawSparks, drawWardenTrail, drawImpactText } from './juiceEffects.js';
import { drawTitleScreen } from './titleScreen.js';
import { drawVaultBoard, vaultIndexAtY } from './vaultBoard.js';
import { drawResultsScreen, drawRunSummary } from './resultsScreen.js';
import { attachInput, MOVE_KEYS, TOOL_KEYS } from './input.js';
import { stageShot } from './shots.js';
import { VAULTS } from './vaultCatalog.js';

const W = 1280, H = 800;
const VIEW = { x: 10, y: 88, w: 884, h: 540 };
const TILE_PX = 42;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261212);

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');

const app = {
  screen: 'title', state: null, records: {}, selected: 0,
  time: 0, moveRepeat: 0, shot: params.get('shot'),
};

function startVault(index) {
  app.state = createRun(index, seed);
  app.screen = 'play';
}
function recordFinish() {
  const s = app.state;
  if (s?.finished?.won) {
    const prev = app.records[s.vaultIndex];
    if (!prev || s.finished.elapsed < prev.elapsed) {
      app.records[s.vaultIndex] = {
        elapsed: s.finished.elapsed, grade: s.finished.grade,
        relics: s.finished.relics, wrongTurns: s.finished.wrongTurns,
      };
    }
  }
}

function onKey(code) {
  if (app.screen === 'title') {
    if (code === 'Enter' || code === 'Space') startVault(0);
    else if (code === 'KeyB' || code === 'Tab') app.screen = 'board';
    return;
  }
  if (app.screen === 'board') {
    if (code === 'ArrowDown' || code === 'KeyS') app.selected = Math.min(VAULTS.length - 1, app.selected + 1);
    else if (code === 'ArrowUp' || code === 'KeyW') app.selected = Math.max(0, app.selected - 1);
    else if (code === 'Enter') startVault(app.selected);
    else if (code === 'Escape') app.screen = 'title';
    return;
  }
  if (app.screen === 'summary') {
    if (code === 'KeyB') app.screen = 'board';
    else if (code === 'Enter') startVault(0);
    return;
  }
  const state = app.state;
  if (!state) return;
  if (app.screen === 'results') {
    if (code === 'Enter' && state.finished?.won) {
      if (state.vaultIndex >= VAULTS.length - 1) app.screen = 'summary';
      else startVault(state.vaultIndex + 1);
    } else if (code === 'KeyR') startVault(state.vaultIndex);
    else if (code === 'KeyB') app.screen = 'board';
    return;
  }
  // Play screen.
  if (code === 'Escape') { state.paused = !state.paused; return; }
  if (code === 'KeyM') { state.bigMap = !state.bigMap; return; }
  if (code === 'KeyB') { app.screen = 'board'; return; }
  if (state.paused) return;
  if (MOVE_KEYS[code]) {
    const d = MOVE_KEYS[code];
    state.autoPath = [];
    tryMove(state, d.x, d.y);
    afterAction();
  } else if (TOOL_KEYS[code]) {
    applyTool(state, TOOL_KEYS[code]);
  }
}
function afterAction() {
  if (app.state?.finished) {
    recordFinish();
    app.screen = 'results';
  }
}
function onClick(x, y) {
  if (app.screen === 'board') {
    const i = vaultIndexAtY(y);
    if (i >= 0) { app.selected = i; startVault(i); }
    return;
  }
  if (app.screen === 'title') { startVault(0); return; }
  const state = app.state;
  if (app.screen !== 'play' || !state || state.paused) return;
  const tile = screenToTile(state, x, y);
  if (!tile) return;
  if (!state.fog.seen.has(keyOf(tile.x, tile.y))) return;
  const path = pathBetween(state.maze, state.player.x, state.player.y, tile.x, tile.y);
  if (path && path.length > 1) state.autoPath = path.slice(1);
}

const input = attachInput(canvas, { onKey, onClick });

function cameraFor(state) {
  const camX = Math.max(0, Math.min(state.maze.w * TILE_PX - VIEW.w, (state.player.x + 0.5) * TILE_PX - VIEW.w / 2));
  const camY = Math.max(0, Math.min(state.maze.h * TILE_PX - VIEW.h, (state.player.y + 0.5) * TILE_PX - VIEW.h / 2));
  return { x: camX, y: camY };
}
function screenToTile(state, x, y) {
  if (x < VIEW.x || x > VIEW.x + VIEW.w || y < VIEW.y || y > VIEW.y + VIEW.h) return null;
  const cam = cameraFor(state);
  return {
    x: Math.floor((x - VIEW.x + cam.x) / TILE_PX),
    y: Math.floor((y - VIEW.y + cam.y) / TILE_PX),
  };
}

function drawItem(ctx2, kind, px, py, size, time) {
  ctx2.save();
  ctx2.translate(px, py);
  if (kind === 'key') {
    ctx2.strokeStyle = '#ffcf3f'; ctx2.lineWidth = 4;
    ctx2.shadowColor = '#ffcf3f'; ctx2.shadowBlur = 10;
    ctx2.beginPath(); ctx2.arc(-5, 0, 8, 0, Math.PI * 2); ctx2.stroke();
    ctx2.beginPath(); ctx2.moveTo(2, 0); ctx2.lineTo(16, 0); ctx2.moveTo(11, 0); ctx2.lineTo(11, 7); ctx2.moveTo(16, 0); ctx2.lineTo(16, 8); ctx2.stroke();
  } else if (kind === 'flask') {
    ctx2.fillStyle = '#ffb340'; ctx2.shadowColor = PALETTE.amber; ctx2.shadowBlur = 12;
    ctx2.beginPath();
    ctx2.moveTo(-4, -15); ctx2.lineTo(4, -15); ctx2.lineTo(4, -6);
    ctx2.quadraticCurveTo(13, 2, 10, 12); ctx2.quadraticCurveTo(0, 17, -10, 12);
    ctx2.quadraticCurveTo(-13, 2, -4, -6); ctx2.closePath(); ctx2.fill();
    ctx2.fillStyle = '#7a4a08'; ctx2.fillRect(-5, -19, 10, 5);
  } else if (kind === 'relic') {
    ctx2.rotate(Math.sin(time * 2.4) * 0.18);
    ctx2.fillStyle = '#c9a6ff'; ctx2.shadowColor = '#a678ff'; ctx2.shadowBlur = 14;
    ctx2.beginPath();
    ctx2.moveTo(0, -16); ctx2.lineTo(11, 0); ctx2.lineTo(0, 16); ctx2.lineTo(-11, 0);
    ctx2.closePath(); ctx2.fill();
    ctx2.fillStyle = '#fff';
    ctx2.beginPath(); ctx2.arc(0, 0, 3.4, 0, Math.PI * 2); ctx2.fill();
  } else if (kind === 'chart') {
    ctx2.fillStyle = PALETTE.parchment; ctx2.shadowColor = PALETTE.parchment; ctx2.shadowBlur = 9;
    ctx2.fillRect(-14, -10, 28, 20);
    ctx2.strokeStyle = '#8a6a30'; ctx2.lineWidth = 2; ctx2.strokeRect(-14, -10, 28, 20);
    ctx2.strokeStyle = '#b3540e';
    ctx2.beginPath(); ctx2.moveTo(-9, 5); ctx2.lineTo(-2, -4); ctx2.lineTo(4, 3); ctx2.lineTo(9, -5); ctx2.stroke();
  }
  ctx2.restore();
}

function drawKeeper(px, py, facing, time) {
  ctx.save();
  ctx.translate(px, py);
  const bob = Math.sin(time * 5) * 1.6;
  // Cloak: bright teal with a cream outline so the keeper pops at 300px.
  ctx.fillStyle = '#1d7a8c';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(0, -17 + bob);
  ctx.quadraticCurveTo(15, -6 + bob, 13, 16);
  ctx.quadraticCurveTo(0, 20, -13, 16);
  ctx.quadraticCurveTo(-15, -6 + bob, 0, -17 + bob);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(-13, 8, 26, 4);
  // Hood + face.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(0, -9 + bob, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0d2b34';
  ctx.beginPath(); ctx.arc(facing.x * 2.4, -9 + bob + facing.y * 1.6, 2, 0, Math.PI * 2); ctx.fill();
  // Lantern on a pole toward facing.
  const lx = facing.x * 19, ly = facing.y * 12 + 2 + bob;
  ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(facing.x * 6, -4 + bob); ctx.lineTo(lx, ly - 9); ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.shadowColor = PALETTE.amber; ctx.shadowBlur = 24;
  ctx.fillRect(lx - 6, ly - 9, 12, 15);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#5a4320'; ctx.lineWidth = 2;
  ctx.strokeRect(lx - 6, ly - 9, 12, 15);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(lx, ly - 1, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawWarden(px, py, size, time) {
  ctx.save();
  ctx.translate(px, py);
  ctx.shadowColor = PALETTE.magenta; ctx.shadowBlur = 20;
  ctx.fillStyle = '#3d0a26';
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.quadraticCurveTo(16, -8, 14, 17);
  ctx.quadraticCurveTo(7, 11, 3, 18);
  ctx.quadraticCurveTo(0, 11, -4, 18);
  ctx.quadraticCurveTo(-8, 11, -14, 17);
  ctx.quadraticCurveTo(-16, -8, 0, -19);
  ctx.fill();
  ctx.strokeStyle = PALETTE.magenta; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.shadowBlur = 0;
  const glow = 0.7 + 0.3 * Math.sin(time * 6);
  ctx.fillStyle = PALETTE.magenta;
  ctx.globalAlpha = glow;
  ctx.beginPath(); ctx.arc(-5, -8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -8, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPlay(state) {
  ctx.fillStyle = '#03141b';
  ctx.fillRect(0, 0, W, H);
  drawTopGauges(ctx, state, W);
  const cam = cameraFor(state);
  const radius = lightRadiusTiles(state.oil, state.darkness) + (state.elapsed < state.flareUntil ? 2.2 : 0);
  ctx.save();
  ctx.beginPath(); ctx.rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h); ctx.clip();
  ctx.fillStyle = '#020d12';
  ctx.fillRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
  ctx.translate(VIEW.x - cam.x, VIEW.y - cam.y);
  const x0 = Math.max(0, Math.floor(cam.x / TILE_PX) - 1);
  const y0 = Math.max(0, Math.floor(cam.y / TILE_PX) - 1);
  const x1 = Math.min(state.maze.w - 1, x0 + Math.ceil(VIEW.w / TILE_PX) + 2);
  const y1 = Math.min(state.maze.h - 1, y0 + Math.ceil(VIEW.h / TILE_PX) + 2);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const seen = state.fog.seen.has(keyOf(x, y));
    const dist = Math.hypot(x - state.player.x, y - state.player.y);
    const lit = litAmount(dist, radius);
    if (!seen && lit <= 0.02) continue;
    const t = state.maze.tiles[y][x];
    if (t === TILE.WALL) drawWallTile(ctx, state.maze, x, y, TILE_PX, state.seed, app.time);
    else if (t === TILE.GATE) drawGateTile(ctx, x, y, TILE_PX, false, app.time);
    else if (t === TILE.FLOODED) drawGateTile(ctx, x, y, TILE_PX, true, app.time);
    else drawFloorTile(ctx, x, y, TILE_PX, state.seed, lit);
    if (!seen || lit < 0.25) {
      ctx.fillStyle = `rgba(2,12,17,${seen ? 0.18 : 0.62})`;
      ctx.fillRect(x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX);
    }
  }
  // Traps (visible once charted, subtle until sprung).
  for (const trap of state.traps) {
    if (!state.fog.seen.has(keyOf(trap.x, trap.y))) continue;
    ctx.save();
    ctx.globalAlpha = trap.sprung ? 0.35 : 0.85;
    ctx.strokeStyle = trap.kind === 'bell' ? '#ffd76a' : trap.kind === 'current' ? '#3fc6ff' : '#ff8a5c';
    ctx.lineWidth = 2.2;
    const px = (trap.x + 0.5) * TILE_PX, py = (trap.y + 0.5) * TILE_PX;
    ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle;
    ctx.font = '900 13px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(trap.kind === 'current' ? '>' : trap.kind === 'bell' ? 'B' : '!', px, py + 1);
    ctx.restore();
  }
  const toPx = (x, y) => ({ x: (x + 0.5) * TILE_PX, y: (y + 0.5) * TILE_PX });
  drawRipples(ctx, state, toPx, TILE_PX);
  // Chalk marks in the world.
  for (const m of state.chalkMarks) {
    const p = toPx(m.x, m.y);
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.font = '900 17px Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#fff'; ctx.shadowBlur = 6;
    ctx.fillText(`x${m.n}`, p.x, p.y - 13);
    ctx.restore();
  }
  if (state.fog.seen.has(keyOf(state.exit.x, state.exit.y)) || state.hasChart) {
    drawExitSluice(ctx, state.exit.x, state.exit.y, TILE_PX, app.time);
  }
  const drawItems = (list, kind) => {
    for (const item of list) {
      if (!state.fog.seen.has(keyOf(item.x, item.y))) continue;
      const p = toPx(item.x, item.y);
      drawItem(ctx, kind, p.x, p.y, TILE_PX, app.time);
    }
  };
  drawItems(state.items.keys, 'key');
  drawItems(state.items.flasks, 'flask');
  drawItems(state.items.relics, 'relic');
  if (state.items.chart) drawItems([state.items.chart], 'chart');
  for (const warden of state.wardens) {
    drawWardenTrail(ctx, warden, toPx, TILE_PX);
    if (state.fog.seen.has(keyOf(warden.x, warden.y)) ||
        Math.hypot(warden.x - state.player.x, warden.y - state.player.y) <= radius + 1) {
      const p = toPx(warden.x, warden.y);
      drawWarden(p.x, p.y, TILE_PX, app.time);
    }
  }
  // A live flare burns ahead of the keeper, lighting the corridor it revealed.
  if (state.elapsed < state.flareUntil) {
    const fx = state.player.x + state.facing.x * 4;
    const fy = state.player.y + state.facing.y * 4;
    const fp = toPx(fx, fy);
    const pp0 = toPx(state.player.x, state.player.y);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,179,64,0.55)';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(pp0.x, pp0.y); ctx.lineTo(fp.x, fp.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd76a';
    ctx.shadowColor = PALETTE.amber; ctx.shadowBlur = 34;
    ctx.beginPath(); ctx.arc(fp.x, fp.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(fp.x, fp.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const pp = toPx(state.player.x, state.player.y);
  drawKeeper(pp.x, pp.y, state.facing, app.time);
  drawSparks(ctx, state, toPx);
  ctx.restore();
  // Lantern light over the viewport.
  ctx.save();
  ctx.beginPath(); ctx.rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h); ctx.clip();
  applyLanternLight(ctx, VIEW,
    { x: VIEW.x + pp.x - cam.x, y: VIEW.y + pp.y - cam.y },
    radius * TILE_PX, state.elapsed < state.flareUntil);
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  ctx.strokeRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
  drawRouteBanner(ctx, state, VIEW.x + VIEW.w / 2, VIEW.y + 12);
  drawImpactText(ctx, state, VIEW.x + VIEW.w / 2, VIEW.y + VIEW.h - 44);
  // Right column: vault plate, chart, exit strip.
  drawVaultTitlePlate(ctx, state, 906, 88, 364);
  drawMinimapChart(ctx, state, { x: 906, y: 156, w: 364, h: 330 });
  drawExitStrip(ctx, state, 906, 496, 364);
  ctx.save();
  ctx.fillStyle = 'rgba(8,28,36,0.94)';
  ctx.fillRect(906, 546, 364, 82);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
  ctx.strokeRect(907, 547, 362, 80);
  ctx.fillStyle = '#cfe9e4';
  ctx.font = '800 16px Arial, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('WASD move - click seen tile: auto-walk', 922, 570);
  ctx.fillText('M big chart - ESC pause - B vault board', 922, 596);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText(`CHART ${Math.round(state.fog.seen.size / (state.maze.w * state.maze.h) * 100)}% - LIGHT ${radius.toFixed(1)} TILES`, 922, 620 - 6);
  ctx.restore();
  drawToolBar(ctx, state, 10, 640, 884);
  drawToolBarHint(ctx);
  drawFooterStrip(ctx, W, H - 28);
  if (state.bigMap) {
    ctx.save();
    ctx.fillStyle = 'rgba(2,12,17,0.72)';
    ctx.fillRect(0, 80, W, H - 108);
    drawMinimapChart(ctx, state, { x: 190, y: 110, w: 900, h: 560 }, true);
    ctx.restore();
  }
  if (state.paused) {
    ctx.save();
    ctx.fillStyle = 'rgba(2,12,17,0.78)';
    ctx.fillRect(0, 80, W, H - 108);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '900 54px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PAUSED - THE WATER WAITS', W / 2, 360);
    ctx.font = '800 22px Arial, sans-serif';
    ctx.fillText('ESC resume - B vault board', W / 2, 420);
    ctx.restore();
  }
}
function drawToolBarHint(ctx2) {
  ctx2.save();
  ctx2.fillStyle = 'rgba(8,28,36,0.94)';
  ctx2.fillRect(906, 640, 364, 64);
  ctx2.strokeStyle = PALETTE.brass; ctx2.lineWidth = 2;
  ctx2.strokeRect(907, 641, 362, 62);
  ctx2.fillStyle = PALETTE.cream;
  ctx2.font = '900 19px Arial, sans-serif';
  ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
  ctx2.fillText('DEAD END = -6% OIL +4.2 S', 1088, 662);
  ctx2.fillStyle = PALETTE.amber;
  ctx2.font = '800 15px Arial, sans-serif';
  ctx2.fillText('flasks refill - keys cut shortcuts', 1088, 688);
  ctx2.restore();
}

function draw() {
  if (app.screen === 'title') drawTitleScreen(ctx, W, H, app.time);
  else if (app.screen === 'board') drawVaultBoard(ctx, W, H, app.records, app.selected);
  else if (app.screen === 'summary') drawRunSummary(ctx, app.records, W, H);
  else if (app.screen === 'results' && app.state) drawResultsScreen(ctx, app.state, W, H, app.time);
  else if (app.state) drawPlay(app.state);
  else drawTitleScreen(ctx, W, H, app.time);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  app.time += dt;
  if (app.screen === 'play' && app.state && !app.shot) {
    tickRun(app.state, dt);
    // Held-key repeat movement.
    app.moveRepeat -= dt;
    const dir = input.heldDirection();
    if (dir && app.moveRepeat <= 0) {
      app.moveRepeat = 0.17;
      app.state.autoPath = [];
      tryMove(app.state, dir.x, dir.y);
    }
    afterAction();
  }
  draw();
  requestAnimationFrame(frame);
}

if (app.shot) {
  stageShot(app.shot, seed, app);
  draw();
  window.__shotReady = true;
}
// Test hook: scripted playtests drive the same handlers a player uses.
window.__game = {
  app, startVault, onKey,
  state: () => app.state,
  move: (dx, dy) => { const ok = tryMove(app.state, dx, dy); afterAction(); return ok; },
  tool: (id) => applyTool(app.state, id),
  tick: (dt) => { tickRun(app.state, dt); afterAction(); },
};
requestAnimationFrame(frame);
