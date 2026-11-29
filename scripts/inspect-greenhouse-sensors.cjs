const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message);});
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/greenhouse-sensors.html');await page.waitForFunction(()=>!!window.__greenhouseSensor,{},{timeout:60000});
 const inventory=await page.evaluate(async()=>(await import('/src/data/greenhouse-sensors.ts')).greenhouseSensorParts);let picked=0;
 for(const mode of ['soil','temperature']){
  if(mode==='temperature'){await page.getByRole('button',{name:'Inspect TMP36',exact:true}).click();await page.waitForFunction(()=>window.__greenhouseSensor.mode==='temperature');}
  await page.waitForFunction(()=>{let ready=true;window.__greenhouseSensor.root.traverse(o=>{if('text'in o&&!o.textRenderInfo)ready=false;});return ready;});
  const expected=inventory.filter(p=>p.id.startsWith(mode==='soil'?'greenhouse-soil-':'greenhouse-tmp36-'));
  const actual=await page.evaluate(()=>{const ids=[];window.__greenhouseSensor.root.traverse(o=>{if(o.userData.partId)ids.push(o.userData.partId);});return ids;});assert.deepEqual([...actual].sort(),expected.map(p=>p.id).sort());
  const physical=await page.evaluate(async mode=>{
   const {Box3,Raycaster,Vector3}=await import('/node_modules/three/build/three.module.js'),d=await import('/src/data/greenhouse-sensors.ts'),root=window.__greenhouseSensor.root;root.updateWorldMatrix(true,true);
   const metalBox=id=>{const box=new Box3();root.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.material.metalness>.6)box.expandByObject(o,true);});return box;};
   if(mode==='soil'){
    const point=(x,y,z)=>root.localToWorld(new Vector3(x,y,z)),ray=(id,x)=>new Raycaster(point(x,93,30),new Vector3(0,0,-1)).intersectObject(root.getObjectByName(id),true).filter(h=>!('text'in h.object)).length;
    const holes=d.greenhouseSoilPins.map(p=>[ray('greenhouse-soil-pcb',p.x),ray('greenhouse-soil-connector',p.x)]),boxes=d.greenhouseSoilPins.map(p=>metalBox('greenhouse-soil-pin-'+p.id));
    return{holes,separate:boxes.every((a,i)=>boxes.slice(i+1).every(b=>!a.intersectsBox(b)))};
   }
   const box=new Box3();root.getObjectByName('greenhouse-tmp36-body').traverse(o=>{if(o.isMesh&&!('text'in o))box.expandByObject(o,true);});const a=root.worldToLocal(box.min.clone()),b=root.worldToLocal(box.max.clone()),boxes=d.greenhouseTmp36Pins.map(p=>metalBox('greenhouse-tmp36-pin-'+p.pin));
   return{width:b.x-a.x,height:b.y-a.y,depth:b.z-a.z,separate:boxes.every((a,i)=>boxes.slice(i+1).every(b=>!a.intersectsBox(b))),centres:boxes.map(b=>root.worldToLocal(b.getCenter(new Vector3())).x)};
  },mode);
  if(mode==='soil')assert.ok(physical.holes.every(row=>row.every(n=>n===0)),'Three matching PCB and header-floor bores');else{assert.ok(physical.width>=4.32&&physical.width<=5.33&&physical.height>=4.45&&physical.height<=5.21&&physical.depth>=3.18&&physical.depth<=4.19,JSON.stringify(physical));for(const [i,x]of[-1.27,0,1.27].entries())assert.ok(Math.abs(physical.centres[i]-x)<1e-6);}
  assert.equal(physical.separate,true);console.log('ACTUAL SENSOR ENVELOPE / CONTACT ISOLATION PASS',mode,physical);
  await page.screenshot({path:'/tmp/atlas-greenhouse-'+mode+'-overview.png'});
  for(const {id,label}of expected){const q=await page.evaluate(id=>window.__greenhouseSensor.focus(id),id);assert.ok(q,'Exposed actual part '+id);const c=await page.locator('canvas').boundingBox();await page.mouse.click(c.x+q.x,c.y+q.y);await page.waitForFunction(id=>window.__greenhouseSensor.selected===id,id);await page.locator('.crane-surface-label').waitFor();assert.equal(await page.getByRole('heading',{level:2}).innerText(),label);await page.waitForFunction(id=>{let highlighted=false;window.__greenhouseSensor.root.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.material.color?.getHexString()==='c4a2ff')highlighted=true;});return highlighted;},id);picked++;console.log('ACTUAL SENSOR PART / HIGHLIGHT / LABEL PASS',id);}
 }
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'/tmp/atlas-greenhouse-sensor-phone.png',fullPage:true});assert.deepEqual(errors,[]);assert.equal(picked,26);console.log('ALL 26 SENSOR PARTS / REAL PICKING / HOLLOW CONNECTOR / ISOLATED LEADS / DESKTOP-PHONE PASS');
 }finally{await browser.close();}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1);});
