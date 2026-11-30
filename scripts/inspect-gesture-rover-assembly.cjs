const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{for(const width of[1450,390]){
 const p=await browser.newPage({viewport:{width,height:width===390?844:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5190/scripts/fixtures/gesture-rover-rig.html');await p.waitForFunction(()=>window.__gestureRig?.root);
 await p.evaluate(async()=>{window.__grAssembly=await import('/src/data/gesture-rover-assembly.ts');window.__grSurface=await import('/src/data/flood-surface.ts');});
 await p.getByRole('button',{name:'Start component assembly',exact:true}).click();await p.waitForFunction(()=>window.__gestureRig.assembly?.index===0);
 assert.equal(await p.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).isDisabled(),true);assert.equal(await p.getByRole('button',{name:'Motor AA supply OFF',exact:true}).isDisabled(),true);assert.equal(await p.evaluate(()=>!!window.__gestureRig.root.getObjectByName('gr-wire-vcc')),false);
 for(let index=0;index<8;index++){
 await p.waitForFunction(i=>window.__gestureRig.assembly.index===i,index);const id=await p.evaluate(i=>window.__grAssembly.gestureAssemblySteps[i].part,index);
 const before=await p.evaluate(id=>{const s=window.__gestureRig,n=s.root.getObjectByName(id+'-motion');return{y:n.position.y,visible:window.__grSurface.floodVisible(n)};},id);assert.ok(before.y>0);assert.equal(before.visible,true);assert.equal(await p.getByRole('button',{name:'Next assembly step',exact:true}).isDisabled(),true);
 const start=p.getByRole('button',{name:'Place component',exact:true});await start.click();await p.waitForFunction(()=>window.__gestureRig.assembly.progress>.15&&window.__gestureRig.assembly.progress<.95);
 const during=await p.evaluate(id=>window.__gestureRig.root.getObjectByName(id+'-motion').position.y,id);assert.ok(during>0&&during<before.y,'actual component moves between endpoints '+id);
 await p.waitForFunction(()=>window.__gestureRig.assembly.progress===1);assert.equal(await p.evaluate(id=>window.__gestureRig.root.getObjectByName(id+'-motion').position.y,id),0);
 if(index===4)await p.locator('.classbench-scene').screenshot({path:'/tmp/gesture-assembly-imu-'+width+'.png'});
 if(index<7)await p.getByRole('button',{name:'Next assembly step',exact:true}).click();console.log('Actual component placement and gated step PASS',width,id);
 }
 await p.getByRole('button',{name:'Return to prepared operating rig',exact:true}).click();await p.waitForFunction(()=>window.__gestureRig.assembly===null&&window.__gestureRig.root.getObjectByName('gr-wire-vcc'));assert.equal(await p.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).isDisabled(),false);
 await p.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).click();assert.equal(await p.getByRole('button',{name:'Start component assembly',exact:true}).isDisabled(),true);
 assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.close();console.log('Electrical placement sequence PASS',width);
 }}finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))]);}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
