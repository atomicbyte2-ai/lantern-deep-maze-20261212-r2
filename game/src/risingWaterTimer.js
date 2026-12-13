// Rising water: each vault floods on a timer. When it hits zero the dive
// is lost, so the long relic route is always priced against the flood.
export function floodSecondsLeft(state) { return Math.max(0, state.floodTotal - state.elapsed); }
export function floodIsUrgent(state) { return floodSecondsLeft(state) < 30; }
export function floodCallout(state) {
  const left = floodSecondsLeft(state);
  const m = Math.floor(left / 60), s = Math.floor(left % 60);
  return `FLOOD IN ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
