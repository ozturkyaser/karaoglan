import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import net from 'node:net';
const [,, url, out, wArg, hArg] = process.argv;
const width = parseInt(wArg||'390',10); const vh = parseInt(hArg||'850',10);
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const freePort=()=>new Promise(r=>{const s=net.createServer();s.listen(0,()=>{const p=s.address().port;s.close(()=>r(p));});});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const port=await freePort();
const chrome=spawn(CHROME,['--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',`--remote-debugging-port=${port}`,'--window-size=1200,900','about:blank'],{stdio:'ignore'});
let wsUrl;for(let i=0;i<60;i++){try{const j=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json();wsUrl=j.webSocketDebuggerUrl;if(wsUrl)break;}catch{}await sleep(100);}
const ws=new WebSocket(wsUrl);let id=0;const pend=new Map();
const send=(m,p={},s)=>new Promise(res=>{const mid=++id;pend.set(mid,res);ws.send(JSON.stringify({id:mid,method:m,params:p,sessionId:s}));});
const evs=[];await new Promise(r=>ws.addEventListener('open',r));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);}else if(m.method)evs.push(m);});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});
const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const S=(m,p)=>send(m,p,sessionId);
await S('Page.enable');
await S('Emulation.setDeviceMetricsOverride',{width,height:vh,deviceScaleFactor:2,mobile:width<700,screenWidth:width,screenHeight:vh});
await S('Page.navigate',{url});
for(let i=0;i<100;i++){if(evs.find(e=>e.method==='Page.loadEventFired'))break;await sleep(100);}
await sleep(400);
const shot=await S('Page.captureScreenshot',{format:'png'});
writeFileSync(out,Buffer.from(shot.data,'base64'));
console.log('OK '+out);ws.close();chrome.kill();process.exit(0);
