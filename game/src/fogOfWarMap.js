// Fog of war: the chart only knows tiles the lantern has actually lit.
// Seen tiles stay on the chart; lit tiles are bright in the world.
import { keyOf, inBounds } from './mazeGenerator.js';

export function createFog() { return { seen: new Set(), trail: [], deadEndsFound: new Set() }; }
export function revealAround(fog, maze, cx, cy, radius) {
  const r = Math.ceil(radius);
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    if (!inBounds(maze, x, y)) continue;
    if (Math.hypot(x - cx, y - cy) <= radius + 0.4) fog.seen.add(keyOf(x, y));
  }
}
export function revealLine(fog, maze, x, y, dx, dy, length) {
  for (let i = 0; i <= length; i++) {
    const tx = x + dx * i, ty = y + dy * i;
    if (!inBounds(maze, tx, ty)) break;
    revealAround(fog, maze, tx, ty, 1.6);
    if (maze.tiles[ty][tx] === 1) break;
  }
}
export function markTrail(fog, x, y) {
  const last = fog.trail[fog.trail.length - 1];
  if (!last || last.x !== x || last.y !== y) fog.trail.push({ x, y });
}
export function chartCoveragePercent(fog, maze) {
  return Math.round((fog.seen.size / (maze.w * maze.h)) * 100);
}
