// Full-run playtest in headless Chromium: title -> board -> vault run with
// scripted moves, every tool, dead end, key+gate, warden, exit, results.
// Also checks every vault is solvable for several seeds (pure modules).
import { launchBrowser } from './cdp.mjs';
import { generateVaultMaze, pathBetween } from '../game/src/mazeGenerator.js';
import { VAULTS } from '../game/src/vaultCatalog.js';

let solvable = 0, total = 0;
for (const seed of [1, 7, 42, 20261212, 999]) {
  VAULTS.forEach((vault, i) => {
    total++;
    const built = generateVaultMaze(vault, seed + i * 7919);
    const toExit = pathBetween(built.maze, built.start.x, built.start.y, built.exit.x, built.exit.y);
    const keysOk = built.items.keys.every((k) => pathBetween(built.maze, built.start.x, built.start.y, k.x, k.y));
    const relicsOk = built.items.relics.every((k) => pathBetween(built.maze, built.start.x, built.start.y, k.x, k.y));
    if (toExit && keysOk && relicsOk) solvable++;
    else console.log('UNSOLVABLE', seed, i, !!toExit, keysOk, relicsOk);
  });
}
console.log(`solvability: ${solvable}/${total} vault-seeds exit+keys+relics reachable`);

const browser = await launchBrowser(9334);
await browser.goto('http://127.0.0.1:8123/index.html?seed=20261212');
const report = await browser.evaluate(`(async () => {
  const log = [];
  const g = window.__game;
  log.push('screen at load: ' + g.app.screen);
  g.onKey('KeyB'); log.push('board: ' + g.app.screen);
  g.onKey('Enter'); log.push('play vault ' + (g.state().vaultIndex + 1));
  const s = g.state();
  log.push('maze ' + s.maze.w + 'x' + s.maze.h + ' solution ' + s.solutionLength);
  // Walk the solution path step by step through the real move handler.
  // (Path recomputed in-page from the exposed maze via BFS.)
  function bfs(sx, sy, tx, ty) {
    const seen = new Map([[sx + ',' + sy, null]]);
    const q = [{ x: sx, y: sy }];
    while (q.length) {
      const c = q.shift();
      if (c.x === tx && c.y === ty) {
        const path = [c]; let k = c.x + ',' + c.y;
        while (seen.get(k)) { const p = seen.get(k); path.push(p); k = p.x + ',' + p.y; }
        return path.reverse();
      }
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = c.x + d[0], ny = c.y + d[1], k = nx + ',' + ny;
        if (s.maze.tiles[ny] && s.maze.tiles[ny][nx] === 0 && !seen.has(k)) {
          seen.set(k, c); q.push({ x: nx, y: ny });
        }
      }
    }
    return null;
  }
  function walkTo(tx, ty, max) {
    let n = 0;
    while (n < max && !s.finished) {
      const p = bfs(s.player.x, s.player.y, tx, ty);
      if (!p || p.length < 2) break;
      if (!g.move(p[1].x - s.player.x, p[1].y - s.player.y)) break;
      n++;
    }
    return n;
  }
  // Detour to a dead-end relic (wrong turn), then key, then tools.
  if (s.items.relics.length) log.push('relic detour steps: ' + walkTo(s.items.relics[0].x, s.items.relics[0].y, 200));
  log.push('after detour wrongTurns=' + s.wrongTurns + ' relics=' + s.relics + ' oil=' + Math.round(s.oil));
  if (s.items.keys.length) walkTo(s.items.keys[0].x, s.items.keys[0].y, 200);
  log.push('keys held: ' + s.tools.runeKey);
  log.push('flare: ' + g.tool('flare'));
  log.push('chalk: ' + g.tool('chalk') + ' marks=' + s.chalkMarks.length);
  log.push('runeKey tool (may need adjacency): ' + g.tool('runeKey'));
  log.push('pump tool (may need adjacency): ' + g.tool('pump'));
  // Find a gate, stand beside it, open it with the key if we have one.
  outer: for (let y = 0; y < s.maze.h; y++) for (let x = 0; x < s.maze.w; x++) {
    if (s.maze.tiles[y][x] === 2) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const ax = x + d[0], ay = y + d[1];
        if (s.maze.tiles[ay] && s.maze.tiles[ay][ax] === 0) {
          walkTo(ax, ay, 300);
          s.facing = { x: -d[0], y: -d[1] };
          log.push('gate attempt: ' + g.tool('runeKey') + ' gatesOpened=' + s.gatesOpened);
          break outer;
        }
      }
    }
  }
  // Tick time: wardens move, oil drains.
  for (let i = 0; i < 20; i++) g.tick(0.5);
  log.push('after 10s tick elapsed=' + s.elapsed.toFixed(1) + ' oil=' + Math.round(s.oil));
  // Pause + big map toggles.
  g.onKey('KeyM'); log.push('bigMap=' + s.bigMap); g.onKey('KeyM');
  g.onKey('Escape'); log.push('paused=' + s.paused); g.onKey('Escape');
  // Escape to the exit.
  log.push('exit walk steps: ' + walkTo(s.exit.x, s.exit.y, 400));
  log.push('finished=' + JSON.stringify(s.finished));
  log.push('screen: ' + g.app.screen);
  g.onKey('Enter'); log.push('next vault: ' + (g.state().vaultIndex + 1) + ' screen=' + g.app.screen);
  g.onKey('KeyB'); log.push('board again: ' + g.app.screen);
  return log.join('\\n');
})()`);
console.log(report);
console.log('console errors:', JSON.stringify(browser.consoleErrors));
browser.close();
