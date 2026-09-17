#!/usr/bin/env node
// Live-Abnahme Fassung 11 — Screenshots + Konsolen-/Netzwerk-Log + Geometrie
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import net from 'node:net';

const BASE = 'https://omer.ventureyoungs.de';
const OUT = '/Users/yaserozturk/Kundenprojekte/omerkara/.tmp-shots/f11-live';
mkdirSync(OUT, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });

const PAGES = process.argv.slice(2);
const WIDTHS = [1440, 390];

const port = await freePort();
const chrome = spawn(CHROME, ['--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',`--remote-debugging-port=${port}`,'--window-size=1500,900','about:blank'], { stdio: 'ignore' });
let wsUrl;
for (let i=0;i<80;i++){ try{ const j=await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); wsUrl=j.webSocketDebuggerUrl; if(wsUrl)break; }catch{} await sleep(100); }
const ws = new WebSocket(wsUrl); let id=0; const pend=new Map(); let evs=[];
const send=(m,p={},s)=>new Promise(res=>{const mid=++id;pend.set(mid,res);ws.send(JSON.stringify({id:mid,method:m,params:p,sessionId:s}));});
await new Promise(r=>ws.addEventListener('open',r));
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);}else if(m.method)evs.push(m);});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});
const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const S=(m,p)=>send(m,p,sessionId);
await S('Page.enable'); await S('Runtime.enable'); await S('Network.enable'); await S('Log.enable');
// Smooth-Scroll global abschalten, damit Messungen nicht verfaelscht werden
await S('Page.addScriptToEvaluateOnNewDocument',{source:`document.addEventListener('DOMContentLoaded',function(){var s=document.createElement('style');s.textContent='html,*{scroll-behavior:auto !important}';document.head.appendChild(s);});`});

const PROBE = `(function(){
  function R(el){ if(!el) return null; var r=el.getBoundingClientRect(); return {t:Math.round(r.top),b:Math.round(r.bottom),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}; }
  var vw=document.documentElement.clientWidth;
  var ov=[]; document.querySelectorAll('body *').forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.width>0&&r.right>vw+1){
      var c=(el.className&&el.className.toString?el.className.toString():el.tagName);
      if(/mobile-nav|megamenu|mega-menu|nav__panel|drawer|offcanvas/i.test(c))return;
      var st=getComputedStyle(el); if(st.visibility==='hidden'||st.display==='none'||st.opacity==='0')return;
      ov.push(c.slice(0,40)+' right='+Math.round(r.right));
    }});
  var header=document.querySelector('header.site-header')||document.querySelector('header');
  var hero=document.querySelector('.page-hero')||document.querySelector('.hero')||document.querySelector('main>section');
  var heroBody=hero?hero.querySelector('.page-hero__body,.hero__content'):null;
  var heroMedia=hero?hero.querySelector('.page-hero__media,.hero__media'):null;
  var crumb=document.querySelector('.breadcrumb');
  var broken=[].filter.call(document.images,function(i){return i.complete && i.naturalWidth===0;}).map(function(i){return (i.currentSrc||i.src||'(kein src)');});
  var noSrc=[].filter.call(document.images,function(i){return !i.getAttribute('src');}).length;
  var noAlt=[].filter.call(document.images,function(i){return i.getAttribute('alt')===null;}).map(function(i){return (i.currentSrc||'').split('/').pop();});
  // leere/gerahmte Kaesten ohne Inhalt
  var empties=[];
  document.querySelectorAll('main *').forEach(function(el){
    if(el.children.length) return;
    if((el.textContent||'').trim()) return;
    if(/^(IMG|BR|HR|INPUT|SVG|PATH|USE|TEXTAREA|SELECT|IFRAME|SOURCE|CANVAS|VIDEO|BUTTON)$/i.test(el.tagName)) return;
    var r=el.getBoundingClientRect(); var st=getComputedStyle(el);
    if(st.display==='none'||st.visibility==='hidden')return;
    var hasBg = st.backgroundColor!=='rgba(0, 0, 0, 0)' || st.backgroundImage!=='none';
    var hasBorder = parseFloat(st.borderTopWidth)>0||parseFloat(st.borderBottomWidth)>0;
    if(r.height>=36 && r.width>=36 && (hasBg||hasBorder)) empties.push(el.tagName+'.'+(el.className||'').toString().slice(0,32)+' '+Math.round(r.width)+'x'+Math.round(r.height));
  });
  function visText(s){ var f=false;
    document.querySelectorAll('*').forEach(function(el){ if(f||el.children.length)return;
      if((el.textContent||'').indexOf(s)<0)return;
      var r=el.getBoundingClientRect(); var st=getComputedStyle(el);
      if(st.display!=='none'&&st.visibility!=='hidden'&&st.opacity!=='0'&&r.width>0&&r.height>0) f=true; });
    return f; }
  var consent=document.querySelector('.consent,[class*="consent"],[id*="consent"],[class*="cookie"]');
  return JSON.stringify({
    vw:vw, docSW:document.documentElement.scrollWidth, scrollY:Math.round(window.scrollY),
    title:document.title, lang:document.documentElement.lang,
    metaDesc:(document.querySelector('meta[name=description]')||{}).content?1:0,
    overflow:ov.slice(0,12),
    header:R(header), hero:R(hero), heroBody:R(heroBody), heroMedia:R(heroMedia), crumb:R(crumb),
    heroBg: hero?getComputedStyle(hero).backgroundColor:null,
    h1count:document.querySelectorAll('h1').length,
    h1:(document.querySelector('h1')||{}).textContent,
    imgCount:document.images.length, brokenImgs:broken.slice(0,10), imgNoSrc:noSrc, imgNoAlt:noAlt.slice(0,6),
    suspectEmpty:empties.slice(0,12),
    subline: visText('Karaoglan und Kuzu')||visText('Karaoglan & Kuzu'),
    footerBerufstraeger: (document.querySelector('footer')||{innerText:''}).innerText.indexOf('Karaoglan und Kuzu')>=0 || (document.querySelector('footer')||{innerText:''}).innerText.indexOf('Rechtsanwälte')>=0,
    consentVisible: !!(consent && consent.getBoundingClientRect().height>10)
  });
})()`;

const results = [];
for (const page of PAGES) {
  for (const w of WIDTHS) {
    const url = BASE + page;
    evs = [];
    await S('Emulation.setDeviceMetricsOverride',{width:w,height:900,deviceScaleFactor:1,mobile:w<700,screenWidth:w,screenHeight:900});
    await S('Emulation.setTouchEmulationEnabled',{enabled:w<700});
    await S('Page.navigate',{url});
    for(let i=0;i<150;i++){ if(evs.find(e=>e.method==='Page.loadEventFired'))break; await sleep(100); }
    await sleep(1800);
    const probe = JSON.parse((await S('Runtime.evaluate',{expression:PROBE,returnByValue:true})).result.value);

    const console_ = evs.filter(e=>e.method==='Runtime.consoleAPICalled'&&['error','warning'].includes(e.params.type))
      .map(e=>e.params.type+': '+(e.params.args||[]).map(a=>a.value??a.description??a.type).join(' ').slice(0,180));
    const exceptions = evs.filter(e=>e.method==='Runtime.exceptionThrown')
      .map(e=>'EXCEPTION: '+(e.params.exceptionDetails?.exception?.description||e.params.exceptionDetails?.text||'').slice(0,180));
    const logEntries = evs.filter(e=>e.method==='Log.entryAdded'&&['error'].includes(e.params.entry.level))
      .map(e=>'LOG: '+e.params.entry.text.slice(0,180)+' @'+(e.params.entry.url||'').slice(0,100));
    const netFail = evs.filter(e=>e.method==='Network.loadingFailed'&&!e.params.canceled)
      .map(e=>'FAILED '+e.params.errorText+' '+e.params.type);
    const http4xx = evs.filter(e=>e.method==='Network.responseReceived'&&e.params.response.status>=400)
      .map(e=>'HTTP '+e.params.response.status+' '+e.params.response.url.replace(BASE,''));

    const name = (page==='/'?'index':page.replace(/^\//,'').replace(/\/$/,'').replace(/\//g,'_').replace(/\.html$/,''))+'-'+w;
    const topShot = await S('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:w,height:900,scale:1}});
    writeFileSync(`${OUT}/${name}-top.png`, Buffer.from(topShot.data,'base64'));

    // Consent wegklicken ("Nur notwendige"), damit Vollseite unverdeckt ist
    await S('Runtime.evaluate',{expression:`(function(){var b=[].find.call(document.querySelectorAll('button,a'),function(x){return /nur notwendige|sadece gerekli|nur technisch/i.test(x.textContent)});if(b){b.click();return 'geklickt'}return 'kein consent-button'})()`,returnByValue:true});
    await sleep(600);

    const m = await S('Page.getLayoutMetrics');
    const fullH = Math.min(Math.ceil(m.cssContentSize?.height||m.contentSize.height), 20000);
    await S('Emulation.setDeviceMetricsOverride',{width:w,height:fullH,deviceScaleFactor:1,mobile:w<700,screenWidth:w,screenHeight:fullH});
    await sleep(1200);
    const full = await S('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
    writeFileSync(`${OUT}/${name}-full.png`, Buffer.from(full.data,'base64'));
    // erneut Broken-Images pruefen, jetzt sind alle lazy-Bilder im Viewport
    const late = JSON.parse((await S('Runtime.evaluate',{expression:`JSON.stringify({broken:[].filter.call(document.images,function(i){return i.complete&&i.naturalWidth===0}).map(function(i){return (i.currentSrc||i.src||'(kein src)').replace('${BASE}','')}),n:document.images.length})`,returnByValue:true})).result.value);
    const lateNet = evs.filter(e=>e.method==='Network.responseReceived'&&e.params.response.status>=400).map(e=>'HTTP '+e.params.response.status+' '+e.params.response.url.replace(BASE,''));
    const lateFail = evs.filter(e=>e.method==='Network.loadingFailed'&&!e.params.canceled).map(e=>'FAILED '+e.params.errorText+' '+e.params.type);

    const rec = {page,w,probe,late,console:[...console_,...exceptions,...logEntries],net:[...new Set([...netFail,...http4xx,...lateNet,...lateFail])],fullH};
    results.push(rec);
    const p=probe;
    console.log(`\n### ${page} @${w} scrollY=${p.scrollY} "${(p.title||'').slice(0,55)}" lang=${p.lang}`);
    console.log(`  headerH=${p.header?.h} heroT=${p.hero?.t} heroH=${p.hero?.h} | bodyT=${p.heroBody?.t} mediaT=${p.heroMedia?.t} mediaH=${p.heroMedia?.h} | delta(body-media)=${p.heroBody&&p.heroMedia?p.heroBody.t-p.heroMedia.t:'—'} | padTop=${p.hero&&p.heroBody?p.heroBody.t-p.hero.t:'—'}`);
    console.log(`  h1=${p.h1count} "${(p.h1||'').trim().slice(0,50)}" meta=${p.metaDesc} consent=${p.consentVisible}`);
    console.log(`  docSW=${p.docSW}/${p.vw} overflow=${p.overflow.length?JSON.stringify(p.overflow):'—'}`);
    console.log(`  imgs=${late.n} broken=${late.broken.length?JSON.stringify(late.broken):'—'} ohneSrc=${p.imgNoSrc} ohneAlt=${p.imgNoAlt.length?JSON.stringify(p.imgNoAlt):'0'}`);
    console.log(`  subline=${p.subline} footerBerufstr=${p.footerBerufstraeger}`);
    if(p.suspectEmpty.length) console.log(`  LEERE KAESTEN: ${JSON.stringify(p.suspectEmpty)}`);
    if(rec.console.length) console.log(`  KONSOLE: ${JSON.stringify(rec.console)}`);
    if(rec.net.length) console.log(`  NETZ: ${JSON.stringify(rec.net)}`);
  }
}
writeFileSync(`${OUT}/report.json`, JSON.stringify(results,null,2));
console.log('\n--- fertig ---');
ws.close(); chrome.kill(); process.exit(0);
