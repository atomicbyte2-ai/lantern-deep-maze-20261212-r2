// The lantern is the core resource: oil drains as you move and with time,
// and the light radius (in tiles) shrinks as the oil burns down.
export const OIL_PER_STEP = 0.32;
export const OIL_PER_SECOND = 0.055;
export function lightRadiusTiles(oil, darknessRule) {
  const base = 2.2 + (Math.max(0, Math.min(100, oil)) / 100) * 4.6;
  return darknessRule ? base * 0.72 : base;
}
export function burnOil(state, amount) {
  state.oil = Math.max(0, state.oil - amount);
  return state.oil;
}
export function refillOil(state, amount) {
  state.oil = Math.min(100, state.oil + amount);
  return state.oil;
}
export function oilLabel(oil) { return `${Math.round(oil)}%`; }
