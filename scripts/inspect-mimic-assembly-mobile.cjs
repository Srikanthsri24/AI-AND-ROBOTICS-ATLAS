const assert=require('node:assert/strict'),{chromium}=require('playwright');
async function closeBrowser(b){if(!b.isConnected())return;const off=new Promise(r=>b.once('disconnected',r));await Promise.race([b.close(),off]);assert(!b.isConnected());}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>errors.push(e.stack));await p.goto('http://127.0.0.1:5190/scripts/fixtures/mimic-preview.html');await p.waitForFunction(()=>window.__mimicPrototype);
 const button=name=>p.getByRole('button',{name,exact:true});await button('Build the hand step by step').click();
 for(let index=0;index<2;index++){
  await button('Fit this part').click();await p.waitForFunction(index=>{const s=window.__mimicPrototype.assembly;return s.index===index&&s.phase==='fitted';},index);
  const canvas=await p.locator('.mimic-prototype-canvas').boundingBox(),next=await button('Next part').boundingBox();
  assert(canvas.y>=0&&canvas.y+canvas.height<844);assert(next.y>=canvas.y+canvas.height&&next.y<844);
  assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  if(index===0)await button('Next part').click();
 }
 await p.screenshot({path:'/tmp/mimic-assembly-mobile-controls.png'});await button('Previous part').click();await p.waitForFunction(()=>window.__mimicPrototype.assembly.index===0&&window.__mimicPrototype.assembly.phase==='ready');await button('Leave assembly').click();await p.waitForFunction(()=>!window.__mimicPrototype.assembly.active);assert.deepEqual(errors,[]);
 console.log('390 × 844 sticky 3D view, reachable fitting/next/back controls, restored calibration and no overflow PASS');
 }finally{await closeBrowser(b);console.log('Native mimic assembly mobile browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
