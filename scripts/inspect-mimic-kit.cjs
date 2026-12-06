const assert=require('node:assert/strict'),{chromium}=require('playwright'),pick=require('./helpers/mimic-kit-pick.cjs');
const targets=['mimic-uno-mcu','mimic-glove-2','mimic-horn-2','mimic-positive-bus','mimic-palm-clamps','mimic-calibration-button','mimic-glove-2','mimic-usb-cable','mimic-palm-clamps'];
async function closeBrowser(b){if(!b.isConnected())return;const off=new Promise(r=>b.once('disconnected',r));await Promise.race([b.close(),off]);assert(!b.isConnected());}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{for(const width of[1300,390]){
 const p=await b.newPage({viewport:{width,height:1000}}),errors=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>errors.push(e.stack));await p.goto('http://127.0.0.1:5190/scripts/fixtures/mimic-kit.html?capture=0');
 for(let index=0;index<targets.length;index++){
  await p.waitForFunction(()=>window.__setMimicKitIndex);await p.evaluate(index=>window.__setMimicKitIndex(index),index);await p.waitForFunction(index=>window.__mimicKit?.index===index&&window.__mimicKit.ready,index);
  const ids=await p.evaluate(()=>window.__mimicKit.visibleIds);assert(ids.includes(targets[index]));if(index===1)assert.equal(ids.length,10);if(index===6)assert(!ids.some(id=>id.startsWith('mimic-servo-')||id.startsWith('mimic-uno-')));
  await p.evaluate(id=>window.__mimicKit.frame(id),targets[index]);await p.locator('.mimic-kit-scene').scrollIntoViewIfNeeded();await p.waitForTimeout(100);const at=await pick(p,targets[index]);assert(at,'No actual kit surface '+index);await p.mouse.click(at.x,at.y);await p.waitForFunction(id=>window.__mimicKit.selected===id,targets[index]);
  assert(await p.evaluate(id=>{let lit=false;window.__mimicKit.root.traverse(o=>{if(o.userData.partId===id)o.traverse(m=>{if((Array.isArray(m.material)?m.material:[m.material]).some(mat=>mat?.color?.getHexString()==='b78be8'))lit=true;});});return lit;},targets[index]));assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));console.log('Matching kit '+index+' actual click, highlight and mask PASS '+width);
 }
 assert.deepEqual(errors,[]);await p.close();
 }}finally{await closeBrowser(b);console.log('Native mimic component inspection browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
