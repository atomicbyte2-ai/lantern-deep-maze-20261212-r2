// Staged screenshot states: each drives the REAL simulation with scripted
// moves and tool uses, then freezes a representative mid-run moment.
import { createRun, tryMove, applyTool } from './gameState.js';
import { pathBetween } from './mazeGenerator.js';
import { revealAround } from './fogOfWarMap.js';
import { lightRadiusTiles } from './lanternOilModel.js';

function walkPath(state, target, maxSteps) {
  const path = pathBetween(state.maze, state.player.x, state.player.y, target.x, target.y);
  if (!path) return 0;
  let done = 0;
  for (let i = 1; i < path.length && done < maxSteps && !state.finished; i++) {
    if (tryMove(state, path[i].x - state.player.x, path[i].y - state.player.y)) done++;
    else break;
  }
  return done;
}
function walkTowardExit(state, fraction) {
  const path = pathBetween(state.maze, state.player.x, state.player.y, state.exit.x, state.exit.y);
  if (!path) return;
  const steps = Math.max(4, Math.floor((path.length - 1) * fraction));
  walkPath(state, state.exit, steps);
}
function collectNearest(state, list) {
  let best = null, bestLen = Infinity;
  for (const item of list) {
    const p = pathBetween(state.maze, state.player.x, state.player.y, item.x, item.y);
    if (p && p.length < bestLen) { bestLen = p.length; best = item; }
  }
  if (best) walkPath(state, best, 80);
}

export function stageShot(name, seed, app) {
  if (name === 'cover') {
    // Vault 5 mid-dive: chart half-filled, warden closing, exit bearing known.
    const state = createRun(4, seed);
    state.oil = 55; // smaller light while staging: chart ends up half-filled
    collectNearest(state, state.items.relics); // a real dead-end wrong turn
    collectNearest(state, state.items.keys);
    if (state.items.chart) walkPath(state, state.items.chart, 90);
    walkTowardExit(state, 0.42);
    applyTool(state, 'chalk');
    // Bring the nearest warden into the lantern's edge, hunting.
    if (state.wardens.length) {
      const w = state.wardens[0];
      const near = pathBetween(state.maze, state.player.x, state.player.y, state.exit.x, state.exit.y);
      const spot = near[Math.min(near.length - 1, 3)] || state.exit;
      w.x = spot.x; w.y = spot.y; w.pathLength = 3;
      w.trail = near.slice(4, 7).map((p) => ({ x: p.x, y: p.y }));
      revealAround(state.fog, state.maze, w.x, w.y, 2);
    }
    state.oil = 42; state.elapsed = 67.3; state.floodTotal = state.elapsed + 84;
    state.impact = 'DEAD END -6% OIL +4.2 S';
    state.impactUntil = state.elapsed + 99;
    revealAround(state.fog, state.maze, state.player.x, state.player.y, lightRadiusTiles(state.oil, false) + 1.5);
    app.state = state; app.screen = 'play';
  } else if (name === 'decision') {
    // Route decision: flare lit down a corridor, big chart open, chalk set.
    const state = createRun(6, seed);
    collectNearest(state, state.items.keys);
    if (state.items.chart) walkPath(state, state.items.chart, 90);
    walkTowardExit(state, 0.4);
    applyTool(state, 'chalk');
    state.facing = { x: 0, y: 1 }; // flare down the corridor, into frame
    applyTool(state, 'flare');
    // No big-map overlay here: the decision banner, flare-lit corridor and
    // the corner chart must all be visible in the same frame.
    state.oil = 58; state.elapsed = 94.6; state.floodTotal = state.elapsed + 71;
    state.flareUntil = state.elapsed + 6; // flare still burning in frame
    state.banner = 'SHORTCUT FLOODS IN 71 S - LONG WAY 2 RELICS +38 S';
    state.impact = 'FLARE LIT - 9 TILES REVEALED';
    state.impactUntil = state.elapsed + 99;
    app.state = state; app.screen = 'play';
  } else if (name === 'board') {
    app.records = {
      0: { elapsed: 61.4, grade: 'A', relics: 2, wrongTurns: 1 },
      1: { elapsed: 78.9, grade: 'A', relics: 2, wrongTurns: 2 },
      2: { elapsed: 99.2, grade: 'B', relics: 2, wrongTurns: 3 },
      3: { elapsed: 104.7, grade: 'A', relics: 3, wrongTurns: 1 },
    };
    app.selected = 4;
    app.screen = 'board';
  } else if (name === 'results') {
    const state = createRun(4, seed);
    collectNearest(state, state.items.relics);
    collectNearest(state, state.items.relics);
    state.elapsed = 134.6; state.oil = 37;
    state.wrongTurns = 3; state.nearMisses = 2; state.toolsUsed = 4;
    state.relics = Math.min(2, state.vault.relics);
    // Step onto the exit through the real finish path.
    const path = pathBetween(state.maze, state.player.x, state.player.y, state.exit.x, state.exit.y);
    if (path && path.length > 1) {
      const before = path[path.length - 2];
      state.player = { ...before };
      tryMove(state, state.exit.x - before.x, state.exit.y - before.y);
    }
    if (state.finished) {
      state.finished.elapsed = 134.6; state.finished.grade = 'A';
      state.finished.relics = 2; state.finished.wrongTurns = 3;
      state.finished.nearMisses = 2; state.finished.toolsUsed = 4;
      state.finished.oilLeft = 37;
    }
    app.state = state; app.screen = 'results';
  }
  return app;
}
