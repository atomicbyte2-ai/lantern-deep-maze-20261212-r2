// Capture the 4 staged screenshots at 1280x800 JPEG quality 80.
import { launchBrowser } from './cdp.mjs';
import { statSync } from 'node:fs';

const BASE = 'http://127.0.0.1:8123/index.html?seed=20261212';
const SHOTS = [
  ['cover', '1-dive-cover.jpg'],
  ['decision', '2-route-decision.jpg'],
  ['board', '3-vault-board.jpg'],
  ['results', '4-results.jpg'],
];
const browser = await launchBrowser(9333);
for (const [shot, file] of SHOTS) {
  await browser.goto(`${BASE}&shot=${shot}`);
  const ready = await browser.evaluate('window.__shotReady === true');
  await new Promise((r) => setTimeout(r, 350));
  const path = new URL(`../screenshots/${file}`, import.meta.url).pathname;
  await browser.screenshotJpeg(path);
  console.log(file, 'ready=', ready, 'bytes=', statSync(path).size);
}
console.log('console errors:', JSON.stringify(browser.consoleErrors));
browser.close();
