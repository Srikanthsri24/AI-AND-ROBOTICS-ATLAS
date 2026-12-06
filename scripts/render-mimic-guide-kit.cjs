const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{chromium}=require('playwright');
const output='/tmp/mimic-kit-assets',slugs=['uno','flex-resistors','servos','servo-supply','card-hand','calibration-button','input-assembly','usb-cable','complete-hand'];
async function closeBrowser(b){if(!b.isConnected())return;const off=new Promise(r=>b.once('disconnected',r));await Promise.race([b.close(),off]);assert(!b.isConnected());}
(async()=>{fs.mkdirSync(output,{recursive:true});const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:1600,height:1200}}),errors=[],manifest=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});await p.goto('http://127.0.0.1:5190/scripts/fixtures/mimic-kit.html');
 for(let index=0;index<slugs.length;index++){
  await p.waitForFunction(()=>window.__setMimicKitIndex);await p.evaluate(index=>window.__setMimicKitIndex(index),index);await p.waitForFunction(index=>window.__mimicKit?.index===index&&window.__mimicKit.ready&&window.__mimicKit.visibleIds.length>0,index);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const info=await p.evaluate(()=>({ids:window.__mimicKit.visibleIds,bounds:window.__mimicKit.bounds}));assert(info.bounds.min.x<info.bounds.max.x&&info.bounds.min.y<info.bounds.max.y);const file=path.join(output,slugs[index]+'.png');await p.locator('.mimic-kit-scene').screenshot({path:file});const bytes=fs.readFileSync(file);assert.equal(bytes.readUInt32BE(16),1600);assert.equal(bytes.readUInt32BE(20),1200);const sha256=crypto.createHash('sha256').update(bytes).digest('hex');manifest.push({index,slug:slugs[index],...info,sha256,width:1600,height:1200});console.log('Captured matching hand kit '+index+' '+slugs[index]+' · '+info.ids.length+' part roots');
 }
 assert.equal(new Set(manifest.map(m=>m.sha256)).size,slugs.length);assert.deepEqual(errors,[]);fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log('All nine hand views have unique pixels, matching geometry and no page errors');
 }finally{await closeBrowser(b);console.log('Native mimic kit capture browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
