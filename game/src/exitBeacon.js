// The exit sluice: marked on the chart once seen; after the chart fragment
// is found, a compass bearing + tile distance keeps it findable.
export function bearingToExit(player, exit) {
  const dx = exit.x - player.x, dy = exit.y - player.y;
  const dist = Math.abs(dx) + Math.abs(dy);
  const ns = dy < 0 ? 'N' : dy > 0 ? 'S' : '';
  const ew = dx > 0 ? 'E' : dx < 0 ? 'W' : '';
  const compass = (Math.abs(dy) >= Math.abs(dx) ? ns + ew : ew + ns) || 'HERE';
  return { dist, compass };
}
export function exitCallout(state) {
  if (!state.hasChart && !state.exitSeen) return 'EXIT: FIND THE CHART FRAGMENT';
  const b = bearingToExit(state.player, state.exit);
  return `EXIT ${b.dist} TILES ${b.compass}`;
}
