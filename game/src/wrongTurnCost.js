// A wrong turn costs something visible: oil burned, seconds lost, and the
// counter climbs. Dead ends are the classic wrong turn.
export const DEAD_END_OIL_COST = 6;
export function chargeDeadEnd(state) {
  state.wrongTurns += 1;
  state.oil = Math.max(0, state.oil - DEAD_END_OIL_COST);
  state.elapsed += 4.2;
  return `DEAD END -${DEAD_END_OIL_COST}% OIL +4.2 S`;
}
export function chargeTrap(state, label, oilCost, seconds) {
  state.oil = Math.max(0, state.oil - oilCost);
  state.elapsed += seconds;
  return `${label} -${oilCost}% OIL +${seconds.toFixed(1)} S`;
}
