// Scannt mehrere Seiten bei mehreren Breiten auf ECHTEN Horizontal-Overflow.
// Filtert das versteckte Off-Canvas mobile-nav heraus.
import { spawn } from 'node:child_process';
import net from 'node:net';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const pages = process.argv.slice(2);
const widths = [390, 768, 1280];
const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

const port = await freePort();
const chrome = spawn(CHROME, ['--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',`--remote-debugging-port=${port}`,'--window-size=1400,900','about:blank'], { stdio: 'ignore' });
let wsUrl;
for (let i=0;i<60;i++){ try{ const j=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json(); wsUrl=j.webSocketDebuggerUrl; if(wsUrl)break; }catch{} await sleep(100); }
const ws = new WebSocket(wsUrl); let id=0; const pend=new Map(); const evs=[];
const send=(m,p={},s)=>new Promise(res=>{const mid=++id;pend.set(mid,res);ws.send(JSON.stringify({id:mid,method:m,params:p,sessionId:s}));});
await new Promise(r=>ws.addEventListener('open',r));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);}else if(m.method)evs.push(m);});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});
const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const S=(m,p)=>send(m,p,sessionId);
await S('Page.enable'); await S('Runtime.enable');

const js = `(function(){var vw=document.documentElement.clientWidth;var out=[];document.querySelectorAll('body *').forEach(function(el){var r=el.getBoundingClientRect();if(r.width>0&&r.right>vw+1){var c=(el.className&&el.className.toString?el.className.toString():el.tagName);if(/mobile-nav/.test(c))return;out.push(c.slice(0,34)+' R'+Math.round(r.right)+' w'+Math.round(r.width));}});return JSON.stringify({vw:vw,docSW:document.documentElement.scrollWidth,bad:out.slice(0,15)});})()`;

for (const page of pages) {
  const url = `http://127.0.0.1:8080/${page}`;
  for (const w of widths) {
    await S('Emulation.setDeviceMetricsOverride',{width:w,height:900,deviceScaleFactor:1,mobile:w<700,screenWidth:w,screenHeight:900});
    evs.length=0;
    await S('Page.navigate',{url});
    for(let i=0;i<100;i++){if(evs.find(e=>e.method==='Page.loadEventFired'))break;await sleep(50);}
    await sleep(250);
    const r = await S('Runtime.evaluate',{expression:js,returnByValue:true});
    const v = JSON.parse(r.result.value);
    const overflow = v.docSW > v.vw + 1;
    const tag = overflow ? 'OVERFLOW' : 'ok';
    let line = `${tag.padEnd(9)} ${page.padEnd(42)} @${w}  vw=${v.vw} docSW=${v.docSW}`;
    if (v.bad.length) line += '  BAD:['+v.bad.join(' | ')+']';
    console.log(line);
  }
}
ws.close(); chrome.kill(); process.exit(0);
