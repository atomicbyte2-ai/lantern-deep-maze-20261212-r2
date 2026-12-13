// Six named traps. Each one taxes a different resource so a wrong turn
// costs oil, time, position or safety - never just hit points.
export const TRAPS = [
  { id: 'silt', name: 'SILT BED', cost: 'step costs 3x oil' },
  { id: 'grate', name: 'SPIKE GRATE', cost: '-5% oil' },
  { id: 'current', name: 'ONE-WAY CURRENT', cost: 'pushed 1 tile' },
  { id: 'collapse', name: 'CRACKED FLOOR', cost: 'floor gives way behind you' },
  { id: 'bell', name: 'DROWNED BELL', cost: 'wardens hear you' },
  { id: 'deep', name: 'DEEP WATER', cost: 'oil burns 2x here' },
];
export function trapById(id) { return TRAPS.find((t) => t.id === id); }
