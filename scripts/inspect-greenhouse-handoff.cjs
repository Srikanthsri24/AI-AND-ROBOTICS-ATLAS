const assert=require('node:assert/strict'),{chromium}=require('playwright');
// Only the last fitting is animated here. All geometry is compared across the
// actual UI handoff; this does not claim a complete 37-action assembly run.
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('HANDOFF PAGE ERROR',e.message);});
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/greenhouse-handoff.html');await page.waitForFunction(()=>!!window.__greenhouseWiring,{},{timeout:120000}).catch(e=>{throw Error(e.message+'; page errors: '+JSON.stringify(errors));});console.log('HANDOFF PREPARED BENCH READY');
 const proceed=page.getByRole('button',{name:'Continue to commissioning →',exact:true});assert.equal(await proceed.isDisabled(),true);
 await page.evaluate(()=>window.__greenhouseWiring.apply(36));await page.waitForFunction(()=>window.__greenhouseWiring.cursor===36);assert.equal(await proceed.isDisabled(),true);
 await page.getByRole('button',{name:'Animate next step →',exact:true}).click();await page.waitForFunction(()=>window.__greenhouseWiring.cursor===37&&!window.__greenhouseWiring.playing,{},{timeout:120000});assert.equal(await proceed.isEnabled(),true);console.log('HANDOFF FINAL FITTING / ENTRY GUARD PASS');
 await page.evaluate(async()=>{
  const{Vector3}=await import('/node_modules/three/build/three.module.js'),{floodOwner,floodVisible}=await import('/src/data/flood-surface.ts');
  window.__handoffHardware=which=>{const root=(which==='wiring'?window.__greenhouseWiring:window.__greenhouseLesson).root.getObjectByName('greenhouse-working-world');root.updateWorldMatrix(true,true);const result=[],v=new Vector3();root.traverse(m=>{
   if(!m.isMesh||m.text!==undefined||!floodVisible(m))return;const position=m.geometry.attributes.position;if(!position)return;let hash=2166136261;const add=n=>{hash=Math.imul(hash^(n|0),16777619)>>>0;};
   for(let n=0;n<position.count;n++){v.fromBufferAttribute(position,n).applyMatrix4(m.matrixWorld);add(Math.round(v.x*1e7));add(Math.round(v.y*1e7));add(Math.round(v.z*1e7));}
   if(m.geometry.index)for(const n of m.geometry.index.array)add(n);
   if(m.isInstancedMesh){add(m.count);for(const n of m.instanceMatrix.array)add(Math.round(n*1e7));}
   result.push({owner:floodOwner(m)??'(unlabelled)',vertices:position.count,indices:m.geometry.index?.count??0,hash});
  });return result.sort((a,b)=>a.owner.localeCompare(b.owner)||a.vertices-b.vertices||a.indices-b.indices||a.hash-b.hash);};
 });
 const before=await page.evaluate(()=>({hardware:window.__handoffHardware('wiring'),pose:window.__greenhouseWiring.pose}));assert.ok(before.hardware.length>2000);console.log('HANDOFF PHYSICAL BASELINE CAPTURED',before.hardware.length);
 await proceed.click();await page.waitForFunction(()=>!!window.__greenhouseLesson&&!!document.querySelector('.gh-lesson-workspace'),{},{timeout:120000});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const after=await page.evaluate(()=>({hardware:window.__handoffHardware('lesson'),state:window.__greenhouseLesson.state,input:window.__greenhouseLesson.input}));
 assert.deepEqual(after.hardware,before.hardware,'Physical mesh vertices, connectivity, instance transforms and world positions must survive the stage change');
 assert.deepEqual(after.input.fittings,before.pose.fittings);assert.deepEqual(after.input.usb,before.pose.usb);assert.deepEqual(after.input.network,before.pose.network);assert.equal(after.state.working.operation.fluid.reservoirMl,120);assert.equal(after.state.working.operation.fluid.potMl,0);assert.equal(after.state.working.operation.fluid.receiver,'pot');assert.equal(after.state.receiver.receiverCursor,12);assert.equal(after.state.receiver.probeCursor,7);assert.equal(after.state.program.kind,'none');assert.equal(after.state.soil.dry,null);assert.equal(after.state.soil.wet,null);assert.equal(after.state.roofPanel.earned,false);assert.deepEqual(after.state.roof.earned,[false,false]);assert.equal(after.input.usbOn,false);assert.equal(after.input.loadOn,false);
 await page.screenshot({path:'/tmp/atlas-greenhouse-handoff-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'/tmp/atlas-greenhouse-handoff-phone.png',fullPage:true});assert.deepEqual(errors,[]);
 console.log('ACTUAL GUARDED HANDOFF / IDENTICAL PHYSICAL MESHES / WATER / CONNECTORS / UNEARNED MEASUREMENTS / PHONE PASS',JSON.stringify({meshes:before.hardware.length}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
