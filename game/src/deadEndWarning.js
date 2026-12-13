// A dead end you can feel coming: if the corridor ahead ends inside the
// light, the runes dim and a warning names the distance.
import { corridorDegree, isWalkable } from './mazeGenerator.js';

export function deadEndAhead(state) {
  const { player, facing, maze, exit } = state;
  let x = player.x, y = player.y;
  for (let i = 1; i <= 4; i++) {
    x += facing.x; y += facing.y;
    if (!isWalkable(maze, x, y)) return i === 1 ? null : { tiles: i - 1 };
    if (x === exit.x && y === exit.y) return null;
    if (corridorDegree(maze, x, y) === 1) return { tiles: i };
    if (corridorDegree(maze, x, y) > 2) return null;
  }
  return null;
}
export function isDeadEndTile(state, x, y) {
  if (x === state.exit.x && y === state.exit.y) return false;
  if (x === state.start.x && y === state.start.y) return false;
  return corridorDegree(state.maze, x, y) === 1;
}
