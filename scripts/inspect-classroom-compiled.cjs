// Built-application verification: no source-module imports in the browser.
const{chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const width=Number(process.env.ATLAS_CLASSROOM_WIDTH??1450),base=process.env.ATLAS_BASE_URL??'http://127.0.0.1:5191/',p=await browser.newPage({viewport:{width,height:width===390?844:1100}}),errors=[],bad=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url());});
 await p.goto(base+'#/project-builder/directory-50/overview');await p.locator('#gp-stage').waitFor();assert.equal(await p.locator('.gp-stages a').count(),6);
 const dir='/tmp/classroom-built-'+width;fs.mkdirSync(dir,{recursive:true});
 for(const[i,name]of['Overview','Components','Assembly','Program & test','Finished demo','3D Workshop'].entries()){
  await p.locator('.gp-stages a').nth(i).click();await p.waitForFunction(name=>document.querySelector('#gp-stage')?.textContent===name,name);assert.equal(await p.locator('.gp-stages [aria-current=step]').count(),1);
  if(i===3)for(const[name,file]of[['Switch sketch','classroom_switch.ino'],['Range sketch','classroom_range.ino'],['Station cards','classroom-station-cards.txt'],['Inventory CSV','classroom-inventory.csv']]){
   const event=p.waitForEvent('download');await p.getByRole(name.includes('sketch')?'link':'button',{name,exact:true}).click();await(await event).saveAs(dir+'/'+file);
  }
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'stage '+name+' overflow');
 }
 assert.match(fs.readFileSync(dir+'/classroom-station-cards.txt','utf8'),/STATION 3.*ROVER ROUTE/);
 assert.match(fs.readFileSync(dir+'/classroom-inventory.csv','utf8'),/Unpowered chassis or paper token/);
 const parity=require('./check-classroom-sketches.cjs')(dir);assert.deepEqual(parity.switchRows,[{input:0,output:1},{input:1,output:0}]);assert.deepEqual(parity.rangeRows.map(r=>r.display),['No echo','0.0 cm','25.0 cm','60.0 cm','205.8 cm','No echo']);console.log('Actual built guide downloads compile and match reference outputs',width);
 await p.waitForFunction(()=>window.__classroomWorkshop?.root?.parent);assert.equal(await p.getByText('PRIVATE 3D WORKSHOP',{exact:false}).count(),0);
 let placed=0;for(const id of['switch','range','route']){await p.getByRole('button',{name:'Place: '+id+' station',exact:true}).click();await p.waitForFunction(n=>window.__classroomWorkshop.state.fitted.length===n&&!window.__classroomWorkshop.state.motion,++placed);}
 for(const[station,tab]of[['switch','1 · Switch & LED'],['range','2 · Measure distance']]){
  await p.getByRole('button',{name:tab,exact:true}).click();
  for(let step=0;step<9;step++){const count=await p.evaluate(()=>window.__classroomWorkshop.state.assembled.length);await p.getByRole('button',{name:/^Fit: /}).click();await p.waitForFunction(n=>window.__classroomWorkshop.state.assembled.length===n&&!window.__classroomWorkshop.state.motion,count+1);}
  await p.getByRole('button',{name:'Connect USB: '+station+' station',exact:true}).click();await p.waitForFunction(id=>window.__classroomWorkshop.state.powered.includes(id)&&!window.__classroomWorkshop.state.motion,station);
 }
 async function motion(){await p.waitForFunction(()=>!!window.__classroomWorkshop.state.motion);await p.waitForFunction(()=>!window.__classroomWorkshop.state.motion);}
 await p.getByRole('button',{name:'1 · Switch & LED',exact:true}).click();await p.getByRole('button',{name:'Press switch',exact:true}).click();await motion();
 assert.ok(await p.evaluate(()=>window.__classroomWorkshop.root.getObjectByName('class-led-body').material.emissiveIntensity>0));
 await p.getByRole('button',{name:'Release switch',exact:true}).click();await motion();assert.equal(await p.evaluate(()=>window.__classroomWorkshop.root.getObjectByName('class-led-body').material.emissiveIntensity),0);
 // Inspect an actual model surface using its built mesh and camera, without importing source helpers.
 const canvas=p.locator('canvas');await canvas.scrollIntoViewIfNeeded();
 const point=await p.evaluate(()=>{const s=window.__classroomWorkshop,part=s.root.getObjectByName('class-led-body'),V=s.camera.position.constructor,world=part.getWorldPosition(new V());for(const direction of[[.02,.08,.12],[-.08,.1,.12],[.08,.1,.12],[0,.16,0],[0,.03,.15]]){s.controls.target.copy(world);s.camera.position.copy(world).add(new V(...direction));s.controls.update();s.camera.updateMatrixWorld(true);s.camera.updateProjectionMatrix();const q=world.clone().project(s.camera);s.raycaster.setFromCamera({x:q.x,y:q.y},s.camera);const hit=s.raycaster.intersectObject(s.root,true)[0];let owner=hit?.object;while(owner&&!owner.userData.partId)owner=owner.parent;if(owner?.userData.partId==='class-led'){const visible=hit.point.clone().project(s.camera);return{x:(visible.x+1)*s.size.width/2,y:(1-visible.y)*s.size.height/2};}}throw Error('No first-hit LED surface from inspection cameras');});
 const rect=await canvas.boundingBox();await p.mouse.click(rect.x+point.x,rect.y+point.y);await p.waitForFunction(()=>window.__classroomWorkshop.selected==='class-led');assert.equal(await p.evaluate(()=>window.__classroomWorkshop.root.getObjectByName('class-led-body').material.color.getHexString()),'c4a2ff');await p.locator('.crane-surface-label').filter({hasText:'Red LED'}).waitFor({state:'visible'});

 await p.getByRole('button',{name:'2 · Measure distance',exact:true}).click();
 for(const cm of[25,60]){await p.getByRole('button',{name:'Move target to '+cm+' cm',exact:true}).click();await motion();await p.getByRole('button',{name:'Send trigger and measure',exact:true}).click();await motion();assert.equal(await p.evaluate(()=>window.__classroomWorkshop.state.readings.at(-1).display),cm+'.0 cm');}
 await p.getByRole('button',{name:'Turn target edge-on',exact:true}).click();await motion();assert.equal(await p.evaluate(()=>window.__classroomWorkshop.root.getObjectByName('class-target-placement').rotation.y),Math.PI/2);
 await p.getByRole('button',{name:'Send trigger and measure',exact:true}).click();await motion();assert.equal(await p.evaluate(()=>window.__classroomWorkshop.state.readings.at(-1).display),'No echo');
 await p.getByRole('button',{name:'Face target toward sensor',exact:true}).click();await motion();
 await p.getByRole('button',{name:'3 · Manual route',exact:true}).click();
 for(const name of['Turn right','Move forward one square','Move forward one square','Turn left','Move forward one square','Move forward one square','Move forward one square']){await p.getByRole('button',{name,exact:true}).click();await motion();}
 assert.equal(await p.evaluate(()=>window.__classroomWorkshop.state.routeCompleted),true);
 await p.getByRole('button',{name:'2 · Measure distance',exact:true}).click();await p.locator('#class-prediction').fill('The farther card takes longer.');
 const event=p.waitForEvent('download');await p.getByRole('button',{name:'Download observations and notes',exact:true}).click();await(await event).saveAs(dir+'/observations.json');const report=JSON.parse(fs.readFileSync(dir+'/observations.json','utf8'));assert.deepEqual(report.completed,{switch:true,range:true,route:true});assert.equal(report.assembly.completedSteps.length,18);assert.equal(report.notes.range.prediction,'The farther card takes longer.');
 await p.locator('.gp-stages a').nth(3).click();await p.locator('canvas').waitFor({state:'detached'});await p.locator('.gp-stages a').nth(5).click();await p.waitForFunction(()=>window.__classroomWorkshop?.root?.parent&&window.__classroomWorkshop.state.assembled.length===18);assert.equal(await p.locator('#class-prediction').inputValue(),'The farther card takes longer.');
 await p.getByRole('button',{name:'Range contacts',exact:true}).click();await p.locator('.classbench-scene').screenshot({path:dir+'/range-circuit.png'});
 await p.getByRole('button',{name:'Whole classroom',exact:true}).click();await p.locator('.classroom-workshop').screenshot({path:dir+'/workshop.png'});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);console.log('Built six-stage classroom workflow, actual LED click/highlight, all activities, downloads and route return PASS',width);
 }finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))]);}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
