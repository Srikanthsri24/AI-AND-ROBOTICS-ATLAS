const assert = require('node:assert/strict');
const {chromium} = require('playwright');
// The parked plug must have a real support; the support must not penetrate
// another component. Same-owner bracket joints are its own solid assembly.
(async () => {
 const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try {
  const page = await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/greenhouse-receiver-transition.html');
  await page.waitForFunction(()=>!!window.__greenhouseLesson,{},{timeout:120000});
  const proof = await page.evaluate(async()=>{
   const r=window.__greenhouseLesson.root;
   const {Box3}=await import('/node_modules/three/build/three.module.js');
   const {floodOwner,floodVisible}=await import('/src/data/flood-surface.ts');
   const {roverConnectorMeshesIntersect:hit}=await import('/src/modules/rover-connector-intersection.ts');
   r.updateWorldMatrix(true,true);
   const support=[],others=[];
   r.traverse(m=>{if(!m.isMesh||m.text!==undefined||!floodVisible(m))return;const item={mesh:m,box:new Box3().setFromObject(m,true)};(floodOwner(m)==='greenhouse-soil-plug-rest'?support:others).push(item);});
   if(support.length!==4)throw Error('Expected wall plate, arm and two open guide prongs');
   let pairs=0;
   for(const a of support)for(const b of others){pairs++;if(a.box.intersectsBox(b.box)&&hit(a.mesh,b.mesh))return{hit:{part:floodOwner(a.mesh),obstacle:floodOwner(b.mesh)},pairs};}
   const plug=r.getObjectByName('greenhouse-soil-plug-placement'),body=new Box3().setFromObject(r.getObjectByName('greenhouse-soil-plug'),true),arm=support[1].box;
   return{hit:null,pairs,body:body.min.toArray().concat(body.max.toArray()),arm:arm.min.toArray().concat(arm.max.toArray()),rotationY:plug.rotation.y,gap:body.min.y-arm.max.y,overlapX:Math.min(body.max.x,arm.max.x)-Math.max(body.min.x,arm.min.x),overlapZ:Math.min(body.max.z,arm.max.z)-Math.max(body.min.z,arm.min.z)};
  });
  assert.equal(proof.hit,null,JSON.stringify(proof));assert.ok(Math.abs(proof.gap)<1e-6,JSON.stringify(proof));assert.ok(proof.overlapX>0&&proof.overlapZ>0);assert.ok(Math.abs(proof.rotationY+Math.PI/2)<1e-10);assert.deepEqual(errors,[]);
  console.log('ACTUAL WALL CRADLE / FULL HARDWARE CLEARANCE / HOUSING SUPPORT PASS',JSON.stringify(proof));
  const point=await page.evaluate(async()=>{
   const p=window.__greenhouseLesson,{Box3,Vector3}=await import('/node_modules/three/build/three.module.js'),{inspectCraneSurface}=await import('/src/modules/crane-inspection.ts'),{floodAnchorWorld}=await import('/src/data/flood-surface.ts'),box=new Box3().setFromObject(p.root.getObjectByName('greenhouse-soil-plug-rest'),true),anchor=inspectCraneSurface(p.root,p.camera,p.controls,'greenhouse-soil-plug-rest',box.getCenter(new Vector3()),Math.max(.3,box.getSize(new Vector3()).length()*1.8),p.size.width,p.size.height,[[1,.3,1],[0,.5,1],[-1,.3,1]]);
   if(!anchor)return null;const q=floodAnchorWorld(anchor).project(p.camera);return{x:(q.x+1)*p.size.width/2,y:(1-q.y)*p.size.height/2};
  });
  assert.ok(point,'Cradle must expose a selectable actual surface');await page.locator('canvas').scrollIntoViewIfNeeded();const rectangle=await page.locator('canvas').boundingBox();await page.mouse.click(rectangle.x+point.x,rectangle.y+point.y);await page.waitForFunction(()=>window.__greenhouseLesson.selected==='greenhouse-soil-plug-rest',{},{timeout:120000});
  assert.ok(await page.locator('.gh-lesson-selected').innerText().then(text=>text.includes('Disconnected probe-plug cradle')&&text.includes('never pull the individual wires')));
  assert.ok(await page.evaluate(()=>{let lit=false;window.__greenhouseLesson.root.getObjectByName('greenhouse-soil-plug-rest').traverse(m=>{if(m.isMesh&&m.material.color?.getHexString()==='c4a2ff')lit=true;});return lit;}));
  await page.locator('.crane-surface-label').filter({hasText:'Disconnected probe-plug cradle'}).waitFor({state:'visible',timeout:120000});
  assert.equal(await page.evaluate(async()=>{const{floodOwner}=await import('/src/data/flood-surface.ts');return floodOwner(window.__greenhouseLesson.anchor?.object??null);}), 'greenhouse-soil-plug-rest');
  await page.screenshot({path:'/tmp/atlas-greenhouse-soil-plug-cradle.png',fullPage:true});console.log('ACTUAL CRADLE SURFACE CLICK / MATERIAL HIGHLIGHT / SURFACE LABEL / CONNECTION EXPLANATION PASS');

 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
