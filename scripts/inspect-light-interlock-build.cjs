const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 for(const width of [1300,390]){
  const p=await browser.newPage({viewport:{width,height:1100}}),errors=[];p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await p.goto('http://127.0.0.1:5190/scripts/fixtures/light-interlock-build.html');await p.waitForFunction(()=>window.__interlockBuild?.ready&&window.__interlockBuild.controls);
  const steps=await p.evaluate(async()=>{const d=await import('/src/data/light-interlock-build.ts');return d.interlockBuildSteps;});assert.equal(steps.length,53);
  async function snapshot(){return p.evaluate(async()=>{
   const s=window.__interlockBuild,{Vector3}=await import('/node_modules/three/build/three.module.js'),{interlockBuildSteps}=await import('/src/data/light-interlock-build.ts'),{solarVisibleBox}=await import('/src/data/solar-meter-inspection.ts');s.scene.updateMatrixWorld(true);
   const step=interlockBuildSteps[s.state.step],owner=s.scene.getObjectByName(step.parts[0]),leader=s.scene.getObjectByName('solar-part-leader').geometry.attributes.position,wires={};
   for(const id of ['contact-signal','contact-ground']){
    const moving=s.scene.getObjectByName('interlock-thread-'+id),normal=s.scene.getObjectByName('interlock-wire-assembly-'+id),mesh=s.scene.getObjectByName((moving?'interlock-thread-jacket-':'interlock-wire-jacket-')+id),path=mesh&&(mesh.geometry.userData.motionPath??mesh.geometry.parameters.path),plug=s.scene.getObjectByName(moving?'interlock-thread-plug-'+id:'interlock-wire-'+id+'-to-mover');
    if(path)wires[id]={...((moving??normal).userData),root:plug.getWorldPosition(new Vector3()).toArray(),start:path.getPoint(0).toArray(),end:path.getPoint(1).toArray(),shape:path.getSpacedPoints(40).map(q=>q.toArray())};
   }
   let actor;if(s.state.step<33){const{interlockAssemblySteps}=await import('/src/data/light-interlock-assembly.ts');actor=s.scene.getObjectByName(interlockAssemblySteps[s.state.step].actors[0]).getWorldPosition(new Vector3()).toArray();}
   return{...s.state,wires,actor,anchor:owner?solarVisibleBox(owner).getCenter(new Vector3()).toArray():null,leader:[leader.getX(0),leader.getY(0),leader.getZ(0)],pcb:s.scene.getObjectByName('interlock-uno-pcb').visible};
  });}
  async function seekEnd(){await p.getByRole('slider',{name:'Action progress',exact:true}).press('End');await p.waitForFunction(()=>window.__interlockBuild.state.progress===1);}
  async function inspectActual(id){await p.getByRole('button',{name:'Whole workbench',exact:true}).click();await p.evaluate(()=>new Promise(requestAnimationFrame));
   const point=await p.evaluate(async id=>{
    const{Vector3}=await import('/node_modules/three/build/three.module.js'),{solarVisibleBox}=await import('/src/data/solar-meter-inspection.ts'),{inspectCraneSurface}=await import('/src/modules/crane-inspection.ts'),{floodAnchorWorld}=await import('/src/data/flood-surface.ts'),s=window.__interlockBuild,o=s.scene.getObjectByName(id),box=solarVisibleBox(o),hit=inspectCraneSurface(s.scene.getObjectByName('interlock-mechanical-bench'),s.camera,s.controls,id,box.getCenter(new Vector3()),Math.max(24,box.getSize(new Vector3()).length()*1.4),s.size.width,s.size.height,[[0,1,.01],[-1,.4,.8],[1,.4,.6]]);if(!hit)return null;const q=floodAnchorWorld(hit).project(s.camera);return{x:(q.x+1)*s.size.width/2,y:(1-q.y)*s.size.height/2};
   },id);assert.ok(point,id);const rect=await p.locator('canvas').boundingBox();await p.mouse.click(rect.x+point.x,rect.y+point.y);await p.waitForFunction(id=>document.querySelector('article').dataset.selected===id,id);
   assert.ok(await p.evaluate(id=>{let n=0;window.__interlockBuild.scene.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.material?.color?.getHexString()==='b78be8')n++;});return n;},id));
   await p.getByRole('button',{name:'Follow current part',exact:true}).click();
  }
  const animated=new Set(process.env.RESUME_ONLY?[]:[32,33,34,35,36,37,39,52]);
  for(let i=0;i<53;i++){
   if(i)await p.getByRole('button',{name:'Next step',exact:true}).click();
   await p.waitForFunction(i=>window.__interlockBuild.state.step===i&&window.__interlockBuild.state.progress===0,i);
   assert.equal(await p.getByRole('button',{name:'Next step',exact:true}).isDisabled(),true);
   if([33,35,37].includes(i)){
    const entry=await snapshot();await p.getByRole('button',{name:'Previous step',exact:true}).click();await p.waitForFunction(i=>window.__interlockBuild.state.step===i-1&&window.__interlockBuild.state.progress===1,i);const previous=await snapshot();
    if(i>33)for(const id of ['contact-signal','contact-ground']){const a=entry.wires[id],b=previous.wires[id];assert.ok(a.root.every((n,k)=>Math.abs(n-b.root[k])<1e-6));for(let n=0;n<a.shape.length;n++)assert.ok(a.shape[n].every((q,k)=>Math.abs(q-b.shape[n][k])<1e-6),'Continuous chapter boundary');}
    await p.getByRole('button',{name:'Next step',exact:true}).click();await p.waitForFunction(i=>window.__interlockBuild.state.step===i,i);
   }
   if(animated.has(i)){
    await inspectActual(steps[i].parts[0]);const before=await snapshot();await p.getByRole('button',{name:'Play action',exact:true}).click();
    if(i===35){await p.waitForFunction(()=>window.__interlockBuild.state.progress>.15&&window.__interlockBuild.state.progress<.7);await p.getByRole('button',{name:'Pause action',exact:true}).click();const held=await snapshot();await p.waitForTimeout(120);assert.deepEqual(await snapshot(),held);await p.getByRole('button',{name:'Play action',exact:true}).click();}
    await p.waitForFunction(()=>window.__interlockBuild.state.progress===1&&!window.__interlockBuild.state.playing);const after=await snapshot();
    if(i===32){const delta=await p.evaluate(async()=>{const d=await import('/src/data/light-interlock-assembly.ts');return d.interlockAssemblySteps[32].offset;});assert.ok(after.actor.every((n,k)=>Math.abs(n-before.actor[k]+delta[k])<1e-6));}
    if(i>=33&&i<=36){const id=i%2===1?'contact-signal':'contact-ground',other=id==='contact-signal'?'contact-ground':'contact-signal';assert.ok(after.wires[id].root.some((n,k)=>Math.abs(n-before.wires[id].root[k])>1));assert.deepEqual(after.wires[other].root,before.wires[other].root);assert.ok(Math.abs(after.wires[id].length-after.wires[id].nominalLength)<1e-4);}
    console.log('Integrated actual action / selection / highlight / completion PASS',width,i,steps[i].id);
   }else await seekEnd();
   if(i>=33){const state=await snapshot();assert.ok(state.wires['contact-signal']&&state.wires['contact-ground']);}
  }
  assert.match(await p.getByRole('status').innerText(),/Unpowered mechanical and wiring build complete/);
  await p.getByRole('button',{name:'Whole workbench',exact:true}).click();await p.locator('canvas').screenshot({path:`/tmp/interlock-build-complete-${width}.png`});
  await p.getByRole('button',{name:'Replay action',exact:true}).click();await p.getByRole('button',{name:'Play action',exact:true}).click();await p.waitForFunction(()=>window.__interlockBuild.state.progress>.15&&window.__interlockBuild.state.progress<.8);
  await p.getByRole('button',{name:'Pause action',exact:true}).click();const heldBuild=await snapshot();await p.getByRole('button',{name:'Return to connected inspection',exact:true}).click();await p.waitForFunction(()=>!window.__interlockBuild.active);
  const restored=await p.evaluate(()=>{const s=window.__interlockBuild;let okay=true;s.scene.getObjectByName('interlock-eight-wires').traverse(o=>{if(o.name.startsWith('interlock-wire-assembly-'))okay&&=o.visible&&o.userData.from===0&&o.userData.to===0;});return okay&&s.scene.getObjectByName('interlock-floor').visible&&s.scene.getObjectByName('interlock-uno-unit').visible;});assert.ok(restored);
  await p.getByRole('button',{name:'Resume paused build',exact:true}).click();await p.waitForFunction(()=>window.__interlockBuild.active);const resumed=await snapshot();assert.equal(resumed.step,heldBuild.step);assert.equal(resumed.progress,heldBuild.progress);assert.equal(resumed.playing,false);for(const id of ['contact-signal','contact-ground']){assert.deepEqual(resumed.wires[id].root,heldBuild.wires[id].root);assert.deepEqual(resumed.wires[id].shape,heldBuild.wires[id].shape);}
  await p.getByRole('button',{name:'Play action',exact:true}).click();await p.waitForFunction(()=>window.__interlockBuild.state.progress===1);assert.match(await p.getByRole('status').innerText(),/Unpowered mechanical and wiring build complete/);
  await p.getByRole('button',{name:'Return to connected inspection',exact:true}).click();await p.waitForFunction(()=>!window.__interlockBuild.active);
  await p.getByRole('button',{name:'Restart build',exact:true}).click();await p.waitForFunction(()=>window.__interlockBuild.active&&window.__interlockBuild.state.step===0);
  assert.equal(await p.evaluate(()=>!!window.__interlockBuild.scene.getObjectByName('interlock-eight-wires')||!!window.__interlockBuild.scene.getObjectByName('interlock-contact-threading')),false);
  assert.equal(await p.evaluate(()=>window.__interlockBuild.scene.getObjectByName('interlock-left-wall').visible),false);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  await p.close();console.log('All 53 action gates / thread-layout-terminal boundaries / reverse / pause / restore / restart PASS',width);
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
