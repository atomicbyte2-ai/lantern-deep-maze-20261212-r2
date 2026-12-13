// Four tools that change the route, not just the score:
// FLARE lights a long corridor, CHALK marks a junction on the chart,
// RUNE KEY opens a gate shortcut, PUMP drains a flooded shortcut.
import { revealLine } from './fogOfWarMap.js';
import { TILE, tileAt } from './mazeGenerator.js';

export const TOOLS = [
  { id: 'flare', key: '1 / Q', name: 'FLARE', hint: 'lights 9 tiles ahead' },
  { id: 'chalk', key: '2 / E', name: 'CHALK MARK', hint: 'marks this junction' },
  { id: 'runeKey', key: '3 / R', name: 'RUNE KEY', hint: 'opens a gate shortcut' },
  { id: 'pump', key: '4 / F', name: 'PUMP CHARGE', hint: 'drains a flooded shortcut' },
];
export function startingTools() { return { flare: 3, chalk: 6, runeKey: 0, pump: 2 }; }

export function useFlare(state) {
  if (state.tools.flare <= 0) return 'NO FLARES LEFT';
  state.tools.flare--; state.toolsUsed++;
  state.flareUntil = state.elapsed + 6;
  revealLine(state.fog, state.maze, state.player.x, state.player.y, state.facing.x, state.facing.y, 9);
  return 'FLARE LIT - 9 TILES REVEALED';
}
export function useChalk(state) {
  if (state.tools.chalk <= 0) return 'NO CHALK LEFT';
  state.tools.chalk--; state.toolsUsed++;
  state.chalkMarks.push({ x: state.player.x, y: state.player.y, n: state.chalkMarks.length + 1 });
  return `CHALK MARK ${state.chalkMarks.length} SET`;
}
function adjacentTileOfType(state, type) {
  for (const d of [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]) {
    const x = state.player.x + d.x, y = state.player.y + d.y;
    if (tileAt(state.maze, x, y) === type) return { x, y };
  }
  return null;
}
export function useRuneKey(state) {
  const gate = adjacentTileOfType(state, TILE.GATE);
  if (!gate) return 'NO RUNE GATE BESIDE YOU';
  if (state.tools.runeKey <= 0) return 'RUNE GATE NEEDS A KEY';
  state.tools.runeKey--; state.toolsUsed++; state.gatesOpened++;
  state.maze.tiles[gate.y][gate.x] = TILE.FLOOR;
  return 'RUNE GATE OPEN - SHORTCUT CUT';
}
export function usePump(state) {
  const flooded = adjacentTileOfType(state, TILE.FLOODED);
  if (!flooded) return 'NO FLOODED SHORTCUT BESIDE YOU';
  if (state.tools.pump <= 0) return 'NO PUMP CHARGES LEFT';
  state.tools.pump--; state.toolsUsed++; state.gatesOpened++;
  state.maze.tiles[flooded.y][flooded.x] = TILE.FLOOR;
  return 'PUMPED DRY - SHORTCUT OPEN';
}
export function useTool(state, id) {
  if (id === 'flare') return useFlare(state);
  if (id === 'chalk') return useChalk(state);
  if (id === 'runeKey') return useRuneKey(state);
  if (id === 'pump') return usePump(state);
  return '';
}
