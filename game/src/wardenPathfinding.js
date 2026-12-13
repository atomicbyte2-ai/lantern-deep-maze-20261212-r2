// Drowned wardens hunt the lantern light with A* over the corridor graph.
// They move slower than the player but cut corners through braided loops.
import { keyOf, openNeighbours } from './mazeGenerator.js';

export function aStarPath(maze, sx, sy, tx, ty) {
  const open = [{ x: sx, y: sy, g: 0, f: Math.abs(tx - sx) + Math.abs(ty - sy) }];
  const cameFrom = new Map();
  const gScore = new Map([[keyOf(sx, sy), 0]]);
  const closed = new Set();
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const cur = open.splice(bi, 1)[0];
    const ck = keyOf(cur.x, cur.y);
    if (cur.x === tx && cur.y === ty) {
      const path = [cur];
      let k = ck;
      while (cameFrom.has(k)) { const p = cameFrom.get(k); path.push(p); k = keyOf(p.x, p.y); }
      return path.reverse();
    }
    if (closed.has(ck)) continue;
    closed.add(ck);
    for (const n of openNeighbours(maze, cur.x, cur.y)) {
      const nk = keyOf(n.x, n.y);
      const g = cur.g + 1;
      if (g < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, g);
        cameFrom.set(nk, cur);
        open.push({ x: n.x, y: n.y, g, f: g + Math.abs(tx - n.x) + Math.abs(ty - n.y) });
      }
    }
  }
  return null;
}
export function stepWardenTowardLight(state, warden) {
  const path = aStarPath(state.maze, warden.x, warden.y, state.player.x, state.player.y);
  if (path && path.length > 1) {
    warden.trail.push({ x: warden.x, y: warden.y });
    if (warden.trail.length > 7) warden.trail.shift();
    warden.x = path[1].x; warden.y = path[1].y;
    warden.pathLength = path.length - 1;
  }
  return warden;
}
