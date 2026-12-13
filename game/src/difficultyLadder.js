// Mazes that get harder for a reason: each vault adds exactly one named
// rule, and the ladder is printed on the board so the climb is legible.
import { VAULTS } from './vaultCatalog.js';

export const RULE_LADDER = [
  'BIGGER MAZES', 'BRAID LOOPS', 'WARDENS HUNT THE LIGHT', 'RUNE GATES',
  'ONE-WAY CURRENTS', 'DARKNESS EATS OIL', 'FLOODED SHORTCUTS',
  'COLLAPSING FLOORS', 'BELLS CALL WARDENS', 'SILT DRAG',
];
export function rulesActiveAt(vaultIndex) {
  return RULE_LADDER.slice(0, Math.min(RULE_LADDER.length, vaultIndex + 1));
}
export function darknessAt(vaultIndex) { return vaultIndex >= 5; }
export function currentsAt(vaultIndex) { return vaultIndex >= 4; }
export function ladderSummary() {
  return `${VAULTS.length} VAULTS - ${RULE_LADDER.length} RULES ON THE LADDER`;
}
