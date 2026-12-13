// Keys, flasks, chart fragments and relics: pickups that reroute a run.
// A key in a side passage is worth the detour only if a gate shortcut
// saves more flood time than the detour costs - that is the decision.
import { refillOil } from './lanternOilModel.js';

export function pickupAt(state, x, y) {
  const items = state.items;
  const grab = (list) => {
    const i = list.findIndex((p) => p.x === x && p.y === y);
    if (i < 0) return false;
    list.splice(i, 1);
    return true;
  };
  if (grab(items.keys)) {
    state.tools.runeKey++; state.keysHeld++; state.keysFound++;
    return `RUNE KEY ${state.keysFound}/${state.vault.keys} - GATES OPEN`;
  }
  if (grab(items.flasks)) {
    refillOil(state, 34);
    return `OIL FLASK +34% - LANTERN ${Math.round(state.oil)}%`;
  }
  if (items.chart && items.chart.x === x && items.chart.y === y) {
    items.chart = null; state.hasChart = true;
    return 'CHART FRAGMENT - EXIT BEARING KNOWN';
  }
  if (grab(items.relics)) {
    state.relics++;
    return `RELIC ${state.relics}/${state.vault.relics} RECOVERED`;
  }
  return null;
}
export function spottedItems(state) {
  // Items the lantern has lit get pinned on the chart.
  const seen = state.fog.seen;
  const pin = (list, kind) => list
    .filter((p) => seen.has(`${p.x},${p.y}`))
    .map((p) => ({ ...p, kind }));
  return [
    ...pin(state.items.keys, 'key'),
    ...pin(state.items.flasks, 'flask'),
    ...pin(state.items.relics, 'relic'),
  ];
}
