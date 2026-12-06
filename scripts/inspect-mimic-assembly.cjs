const assert=require('node:assert/strict'),{chromium}=require('playwright');
async function closeBrowser(b){if(!b.isConnected())return;const off=new Promise(r=>b.once('disconnected',r));await Promise.race([b.close(),off]);assert(!b.isConnected());}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 for(const width of[1300,390]){
  const p=await b.newPage({viewport:{width,height:1100}}),errors=[];p.setDefaultTimeout(180000);p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
  await p.goto('http://127.0.0.1:5190/scripts/fixtures/mimic-preview.html');await p.waitForFunction(()=>window.__mimicPrototype);
  const button=name=>p.getByRole('button',{name,exact:true});await button('Build the hand step by step').click();await p.waitForFunction(()=>window.__mimicPrototype.assembly.active);
  const ownership=await p.evaluate(async()=>{const m=await import('/src/data/mimic-hand-assembly.ts'),s=window.__mimicPrototype;return m.mimicFitSteps.flatMap(step=>step.parts).filter(id=>{let count=0;s.scene.traverse(o=>{if((o.userData.assemblyId??o.userData.partId)===id)count++;});return count!==1;});});assert.deepEqual(ownership,[]);
  assert(await button('Next part').isDisabled());
  assert(await p.evaluate(()=>{const s=window.__mimicPrototype;let servo;s.scene.traverse(o=>{if(o.userData.partId==='mimic-servo-0')servo=o;});return !servo.visible&&s.controller.angle.every(v=>v===90);}));
  await button('Fit this part').click();await p.waitForFunction(()=>window.__mimicPrototype.assembly.elapsed>100);await button('Pause assembly').click();
  const paused=await p.evaluate(()=>{const s=window.__mimicPrototype;let palm;s.scene.traverse(o=>{if(o.userData.partId==='mimic-palm')palm=o;});return{state:s.assembly,position:palm.position.toArray()};});assert.equal(paused.state.phase,'fitting');assert(paused.position[1]>0&&paused.position[1]<35);
  await p.waitForTimeout(350);assert.deepEqual(await p.evaluate(()=>window.__mimicPrototype.assembly),paused.state);
  await button('Resume assembly').click();await p.waitForFunction(()=>window.__mimicPrototype.assembly.phase==='fitted');assert(await button('Next part').isEnabled());
  await button('Replay step').click();await p.waitForFunction(()=>window.__mimicPrototype.assembly.phase==='ready');
  assert(await p.evaluate(()=>{let palm;window.__mimicPrototype.scene.traverse(o=>{if(o.userData.partId==='mimic-palm')palm=o;});return Math.abs(palm.position.y-35)<1e-8;}));
  console.log('Assembly ownership, future visibility, real fitting pose, pause, gate and replay PASS '+width);
  await button('Play assembly sequence').click();
  for(const marker of[5,10,17,23,25,35,45,55,62,67,72,77]){
   await p.waitForFunction(marker=>window.__mimicPrototype.assembly.index>=marker,marker,{timeout:180000});
   console.log('Assembly reached real step '+marker+' '+width);
   if(marker===25){await p.waitForFunction(()=>window.__mimicPrototype.assembly.index===25&&window.__mimicPrototype.assembly.elapsed>300);assert(await p.evaluate(()=>{const s=window.__mimicPrototype;let root;s.scene.traverse(o=>{if(o.userData.partId==='mimic-wire-flex-0')root=o;});const mesh=root.children.find(o=>o.isMesh);return mesh.geometry.drawRange.count>0&&mesh.geometry.drawRange.count<mesh.geometry.index.count;}));console.log('Actual rounded wire grows along its route PASS '+width);}
  }
  await p.waitForFunction(()=>{const s=window.__mimicPrototype.assembly;return s.index===77&&s.phase==='fitted'&&!s.playing;},null,{timeout:180000});
  assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
  await p.locator('.mimic-prototype-canvas').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/mimic-assembly-finished-'+width+'.png'});
  await button('Continue to calibration').click();await p.waitForFunction(()=>!window.__mimicPrototype.assembly.active);
  const servoSwitch=p.getByRole('switch',{name:'Servo 5 V output'});if(!await servoSwitch.isChecked())await servoSwitch.click();
  const restored=await p.evaluate(async()=>{const e=await import('/src/data/mimic-hand-electrical.ts'),s=window.__mimicPrototype;return e.mimicWires.map(w=>{const root=s.scene.getObjectByName(w.id),meshes=[];root?.traverse(o=>{if(o.isMesh){let visible=true;for(let p=o;p;p=p.parent)if(!p.visible)visible=false;meshes.push({type:o.geometry.type,visible,count:o.geometry.drawRange.count,full:o.geometry.index.count,scale:o.scale.toArray()});}});return{id:w.id,meshes};});});
  assert.equal(restored.length,37);for(const wire of restored){assert.equal(wire.meshes.filter(m=>m.type==='TubeGeometry').length,1,wire.id);for(const mesh of wire.meshes){assert(mesh.visible,wire.id);assert(mesh.count===Infinity||mesh.count>=mesh.full,wire.id);assert.deepEqual(mesh.scale,[1,1,1],wire.id);}}console.log('All 37 electrical routes restore full visible geometry after assembly PASS '+width);
  await button('Open hand').click();await button('Press Calibrate').click();await p.waitForFunction(()=>window.__mimicPrototype.controller.stage==='CURL_CAPTURE');
  await button('Fist').click();await button('Press Calibrate').click();await p.waitForFunction(()=>window.__mimicPrototype.controller.angle.every(v=>v===115));await p.waitForTimeout(150);
  const lengths=await p.evaluate(async()=>{const m=await import('/src/data/mimic-hand-mechanics.ts'),{Vector3}=await import('/node_modules/.vite/deps/three.js'),s=window.__mimicPrototype;s.scene.updateMatrixWorld(true);return m.mimicDigitGeometry.map((_,i)=>{const expected=m.mimicFingerPoints(i,m.mimicJointFromServo(i,115).joint).tip,tip=s.scene.getObjectByName('mimic-tip-'+i).getWorldPosition(new Vector3()).toArray();let length=0;s.scene.getObjectByName('mimic-tendon-'+i).traverse(o=>{if(o.isMesh){length+=o.geometry.parameters.height*o.scale.y;}});return{expected,tip,length,rest:m.mimicPolylineLength(m.mimicTendon(i,0,90))};});});
  for(const g of lengths){g.tip.forEach((v,i)=>assert(Math.abs(v-g.expected[i])<1e-7));assert(Math.abs(g.length-g.rest)<1e-7);}
  assert.deepEqual(errors,[]);console.log('All 78 assembly steps, restored live geometry, calibration and no overflow PASS '+width);await p.close();
 }
 }finally{await closeBrowser(b);console.log('Native mimic assembly browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
