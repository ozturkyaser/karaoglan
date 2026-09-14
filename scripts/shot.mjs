#!/usr/bin/env node
// CDP-Screenshot mit echter Device-Emulation (umgeht headless min-500px-Klemme).
// Nutzung: node scripts/shot.mjs <url> <out.png> <width> [height] [--overflow]
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import net from 'node:net';

const [,, url, out, wArg, hArg, flag] = process.argv;
const width = parseInt(wArg || '390', 10);
const height = parseInt(hArg && !hArg.startsWith('--') ? hArg : '0', 10);
const wantOverflow = flag === '--overflow' || hArg === '--overflow';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function freePort() {
  return new Promise((res) => {
    const s = net.createServer();
    s.listen(0, () => { const p = s.address().port; s.close(() => res(p)); });
  });
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const port = await freePort();
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  `--remote-debugging-port=${port}`, '--window-size=1200,900',
  'about:blank'
], { stdio: 'ignore' });

let wsUrl;
for (let i = 0; i < 60; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}/json/version`);
    const j = await r.json();
    wsUrl = j.webSocketDebuggerUrl; if (wsUrl) break;
  } catch {}
  await sleep(100);
}
if (!wsUrl) { chrome.kill(); throw new Error('kein CDP'); }

const ws = new WebSocket(wsUrl);
let id = 0; const pending = new Map();
const send = (method, params = {}, sessionId) => new Promise((res) => {
  const mid = ++id; pending.set(mid, res);
  ws.send(JSON.stringify({ id: mid, method, params, sessionId }));
});
const events = [];
await new Promise((res) => ws.addEventListener('open', res));
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  else if (m.method) events.push(m);
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);

await S('Page.enable');
await S('Emulation.setDeviceMetricsOverride', {
  width, height: height || 800, deviceScaleFactor: 2, mobile: width < 700,
  screenWidth: width, screenHeight: height || 800,
});
await S('Emulation.setTouchEmulationEnabled', { enabled: width < 700 });
await S('Page.navigate', { url });
// warte auf load
for (let i = 0; i < 100; i++) { if (events.find(e => e.method === 'Page.loadEventFired')) break; await sleep(100); }
await sleep(400);

let overflowReport = null;
if (wantOverflow) {
  await S('Runtime.enable');
  const js = `(function(){var vw=document.documentElement.clientWidth;var out=[];document.querySelectorAll('body *').forEach(function(el){var r=el.getBoundingClientRect();if(r.width>0&&r.right>vw+0.5){out.push((el.className&&el.className.toString?el.className.toString():el.tagName).slice(0,32)+' R'+Math.round(r.right)+' w'+Math.round(r.width));}});return JSON.stringify({vw:vw,docSW:document.documentElement.scrollWidth,n:out.length,items:out.slice(0,25)});})()`;
  const r = await S('Runtime.evaluate', { expression: js, returnByValue: true });
  overflowReport = r.result.value;
}

// volle Seitenhöhe
const metrics = await S('Page.getLayoutMetrics');
const fullH = Math.ceil(metrics.cssContentSize?.height || metrics.contentSize.height);
await S('Emulation.setDeviceMetricsOverride', {
  width, height: fullH, deviceScaleFactor: 2, mobile: width < 700,
  screenWidth: width, screenHeight: fullH,
});
await sleep(150);
const shot = await S('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
writeFileSync(out, Buffer.from(shot.data, 'base64'));

if (overflowReport) console.log('OVERFLOW ' + out.split('/').pop() + ': ' + overflowReport);
console.log('OK ' + out + ' (' + width + 'x' + fullH + ')');
ws.close(); chrome.kill();
process.exit(0);
