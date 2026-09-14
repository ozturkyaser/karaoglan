import { spawn } from 'node:child_process';
import net from 'node:net';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = process.argv[2];
const w = parseInt(process.argv[3]||'1600',10);
const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const port = await freePort();
const chrome = spawn(CHROME, ['--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',`--remote-debugging-port=${port}`,'--window-size=1700,1000','about:blank'], { stdio: 'ignore' });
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
await S('Emulation.setDeviceMetricsOverride',{width:w,height:1000,deviceScaleFactor:1,mobile:false,screenWidth:w,screenHeight:1000});
await S('Page.navigate',{url});
for(let i=0;i<100;i++){if(evs.find(e=>e.method==='Page.loadEventFired'))break;await sleep(50);}
await sleep(300);
const sels = process.argv.slice(4);
const js = `(function(){var out={vw:document.documentElement.clientWidth};${sels.map((s,i)=>`(function(){var els=document.querySelectorAll(${JSON.stringify(s)});out[${JSON.stringify(s)}]=[].map.call(els,function(el){var r=el.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)};});})();`).join('')}return JSON.stringify(out,null,1);})()`;
const r = await S('Runtime.evaluate',{expression:js,returnByValue:true});
console.log(r.result.value);
ws.close(); chrome.kill(); process.exit(0);
