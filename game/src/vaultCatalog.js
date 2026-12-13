// The 12 named vaults: a breadth catalogue the board screen lists in full.
// Relics across all vaults total 36; sizes are maze tiles (odd, wall-inclusive).
export const VAULTS = [
  { name: 'THE FIRST CISTERN', rule: 'LEARN THE LANTERN', w: 21, h: 15, depth: 12, par: 75, wardens: 0, relics: 2, keys: 1, flood: 240, braid: 2 },
  { name: 'THE SALT GALLERY', rule: 'BRAID LOOPS', w: 23, h: 15, depth: 24, par: 90, wardens: 0, relics: 2, keys: 1, flood: 230, braid: 6 },
  { name: 'THE DROWNED CHOIR', rule: 'FIRST WARDEN', w: 25, h: 17, depth: 38, par: 105, wardens: 1, relics: 3, keys: 1, flood: 220, braid: 6 },
  { name: 'THE RUNE LOCK', rule: 'RUNE GATES NEED KEYS', w: 25, h: 17, depth: 52, par: 115, wardens: 1, relics: 3, keys: 2, flood: 215, braid: 8 },
  { name: 'THE WEEPING STAIR', rule: 'ONE-WAY CURRENTS', w: 27, h: 19, depth: 67, par: 130, wardens: 1, relics: 3, keys: 2, flood: 205, braid: 8 },
  { name: 'THE BLACK RESERVOIR', rule: 'DARKNESS EATS OIL', w: 27, h: 19, depth: 84, par: 140, wardens: 2, relics: 3, keys: 2, flood: 200, braid: 10 },
  { name: 'THE PUMP ROOM', rule: 'FLOODED SHORTCUTS', w: 29, h: 19, depth: 101, par: 150, wardens: 2, relics: 3, keys: 2, flood: 195, braid: 10 },
  { name: 'THE COLLAPSING BRIDGE', rule: 'FLOORS GIVE WAY', w: 29, h: 21, depth: 119, par: 160, wardens: 2, relics: 3, keys: 3, flood: 190, braid: 12 },
  { name: 'THE BELL VAULT', rule: 'BELLS CALL WARDENS', w: 31, h: 21, depth: 138, par: 175, wardens: 3, relics: 3, keys: 3, flood: 185, braid: 12 },
  { name: 'THE SILT MAZE', rule: 'SILT DRAGS YOUR STEPS', w: 31, h: 21, depth: 158, par: 185, wardens: 3, relics: 3, keys: 3, flood: 180, braid: 14 },
  { name: 'THE WARDENS KEEP', rule: 'THREE WARDENS HUNT', w: 33, h: 23, depth: 181, par: 200, wardens: 3, relics: 4, keys: 3, flood: 175, braid: 14 },
  { name: 'THE LANTERN HEART', rule: 'EVERY RULE AT ONCE', w: 35, h: 23, depth: 210, par: 220, wardens: 4, relics: 4, keys: 3, flood: 170, braid: 16 },
];
export const TOTAL_RELICS = VAULTS.reduce((n, v) => n + v.relics, 0);
export const MAZE_SIZES = new Set(VAULTS.map((v) => `${v.w}x${v.h}`)).size;
export function vaultByIndex(i) { return VAULTS[Math.max(0, Math.min(VAULTS.length - 1, i))]; }
