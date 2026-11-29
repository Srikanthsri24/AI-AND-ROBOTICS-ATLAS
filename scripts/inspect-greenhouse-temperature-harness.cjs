const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/greenhouse-temperature-harness.html'+(process.argv.includes('--loom')?'?loom=1':''));
  await page.waitForFunction(()=>!!window.__greenhouseTemperatureHarness,{},{timeout:60000});
  await page.waitForFunction(()=>{let ready=true;window.__greenhouseTemperatureHarness.root.traverse(o=>{if('text'in o&&!o.textRenderInfo)ready=false;});return ready;});
  await page.screenshot({path:'/tmp/atlas-greenhouse-temperature-harness-overview.png'});
  await page.evaluate(async()=>{
   const {Box3,Vector3,Matrix4}=await import('/node_modules/three/build/three.module.js');
   const {roverConnectorMeshesIntersect:intersects}=await import('/src/modules/rover-connector-intersection.ts');
   const {floodVisible,floodOwner}=await import('/src/data/flood-surface.ts');
   const {greenhouseTemperatureHarnessPose:pose,greenhouseTemperatureHarnessContacts:contacts}=await import('/src/data/greenhouse-temperature-harness.ts');const {greenhouseLoomCutLength}=await import('/src/data/greenhouse-loom-routing.ts');
   const r=window.__greenhouseTemperatureHarness.root;
   const mesh=(id,filter)=>{let found=null;r.getObjectByName(id).traverse(o=>{if(o.isMesh&&filter(o))found=o;});if(!found)throw Error('Missing physical mesh '+id);return found;};
   const bounds=m=>{const box=new Box3().setFromObject(m,true);return {min:r.worldToLocal(box.min.clone()),max:r.worldToLocal(box.max.clone())};};
   const fixed=[];
   for(const name of ['greenhouse-complete-bench','greenhouse-soil-harness',...(r.getObjectByName('greenhouse-cable-loom')?['greenhouse-cable-loom']:[])])r.getObjectByName(name).traverse(m=>{
    if(m.isMesh&&floodVisible(m)&&m.text===undefined&&!(floodOwner(m)??'').includes('water'))fixed.push({mesh:m,box:new Box3().setFromObject(m,true),matrix:m.matrixWorld.clone(),geometry:m.geometry,version:m.geometry.attributes.position.version,parent:m.parent});
   });
   window.__temperatureHarnessPhysical=(checkEnvironment=true)=>{
    r.updateWorldMatrix(true,true);
    if(checkEnvironment)for(const s of fixed)if(s.mesh.parent!==s.parent||s.mesh.geometry!==s.geometry||s.geometry.attributes.position.version!==s.version||!s.mesh.matrixWorld.equals(s.matrix))throw Error('Fixed geometry changed during temperature fitting: '+floodOwner(s.mesh)+' '+s.mesh.geometry.type+' '+JSON.stringify({parent:s.mesh.parent!==s.parent,geometry:s.mesh.geometry!==s.geometry,position:s.geometry.attributes.position.version!==s.version,matrix:!s.mesh.matrixWorld.equals(s.matrix)}));
    const state=pose(window.__greenhouseTemperatureHarness.cursor),expected=contacts(state),result=[],hits=[],grommet=[];
    r.getObjectByName('greenhouse-temperature-grommet').traverse(m=>{if(m.isMesh)grommet.push({mesh:m,box:new Box3().setFromObject(m,true)});});
    for(const id of ['ground','power','signal']){
     const end=mesh('greenhouse-temperature-end-'+id,o=>o.geometry.type==='BoxGeometry'&&o.geometry.parameters.height===8),endBox=bounds(end);
     let target;
     if(id==='signal')target=bounds(mesh('greenhouse-ethernet-socket-A1',o=>o.geometry.type==='BoxGeometry'&&o.geometry.parameters.height===6.9));
     else{
      const column=id==='ground'?5:2;let springs;r.getObjectByName('greenhouse-breadboard').traverse(o=>{if(o.isInstancedMesh&&o.geometry.parameters.height===.065)springs=o;});
      const matrix=new Matrix4();springs.getMatrixAt((column*2*5+2)*2,matrix);matrix.premultiply(springs.matrixWorld);springs.geometry.computeBoundingBox();const box=springs.geometry.boundingBox.clone().applyMatrix4(matrix);target={min:r.worldToLocal(box.min.clone()),max:r.worldToLocal(box.max.clone())};
     }
     const overlap=Math.max(0,Math.min(endBox.max.y,target.max.y)-Math.max(endBox.min.y,target.min.y));
     const cable=mesh('greenhouse-temperature-lead-'+id,o=>o.geometry.parameters.radius===.3),core=mesh('greenhouse-temperature-lead-'+id,o=>o.geometry.parameters.radius===.1275),geometry=cable.geometry,p=geometry.attributes.position,n=geometry.parameters.radialSegments,centres=[];
     for(let i=0;i<=geometry.parameters.tubularSegments;i++){const v=new Vector3();for(let k=0;k<n;k++)v.add(new Vector3().fromBufferAttribute(p,i*(n+1)+k));centres.push(v.divideScalar(n));}
     let length=0;for(let i=1;i<centres.length;i++)length+=centres[i].distanceTo(centres[i-1]);
     const ring=index=>{const g=core.geometry,p=g.attributes.position,n=g.parameters.radialSegments,v=new Vector3();for(let k=0;k<n;k++)v.add(new Vector3().fromBufferAttribute(p,index*(n+1)+k));return r.worldToLocal(core.localToWorld(v.divideScalar(n)));};
     const jointCore=mesh('greenhouse-temperature-joint-'+id,o=>o.geometry.type==='CylinderGeometry'),jointPoint=r.worldToLocal(jointCore.localToWorld(new Vector3(0,-2,0))),endCore=mesh('greenhouse-temperature-end-'+id,o=>o.geometry.type==='BoxGeometry'&&o.geometry.parameters.height===6&&o.material.metalness>.5),endPoint=r.worldToLocal(endCore.localToWorld(new Vector3(0,3,0)));
     const cableBox=new Box3().setFromObject(cable,true);
     if(checkEnvironment)for(const s of [...fixed,...grommet])if(cableBox.intersectsBox(s.box)&&intersects(s.mesh,cable)){hits.push([id,floodOwner(s.mesh),s.mesh.geometry.type]);if(hits.length>=5)break;}
     result.push({id,expectedLength:window.__greenhouseTemperatureHarness.loom?greenhouseLoomCutLength('temperature',id):800,overlap,expected:expected.find(c=>c.channel===id),lateral:Math.min(endBox.max.x,target.max.x)-Math.max(endBox.min.x,target.min.x),grip:Math.min(endBox.max.z,target.max.z)-Math.max(endBox.min.z,target.min.z),length,jointError:ring(0).distanceTo(jointPoint),endError:ring(core.geometry.parameters.tubularSegments).distanceTo(endPoint)});
    }
    return {result,hits};
   };
   window.__temperaturePreparedJoints=()=>{
    const results=[];
    for(const [id,pin]of [['power',1],['signal',2],['ground',3]]){
     const lead=mesh('greenhouse-tmp36-pin-'+pin,o=>o.geometry.type==='BoxGeometry'),solder=mesh('greenhouse-temperature-joint-'+id,o=>o.geometry.type==='ExtrudeGeometry'),copper=mesh('greenhouse-temperature-joint-'+id,o=>o.geometry.type==='CylinderGeometry'),a=bounds(lead),b=bounds(solder),c=bounds(copper),otherHits=[];
     for(const [other,number]of [['power',1],['signal',2],['ground',3]])if(other!==id){const otherPin=mesh('greenhouse-tmp36-pin-'+number,o=>o.geometry.type==='BoxGeometry');for(const metal of [solder,copper])if(intersects(metal,otherPin))otherHits.push(other);}
     results.push({id,otherHits,pinJointOverlap:Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y),coreJointOverlap:Math.min(c.max.y,b.max.y)-Math.max(c.min.y,b.min.y),pinCoreGap:c.min.z-a.max.z,pinCentreX:(a.min.x+a.max.x)/2,coreCentreX:(c.min.x+c.max.x)/2});
    }
    return results;
   };
  });
  for(const joint of await page.evaluate(()=>window.__temperaturePreparedJoints())){
   assert.deepEqual(joint.otherHits,[]);assert.ok(joint.pinJointOverlap>2.29&&joint.coreJointOverlap>2.29,JSON.stringify(joint));assert.ok(Math.abs(joint.pinCoreGap-.005)<1e-5&&Math.abs(joint.pinCentreX-joint.coreCentreX)<1e-7,JSON.stringify(joint));
  }
  console.log('PREPARED SEPARATE PIN / CONDUCTOR / SOLDER JOINTS PASS');
  for(let i=0;i<=((process.argv.includes('--ui-only')||process.argv.includes('--showcase-only'))?-1:process.argv.includes('--initial-only')?0:12);i++){
   const cursor=i/4;await page.evaluate(c=>window.__greenhouseTemperatureHarness.apply(c),cursor);await page.waitForFunction(c=>window.__greenhouseTemperatureHarness.cursor===c,cursor);
   const physical=await page.evaluate(()=>window.__temperatureHarnessPhysical());assert.deepEqual(physical.hits,[],'Actual cable clearance at '+cursor+': '+JSON.stringify(physical.hits));
   for(const c of physical.result){assert.ok(Math.abs(c.overlap-c.expected.overlap)<1e-5&&c.lateral>0&&c.grip>0,JSON.stringify(c));assert.ok(Math.abs(c.length-c.expectedLength)<.2&&c.jointError<1e-5&&c.endError<1e-5,JSON.stringify(c));}
   console.log('ACTUAL TEMPERATURE CONTACTS / COPPER CONTINUITY / ROUTING / LENGTH PASS',cursor);
  }
  if(process.argv.includes('--initial-only')){assert.deepEqual(errors,[]);return;}
  if(process.argv.includes('--showcase-only')){await page.evaluate(()=>window.__greenhouseTemperatureHarness.apply(3));await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.cursor===3);}
  const allParts=await page.evaluate(async()=>window.__greenhouseTemperatureHarness.loom?window.__greenhouseTemperatureHarness.metadata.filter(p=>p.id.startsWith('greenhouse-temperature-')||p.id.startsWith('greenhouse-loom-')):(await import('/src/data/greenhouse-temperature-harness.ts')).greenhouseTemperatureHarnessParts),parts=process.argv.includes('--showcase-only')?allParts.filter(p=>['greenhouse-temperature-joint-power','greenhouse-temperature-sleeve-power','greenhouse-temperature-end-signal'].includes(p.id)):allParts;
  for(const {id,label}of parts){
   const inspect=id.startsWith('greenhouse-temperature-joint-');await page.evaluate(b=>window.__greenhouseTemperatureHarness.inspect(b),inspect);await page.waitForFunction(b=>window.__greenhouseTemperatureHarness.inspectJoints===b,inspect);
   const point=await page.evaluate(id=>window.__greenhouseTemperatureHarness.focus(id),id);assert.ok(point,'Visible actual part '+id);const canvas=await page.locator('canvas').boundingBox();await page.mouse.click(canvas.x+point.x,canvas.y+point.y);await page.waitForFunction(id=>window.__greenhouseTemperatureHarness.selected===id,id);await page.locator('.crane-surface-label').waitFor();assert.equal(await page.getByRole('heading',{level:3}).innerText(),label);
   assert.ok(await page.evaluate(id=>{let highlighted=false;window.__greenhouseTemperatureHarness.root.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.material.color?.getHexString()==='c4a2ff')highlighted=true;});return highlighted;},id));console.log('ACTUAL TEMPERATURE PICK / HIGHLIGHT / LABEL PASS',id);if(process.argv.includes('--showcase-only')){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await page.screenshot({path:'/tmp/atlas-'+id+'.png'});}
  }
  if(process.argv.includes('--showcase-only')){assert.deepEqual(errors,[]);return;}
  await page.evaluate(()=>{window.__greenhouseTemperatureHarness.inspect(false);window.__greenhouseTemperatureHarness.apply(2);});await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.cursor===2&&!window.__greenhouseTemperatureHarness.inspectJoints);
  const point=await page.evaluate(()=>window.__greenhouseTemperatureHarness.focus('greenhouse-temperature-end-signal')),canvas=await page.locator('canvas').boundingBox();await page.mouse.click(canvas.x+point.x,canvas.y+point.y);await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.selected==='greenhouse-temperature-end-signal');
  const before=await page.evaluate(async()=>{const{floodAnchorWorld}=await import('/src/data/flood-surface.ts');return floodAnchorWorld(window.__greenhouseTemperatureHarness.anchor).toArray();});
  await page.evaluate(()=>window.__greenhouseTemperatureHarness.apply(2.5));await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.cursor===2.5);
  const tracking=await page.evaluate(async()=>{const{floodAnchorWorld}=await import('/src/data/flood-surface.ts'),{Vector3}=await import('/node_modules/three/build/three.module.js'),s=window.__greenhouseTemperatureHarness,p=floodAnchorWorld(s.anchor);return {point:p.toArray(),error:p.distanceTo(s.scene.getObjectByName('crane-selected-surface').getWorldPosition(new Vector3()))};});assert.ok(Math.abs(tracking.point[1]-before[1]+.06)<1e-7&&tracking.error<1e-8);
  await page.getByRole('button',{name:'Close service pane',exact:true}).click();for(const name of ['Play fitting','Reset route'])assert.ok(await page.getByRole('button',{name,exact:true}).isDisabled());assert.ok(await page.getByRole('slider').isDisabled());await page.getByRole('button',{name:'Open service pane',exact:true}).click();await page.getByRole('button',{name:'Reset route',exact:true}).click();await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.cursor===0);
  const start=Date.now();await page.getByRole('button',{name:'Play fitting',exact:true}).click();await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.cursor===3&&!window.__greenhouseTemperatureHarness.playing,{},{timeout:120000});console.log('FULL THREE-ACTION TEMPERATURE PLAY / MOVING LABEL / PANE GUARDS PASS',{elapsedMs:Date.now()-start});
  const final=await page.evaluate(()=>window.__temperatureHarnessPhysical(false));for(const c of final.result)assert.ok(c.expected.seated&&c.overlap>(c.id==='signal'?6.29:2.99)&&c.jointError<1e-5&&c.endError<1e-5,'Final actual contact seating '+JSON.stringify(c));
  await page.getByRole('button',{name:'Reset route',exact:true}).click();await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.cursor===0);await page.getByRole('button',{name:'Play fitting',exact:true}).click();await page.waitForFunction(()=>window.__greenhouseTemperatureHarness.cursor>.3);await page.getByRole('button',{name:'Pause fitting',exact:true}).click();await page.waitForFunction(()=>!window.__greenhouseTemperatureHarness.playing);const held=await page.evaluate(()=>window.__greenhouseTemperatureHarness.cursor);await page.waitForTimeout(750);assert.equal(await page.evaluate(()=>window.__greenhouseTemperatureHarness.cursor),held);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'/tmp/atlas-greenhouse-temperature-harness-phone.png',fullPage:true});assert.deepEqual(errors,[]);console.log('TEMPERATURE HARNESS PARTS / CONTACTS / REPLAY / PAUSE / PHONE PASS');
 }finally{await Promise.race([browser.close(),new Promise((resolve,reject)=>setTimeout(()=>browser.isConnected()?reject(Error('Browser cleanup still connected')):resolve(),5000))]);}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1);});
