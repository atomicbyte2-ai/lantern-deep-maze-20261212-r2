// Minimal Chrome DevTools driver: launch headless Chromium, evaluate JS,
// capture JPEG screenshots, collect console errors. No npm packages.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PROFILE = '/home/hatch/workspace/makefun/maze-20261212-r2/chrome-profile';

export async function launchBrowser(port = 9333) {
  const proc = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    `--remote-debugging-port=${port}`, '--window-size=1280,800',
    `--user-data-dir=${PROFILE}`, 'about:blank',
  ], { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 60 && !target; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch { /* not up yet */ }
    if (!target) await new Promise((r) => setTimeout(r, 250));
  }
  if (!target) { proc.kill(); throw new Error('chromium did not start'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    } else if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push('EXCEPTION: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    }
  };
  const send = (method, params = {}) => new Promise((res) => {
    const myId = ++id;
    pending.set(myId, res);
    ws.send(JSON.stringify({ id: myId, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  return {
    consoleErrors,
    async goto(url) {
      await send('Page.navigate', { url });
      await new Promise((r) => setTimeout(r, 900));
    },
    async evaluate(expression) {
      const msg = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      const result = msg.result?.result;
      if (msg.result?.exceptionDetails) {
        throw new Error('evaluate failed: ' + (msg.result.exceptionDetails.exception?.description || msg.result.exceptionDetails.text));
      }
      return result?.value;
    },
    async screenshotJpeg(path) {
      const msg = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: false });
      writeFileSync(path, Buffer.from(msg.result.data, 'base64'));
    },
    close() { try { ws.close(); } catch {} proc.kill(); },
  };
}
