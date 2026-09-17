#!/usr/bin/env node
// Ausschnitt-Screenshot eines Bereichs + JS-Probe. Nutzung:
// node live-region.mjs <pfad> <width> <out> <selector|y:NNN> [--js '<expr>'] [--click '<sel>'] [--h NNN]
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import net from 'node:net';
const BASE='https://omer.ventureyoungs.de';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const a=process.argv.slice(2);
const [page,wArg,out,target]=a;
const w=parseInt(wArg,10);
const jsI=a.indexOf('--js'), clI=a.indexOf('--click'), hI=a.indexOf('--h');
const userJs=jsI>=0?a[jsI+1]:null, clickSel=clI>=0?a[clI+1]:null, clipH=hI>=0?parseInt(a[hI+1],10):null;
const freePort=()=>new Promise(r=>{const s=net.createServer();s.listen(0,()=>{const p=s.address().port;s.close(()=>r(p));});});
const port=await freePort();
const chrome=spawn(CHROME,['--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',`--remote-debugging-port=${port}`,'--window-size=1500,900','about:blank'],{stdio:'ignore'});
let wsUrl; for(let i=0;i<80;i++){try{const j=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json();wsUrl=j.webSocketDebuggerUrl;if(wsUrl)break;}catch{} await sleep(100);}
const ws=new WebSocket(wsUrl);let id=0;const pend=new Map();const evs=[];
const send=(m,p={},s)=>new Promise(res=>{const mid=++id;pend.set(mid,res);ws.send(JSON.stringify({id:mid,method:m,params:p,sessionId:s}));});
await new Promise(r=>ws.addEventListener('open',r));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);}else if(m.method)evs.push(m);});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});
const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const S=(m,p)=>send(m,p,sessionId);
await S('Page.enable');await S('Runtime.enable');
await S('Emulation.setDeviceMetricsOverride',{width:w,height:900,deviceScaleFactor:1,mobile:w<700,screenWidth:w,screenHeight:900});
await S('Emulation.setTouchEmulationEnabled',{enabled:w<700});
await S('Page.navigate',{url:BASE+page});
for(let i=0;i<150;i++){if(evs.find(e=>e.method==='Page.loadEventFired'))break;await sleep(100);}
await sleep(1600);
await S('Runtime.evaluate',{expression:`(function(){var b=[].find.call(document.querySelectorAll('button,a'),function(x){return /nur notwendige|sadece gerekli/i.test(x.textContent)});if(b)b.click();})()`});
await sleep(500);
// volle Hoehe setzen, damit alles geladen ist
const m0=await S('Page.getLayoutMetrics');
const fullH=Math.min(Math.ceil(m0.cssContentSize?.height||m0.contentSize.height),20000);
await S('Emulation.setDeviceMetricsOverride',{width:w,height:fullH,deviceScaleFactor:1,mobile:w<700,screenWidth:w,screenHeight:fullH});
await sleep(1200);
if(clickSel){
  const r=await S('Runtime.evaluate',{expression:`(function(){var e=document.querySelector('${clickSel}');if(!e)return 'NICHT GEFUNDEN';e.click();return 'geklickt'})()`,returnByValue:true});
  console.log('CLICK '+clickSel+': '+r.result.value); await sleep(800);
}
if(userJs){ const r=await S('Runtime.evaluate',{expression:userJs,returnByValue:true,awaitPromise:true}); console.log('JS: '+JSON.stringify(r.result.value ?? r.result.description ?? r.result)); }
if(out&&out!=='-'){
  let y=0,h=clipH||900;
  if(target&&target.startsWith('y:')) y=parseInt(target.slice(2),10);
  else if(target){
    const r=await S('Runtime.evaluate',{expression:`(function(){var e=document.querySelector('${target}');if(!e)return '0,900';var b=e.getBoundingClientRect();return Math.max(0,Math.round(b.top+scrollY-40))+','+Math.round(b.height+80)})()`,returnByValue:true});
    const [yy,hh]=String(r.result.value).split(',').map(Number); y=yy; h=clipH||Math.min(hh,2600);
  }
  const sh=await S('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y,width:w,height:h,scale:1}});
  writeFileSync(out,Buffer.from(sh.data,'base64'));
  console.log('SHOT '+out+' y='+y+' h='+h);
}
ws.close();chrome.kill();process.exit(0);
