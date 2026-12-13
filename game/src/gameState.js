// Core run state and simulation step: movement, oil, traps, wardens,
// pickups, flood, win/lose. Rendering reads this; it never writes back.
import { generateVaultMaze, isWalkable, keyOf, TILE } from './mazeGenerator.js';
import { vaultByIndex } from './vaultCatalog.js';
import { createFog, revealAround, markTrail } from './fogOfWarMap.js';
import { lightRadiusTiles, burnOil, OIL_PER_STEP, OIL_PER_SECOND } from './lanternOilModel.js';
import { startingTools, useTool } from './routeTools.js';
import { pickupAt } from './keyAndGateLogic.js';
import { chargeDeadEnd, chargeTrap } from './wrongTurnCost.js';
import { isDeadEndTile, deadEndAhead } from './deadEndWarning.js';
import { stepWardenTowardLight } from './wardenPathfinding.js';
import { floodSecondsLeft } from './risingWaterTimer.js';
import { gradeForRun } from './runTimer.js';
import { darknessAt, currentsAt } from './difficultyLadder.js';
import { TRAPS } from './trapCatalog.js';

export function createRun(vaultIndex, seed) {
  const vault = vaultByIndex(vaultIndex);
  const built = generateVaultMaze(vault, seed + vaultIndex * 7919);
  const trapKinds = ['silt', 'grate', 'current', 'collapse', 'bell', 'deep', 'silt', 'grate'];
  const state = {
    screen: 'play', vaultIndex, vault, seed,
    maze: built.maze, start: built.start, exit: built.exit,
    items: built.items, solutionLength: built.solutionLength,
    player: { ...built.start }, facing: { x: 1, y: 0 },
    wardens: built.wardenSpawns.map((p) => ({ ...p, trail: [], pathLength: 99, cooldown: 0 })),
    traps: built.items.traps.map((p, i) => ({ ...p, kind: trapKinds[i % trapKinds.length], dir: { x: 1, y: 0 }, sprung: false })),
    fog: createFog(), oil: 100, elapsed: 0, floodTotal: vault.flood,
    steps: 0, wrongTurns: 0, relics: 0, keysHeld: 0, keysFound: 0,
    tools: startingTools(), toolsUsed: 0, gatesOpened: 0,
    chalkMarks: [], hasChart: false, exitSeen: false,
    banner: '', impact: '', impactUntil: 0, flareUntil: 0,
    nearMisses: 0, wardenHits: 0, finished: null, paused: false,
    bigMap: false, autoPath: [], ripples: [], sparks: [], visitedDeadEnds: new Set(),
    darkness: darknessAt(vaultIndex), currents: currentsAt(vaultIndex),
    wardenClock: 0, moveClock: 0,
  };
  revealAround(state.fog, state.maze, state.player.x, state.player.y, lightRadiusTiles(state.oil, state.darkness));
  markTrail(state.fog, state.player.x, state.player.y);
  state.banner = routeDecisionBanner(state);
  return state;
}

export function routeDecisionBanner(state) {
  const gates = countTiles(state, TILE.GATE);
  const flooded = countTiles(state, TILE.FLOODED);
  const relicsLeft = state.vault.relics - state.relics;
  if (state.wardens.length && Math.min(...state.wardens.map((w) => w.pathLength)) <= 6) {
    return `WARDEN ${Math.min(...state.wardens.map((w) => w.pathLength))} TILES BEHIND YOUR LIGHT`;
  }
  return `SHORTCUT: ${gates} RUNE GATES + ${flooded} FLOODED - LONG WAY: ${relicsLeft} RELICS`;
}
function countTiles(state, type) {
  let n = 0;
  for (const row of state.maze.tiles) for (const t of row) if (t === type) n++;
  return n;
}

function setImpact(state, text) {
  state.impact = text;
  state.impactUntil = state.elapsed + 3.2;
}

export function tryMove(state, dx, dy) {
  if (state.finished || state.paused) return false;
  state.facing = { x: dx, y: dy };
  const nx = state.player.x + dx, ny = state.player.y + dy;
  if (!isWalkable(state.maze, nx, ny)) {
    const t = state.maze.tiles[ny]?.[nx];
    if (t === TILE.GATE) setImpact(state, state.tools.runeKey > 0 ? 'RUNE GATE - PRESS 3 TO OPEN' : 'RUNE GATE - NEEDS A KEY');
    else if (t === TILE.FLOODED) setImpact(state, 'FLOODED SHORTCUT - PRESS 4 TO PUMP');
    return false;
  }
  stepOnto(state, nx, ny);
  return true;
}

function stepOnto(state, nx, ny) {
  const prev = { ...state.player };
  state.player = { x: nx, y: ny };
  state.steps++;
  burnOil(state, OIL_PER_STEP * (state.darkness ? 1.35 : 1));
  state.ripples.push({ x: prev.x, y: prev.y, age: 0 });
  if (state.ripples.length > 14) state.ripples.shift();
  revealAround(state.fog, state.maze, nx, ny, lightRadiusTiles(state.oil, state.darkness));
  markTrail(state.fog, nx, ny);
  if (state.fog.seen.has(keyOf(state.exit.x, state.exit.y))) state.exitSeen = true;

  const picked = pickupAt(state, nx, ny);
  if (picked) setImpact(state, picked);

  const trap = state.traps.find((t) => t.x === nx && t.y === ny && !t.sprung);
  if (trap) springTrap(state, trap, prev);

  const dk = keyOf(nx, ny);
  if (isDeadEndTile(state, nx, ny) && !state.visitedDeadEnds.has(dk)) {
    state.visitedDeadEnds.add(dk);
    state.fog.deadEndsFound.add(dk);
    if (!picked) setImpact(state, chargeDeadEnd(state));
    else { state.wrongTurns++; }
  } else {
    const warn = deadEndAhead(state);
    if (warn && !picked) setImpact(state, `DEAD END AHEAD - ${warn.tiles} TILES`);
  }
  checkWardenContact(state);
  if (nx === state.exit.x && ny === state.exit.y) finishRun(state, true);
  state.banner = routeDecisionBanner(state);
}

function springTrap(state, trap, prev) {
  trap.sprung = true;
  const name = TRAPS.find((t) => t.id === trap.kind)?.name || 'TRAP';
  if (trap.kind === 'grate') setImpact(state, chargeTrap(state, name, 5, 1.5));
  else if (trap.kind === 'silt') setImpact(state, chargeTrap(state, name, 3, 2.5));
  else if (trap.kind === 'deep') setImpact(state, chargeTrap(state, name, 4, 0.5));
  else if (trap.kind === 'bell') {
    setImpact(state, `${name} - WARDENS HEARD YOU`);
    for (const w of state.wardens) stepWardenTowardLight(state, w);
  } else if (trap.kind === 'collapse') {
    setImpact(state, `${name} - FLOOR GAVE WAY BEHIND YOU`);
    if (!(prev.x === state.start.x && prev.y === state.start.y)) state.maze.tiles[prev.y][prev.x] = TILE.WALL;
  } else if (trap.kind === 'current' && state.currents) {
    setImpact(state, `${name} - PUSHED EAST`);
    if (isWalkable(state.maze, state.player.x + 1, state.player.y)) {
      state.player = { x: state.player.x + 1, y: state.player.y };
      revealAround(state.fog, state.maze, state.player.x, state.player.y, lightRadiusTiles(state.oil, state.darkness));
      markTrail(state.fog, state.player.x, state.player.y);
    }
  }
}

function checkWardenContact(state) {
  for (const w of state.wardens) {
    const d = Math.abs(w.x - state.player.x) + Math.abs(w.y - state.player.y);
    if (d === 1) state.nearMisses++;
    if (d === 0 && w.cooldown <= 0) {
      w.cooldown = 6;
      state.wardenHits++;
      setImpact(state, chargeTrap(state, 'WARDEN GRAB', 12, 3));
      // The warden recoils into the dark after a grab.
      w.x = state.start.x; w.y = state.start.y;
    }
  }
}

export function applyTool(state, id) {
  const msg = useTool(state, id);
  if (msg) setImpact(state, msg);
  state.banner = routeDecisionBanner(state);
  return msg;
}

export function tickRun(state, dt) {
  if (state.finished || state.paused || state.screen !== 'play') return;
  state.elapsed += dt;
  burnOil(state, OIL_PER_SECOND * dt * (state.darkness ? 1.4 : 1));
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < 1.6);
  if (Math.random() < dt * 6) {
    state.sparks.push({ x: state.player.x, y: state.player.y, age: 0, vx: (Math.random() - 0.5) * 0.8, vy: -Math.random() * 0.9 });
  }
  for (const s of state.sparks) { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; }
  state.sparks = state.sparks.filter((s) => s.age < 1.1);
  for (const w of state.wardens) w.cooldown = Math.max(0, w.cooldown - dt);
  state.wardenClock += dt;
  if (state.wardenClock > 0.85) {
    state.wardenClock = 0;
    for (const w of state.wardens) stepWardenTowardLight(state, w);
    checkWardenContact(state);
    state.banner = routeDecisionBanner(state);
  }
  if (state.autoPath.length) {
    state.moveClock += dt;
    if (state.moveClock > 0.16) {
      state.moveClock = 0;
      const next = state.autoPath.shift();
      const dx = next.x - state.player.x, dy = next.y - state.player.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) tryMove(state, dx, dy);
      else state.autoPath = [];
    }
  }
  if (state.oil <= 0) finishRun(state, false, 'LANTERN DROWNED - OIL GONE');
  else if (floodSecondsLeft(state) <= 0) finishRun(state, false, 'THE VAULT FLOODED');
}

export function finishRun(state, won, reason = '') {
  if (state.finished) return state.finished;
  const grade = won ? gradeForRun(state.elapsed, state.vault.par, state.relics, state.vault.relics, state.wrongTurns) : '-';
  state.finished = {
    won, reason, grade, elapsed: state.elapsed, oilLeft: Math.round(state.oil),
    relics: state.relics, relicsTotal: state.vault.relics,
    wrongTurns: state.wrongTurns, nearMisses: state.nearMisses,
    toolsUsed: state.toolsUsed, steps: state.steps, gatesOpened: state.gatesOpened,
    par: state.vault.par, vaultIndex: state.vaultIndex,
  };
  state.screen = 'results';
  return state.finished;
}
