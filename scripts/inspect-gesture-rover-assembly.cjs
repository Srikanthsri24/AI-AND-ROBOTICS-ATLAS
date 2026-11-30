const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{for(const width of[1450,390]){
 const p=await browser.newPage({viewport:{width,height:width===390?844:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5190/scripts/fixtures/gesture-rover-rig.html');await p.waitForFunction(()=>window.__gestureRig?.root);
 await p.evaluate(async()=>{window.__grAssembly=await import('/src/data/gesture-rover-assembly.ts');window.__grSurface=await import('/src/data/flood-surface.ts');});
 await p.getByRole('button',{name:'Start component assembly',exact:true}).click();await p.waitForFunction(()=>window.__gestureRig.assembly?.index===0);
 assert.equal(await p.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).isDisabled(),true);assert.equal(await p.getByRole('button',{name:'Motor AA supply OFF',exact:true}).isDisabled(),true);assert.equal(await p.evaluate(()=>window.__grSurface.floodVisible(window.__gestureRig.root.getObjectByName('gr-wire-vcc-insulation'))),false);
 const count=await p.evaluate(()=>window.__grAssembly.gestureAssemblySteps.length);assert.equal(count,33);
 async function snapshot(step){return p.evaluate(step=>{const r=window.__gestureRig.root;if(step.id.startsWith('wire-')){const prefix=step.part,tether=step.id.startsWith('wire-t-'),a=r.getObjectByName(prefix+(tether?'-pad':'-from')),b=r.getObjectByName(prefix+(tether?'-uno':'-to')),path=r.getObjectByName(prefix+'-insulation').geometry.parameters.path;return{from:a.position.y,to:b.position.y,curveStart:path.getPoint(0).toArray(),curveEnd:path.getPoint(1).toArray()};}if(step.id.startsWith('clamps-'))return{lift:r.getObjectByName('gr-pad-clamp-removable-cap').position.y,other:r.getObjectByName('gr-car-clamp-removable-cap').position.y};const n=r.getObjectByName(step.part+'-motion');return{y:n.position.y,visible:window.__grSurface.floodVisible(n)};},step);}
 for(let index=0;index<count;index++){
 await p.waitForFunction(i=>window.__gestureRig.assembly.index===i,index);const step=await p.evaluate(i=>window.__grAssembly.gestureAssemblySteps[i],index),before=await snapshot(step);
 assert.equal(await p.getByRole('button',{name:'Next assembly step',exact:true}).isDisabled(),true);
 await p.getByRole('button',{name:'Place component',exact:true}).click();await p.waitForFunction(()=>window.__gestureRig.assembly.progress>.15&&window.__gestureRig.assembly.progress<.95);const during=await snapshot(step);
 await p.waitForFunction(()=>window.__gestureRig.assembly.progress===1);const after=await snapshot(step);
 if(step.id.startsWith('wire-')){
 const suffix=step.id.slice(5),fixedFrom=['vm','aa-return'].includes(suffix),fixedTo=['a01','a02','b01','b02'].includes(suffix);
 assert.ok(fixedFrom?before.from===after.from:before.from>after.from,'first end seating '+step.id);assert.ok(fixedTo?before.to===after.to:before.to>after.to,'second end seating '+step.id);assert.notDeepEqual(during.curveStart.concat(during.curveEnd),after.curveStart.concat(after.curveEnd),'wire geometry changes with actual connectors '+step.id);
 }else if(step.id.startsWith('clamps-')){assert.equal(after.lift,step.id==='clamps-open'?18:0);assert.equal(after.other,after.lift);assert.ok(during.lift>0&&during.lift<18);}else{assert.ok(before.y>0);assert.equal(before.visible,true);assert.ok(during.y>0&&during.y<before.y);assert.equal(after.y,0);}
 if(index===4||index===25||index===31)await p.locator('.classbench-scene').screenshot({path:'/tmp/gesture-assembly-step-'+index+'-'+width+'.png'});
 if(index<count-1)await p.getByRole('button',{name:'Next assembly step',exact:true}).click();console.log('Actual assembly motion and gated step PASS',width,step.id);
 }
 await p.getByRole('button',{name:'Return to prepared operating rig',exact:true}).click();await p.waitForFunction(()=>window.__gestureRig.assembly===null&&window.__grSurface.floodVisible(window.__gestureRig.root.getObjectByName('gr-wire-vcc-insulation')));assert.equal(await p.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).isDisabled(),false);
 await p.getByRole('button',{name:'USB logic OFF · switch on',exact:true}).click();assert.equal(await p.getByRole('button',{name:'Start component assembly',exact:true}).isDisabled(),true);
 assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.close();console.log('Electrical assembly sequence PASS',width);
 }}finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))]);}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
