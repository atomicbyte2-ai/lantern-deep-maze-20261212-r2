// Maze carving: recursive backtracker, then braiding (loops), then placing
// the exit far from the start and items in dead ends / side passages.
// Tile codes: 0 floor, 1 wall, 2 rune gate (shortcut), 3 flooded shortcut.
import { makeRng, rngShuffle } from './rng.js';

export const TILE = { FLOOR: 0, WALL: 1, GATE: 2, FLOODED: 3 };
export const DIRS = [
  { x: 1, y: 0, name: 'E' }, { x: -1, y: 0, name: 'W' },
  { x: 0, y: 1, name: 'S' }, { x: 0, y: -1, name: 'N' },
];
export const keyOf = (x, y) => `${x},${y}`;
export function inBounds(maze, x, y) { return x >= 0 && y >= 0 && x < maze.w && y < maze.h; }
export function tileAt(maze, x, y) { return inBounds(maze, x, y) ? maze.tiles[y][x] : TILE.WALL; }
export function isWalkable(maze, x, y) { return tileAt(maze, x, y) === TILE.FLOOR; }
export function openNeighbours(maze, x, y) {
  return DIRS.map((d) => ({ x: x + d.x, y: y + d.y, dir: d })).filter((n) => isWalkable(maze, n.x, n.y));
}
export function corridorDegree(maze, x, y) { return openNeighbours(maze, x, y).length; }

// Breadth-first distances over walkable floor; also returns parent map for paths.
export function floodDistances(maze, sx, sy) {
  const dist = new Map([[keyOf(sx, sy), 0]]);
  const parent = new Map();
  const queue = [{ x: sx, y: sy }];
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    for (const n of openNeighbours(maze, cur.x, cur.y)) {
      const k = keyOf(n.x, n.y);
      if (!dist.has(k)) {
        dist.set(k, dist.get(keyOf(cur.x, cur.y)) + 1);
        parent.set(k, cur);
        queue.push(n);
      }
    }
  }
  return { dist, parent };
}
export function pathBetween(maze, sx, sy, tx, ty) {
  const { dist, parent } = floodDistances(maze, sx, sy);
  if (!dist.has(keyOf(tx, ty))) return null;
  const path = [{ x: tx, y: ty }];
  let cur = { x: tx, y: ty };
  while (!(cur.x === sx && cur.y === sy)) {
    cur = parent.get(keyOf(cur.x, cur.y));
    path.push(cur);
  }
  return path.reverse();
}

function carvePerfectMaze(w, h, rng) {
  const tiles = Array.from({ length: h }, () => Array(w).fill(TILE.WALL));
  const stack = [{ x: 1, y: 1 }];
  tiles[1][1] = TILE.FLOOR;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const options = DIRS
      .map((d) => ({ x: cur.x + d.x * 2, y: cur.y + d.y * 2, wx: cur.x + d.x, wy: cur.y + d.y }))
      .filter((n) => n.x > 0 && n.y > 0 && n.x < w - 1 && n.y < h - 1 && tiles[n.y][n.x] === TILE.WALL);
    if (!options.length) { stack.pop(); continue; }
    const next = options[Math.floor(rng() * options.length)];
    tiles[next.wy][next.wx] = TILE.FLOOR;
    tiles[next.y][next.x] = TILE.FLOOR;
    stack.push({ x: next.x, y: next.y });
  }
  return tiles;
}

function braidLoops(maze, count, rng) {
  // Knock through interior walls that join two corridors: creates route choices.
  let done = 0, guard = 0;
  while (done < count && guard++ < 400) {
    const x = 1 + Math.floor(rng() * (maze.w - 2));
    const y = 1 + Math.floor(rng() * (maze.h - 2));
    if (maze.tiles[y][x] !== TILE.WALL) continue;
    const horiz = isWalkable(maze, x - 1, y) && isWalkable(maze, x + 1, y);
    const vert = isWalkable(maze, x, y - 1) && isWalkable(maze, x, y + 1);
    if (horiz !== vert) { maze.tiles[y][x] = TILE.FLOOR; done++; }
  }
}

function placeShortcutTiles(maze, rng, gates, flooded) {
  // Gates / flooded tiles sit in walls between two corridors: opening one
  // creates a shortcut loop, so the vault is always solvable without them.
  const spots = [];
  for (let y = 1; y < maze.h - 1; y++) for (let x = 1; x < maze.w - 1; x++) {
    if (maze.tiles[y][x] !== TILE.WALL) continue;
    const horiz = isWalkable(maze, x - 1, y) && isWalkable(maze, x + 1, y);
    const vert = isWalkable(maze, x, y - 1) && isWalkable(maze, x, y + 1);
    if (horiz !== vert) spots.push({ x, y });
  }
  const shuffled = rngShuffle(rng, spots);
  let i = 0;
  for (let g = 0; g < gates && i < shuffled.length; g++, i++) maze.tiles[shuffled[i].y][shuffled[i].x] = TILE.GATE;
  for (let f = 0; f < flooded && i < shuffled.length; f++, i++) maze.tiles[shuffled[i].y][shuffled[i].x] = TILE.FLOODED;
}

export function generateVaultMaze(vault, seed) {
  const rng = makeRng(seed);
  const maze = { w: vault.w, h: vault.h, tiles: carvePerfectMaze(vault.w, vault.h, rng), seed };
  braidLoops(maze, vault.braid, rng);
  const start = { x: 1, y: 1 };
  const { dist } = floodDistances(maze, start.x, start.y);
  // Exit: the reachable floor tile farthest (by path) from the start.
  let exit = start, best = -1;
  for (const [k, d] of dist) {
    const [x, y] = k.split(',').map(Number);
    if (d > best) { best = d; exit = { x, y }; }
  }
  placeShortcutTiles(maze, rng, vault.keys, 2);
  const floors = [];
  for (let y = 1; y < maze.h - 1; y++) for (let x = 1; x < maze.w - 1; x++) {
    if (isWalkable(maze, x, y) && !(x === start.x && y === start.y) && !(x === exit.x && y === exit.y)) {
      floors.push({ x, y, d: dist.get(keyOf(x, y)) ?? 0, degree: corridorDegree(maze, x, y) });
    }
  }
  const deadEnds = rngShuffle(rng, floors.filter((f) => f.degree === 1 && f.d > 6));
  const mid = rngShuffle(rng, floors.filter((f) => f.d > 8));
  const used = new Set();
  const take = (pool, n) => {
    const out = [];
    for (const f of pool) {
      if (out.length >= n) break;
      const k = keyOf(f.x, f.y);
      if (used.has(k)) continue;
      used.add(k); out.push({ x: f.x, y: f.y });
    }
    return out;
  };
  const items = {
    keys: take(mid, vault.keys),
    relics: take(deadEnds.length >= vault.relics ? deadEnds : [...deadEnds, ...mid], vault.relics),
    flasks: take(deadEnds, 3),
    chart: take(mid, 1)[0] || { x: 3, y: 1 },
    traps: take(rngShuffle(rng, floors.filter((f) => f.d > 10 && f.degree >= 2)), 8),
  };
  const wardenSpawns = take(rngShuffle(rng, floors.filter((f) => f.d > best * 0.45)), vault.wardens);
  return { maze, start, exit, items, wardenSpawns, solutionLength: best };
}
