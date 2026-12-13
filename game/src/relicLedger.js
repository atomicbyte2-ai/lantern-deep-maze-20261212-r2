// Relic ledger: 36 relics across 12 vaults, each priced against flood time.
import { VAULTS, TOTAL_RELICS } from './vaultCatalog.js';

export function relicLedgerLine(records) {
  const got = Object.values(records).reduce((n, r) => n + (r.relics || 0), 0);
  return `RELICS ${got}/${TOTAL_RELICS} ACROSS ${VAULTS.length} VAULTS`;
}
export function vaultRelicLine(state) {
  return `RELICS ${state.relics}/${state.vault.relics}`;
}
