const assert=require('node:assert/strict'),{chromium}=require('playwright');
const cameraOnly=process.env.PARKING_FIT_CAMERA_ONLY==='1';
const fixture='http://127.0.0.1:5190/scripts/fixtures/parking-preview.html';
async function checkPose(page){return page.evaluate(async()=>{
  const{Vector3,Box3}=await import('/node_modules/.vite/deps/three.js'),{parkingFitContacts,parkingFitMotions}=await import('/src/data/self-parking-fit-practice.ts'),{parkingPortAt,parkingHarnessConnections}=await import('/src/data/self-parking-wiring.ts');
  const s=window.__parkingPreview,state=s.fitting,item=parkingFitContacts[state.contact],root=s.find(item.id).children[0].children[0],body=s.scene.getObjectByName('parking-preview-car');
  s.scene.updateMatrixWorld(true);const actual=body.worldToLocal(root.getWorldPosition(new Vector3())),expected=new Vector3(...parkingPortAt(item.port,state.withdrawal));
  const box=new Box3().setFromObject(s.find(item.id)),corners=[];for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])corners.push(new Vector3(x,y,z).project(s.camera));
  const rect=s.gl.domElement.getBoundingClientRect(),label=document.querySelector('.parking-fitting-label')?.getBoundingClientRect(),part={left:Math.min(...corners.map(p=>rect.x+(p.x+1)*rect.width/2)),right:Math.max(...corners.map(p=>rect.x+(p.x+1)*rect.width/2)),top:Math.min(...corners.map(p=>rect.y+(1-p.y)*rect.height/2)),bottom:Math.max(...corners.map(p=>rect.y+(1-p.y)*rect.height/2))},labelClear=!!label&&label.width>0&&(label.right<=part.left||label.left>=part.right||label.bottom<=part.top||label.top>=part.bottom);
  return{labelClear,inFrame:corners.every(p=>Math.abs(p.x)<.98&&Math.abs(p.y)<.98&&p.z<1),state,id:item.id,error:actual.distanceTo(expected),actual:actual.toArray(),now:s.world.now,pose:s.world.pose,powered:s.world.powered,settings:s.settings,closed:Object.values(parkingHarnessConnections(parkingFitMotions(state))).filter(Boolean).length};
});}
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
  for(const width of[1300,390]){
    const p=await browser.newPage({viewport:{width,height:1100}}),errors=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>errors.push(e.stack));
    await p.goto(fixture);await p.waitForFunction(()=>window.__parkingPreview?.controls);await p.getByRole('button',{name:'Start connector fitting',exact:true}).click();
    await p.waitForFunction(()=>window.__parkingPreview.fitting.active&&!window.__parkingPreview.settings.logicPower);
    const ids=['parking-wire-5v-feed-from','parking-wire-side-echo-to','parking-wire-driver-ground-to','parking-wire-rear-gnd-to'];
    for(const id of ids){
      const index=await p.evaluate(async id=>(await import('/src/data/self-parking-fit-practice.ts')).parkingFitContacts.findIndex(p=>p.id===id),id);
      await p.getByLabel('Fitting contact',{exact:true}).selectOption(String(index));await p.getByRole('button',{name:'Withdraw connector',exact:true}).waitFor({state:'visible'});
      await p.waitForFunction(()=>!document.querySelector('.parking-fitting .parking-actions button').disabled);
      const before=await checkPose(p);assert.equal(before.state.withdrawal,0);assert(before.error<1e-6);assert(before.inFrame,id+' seated plug clipped');assert(before.labelClear,id+' caption covers seated part');const start=Date.now();await p.getByRole('button',{name:'Withdraw connector',exact:true}).click();
      const samples=[];while(Date.now()-start<60000){const pose=await checkPose(p);assert(pose.error<1e-5,id+' actual plug transform');assert(pose.inFrame,id+' moving plug clipped');assert(pose.labelClear,id+' caption covers moving part');assert.equal(pose.settings.logicPower,false);assert.equal(pose.settings.motorPower,false);assert.equal(pose.powered,false);assert.deepEqual(pose.pose,before.pose);samples.push(pose.state.withdrawal);if(pose.state.withdrawal===6)break;await p.waitForTimeout(25);}
      assert.equal(samples.at(-1),6);assert(samples.some(n=>n>0&&n<6),id+' missing intermediate animation');
      assert.equal((await checkPose(p)).closed,31);assert(await p.getByRole('button',{name:'Logic source on',exact:true}).isDisabled());assert(await p.getByRole('button',{name:'Motor source on',exact:true}).isDisabled());assert(await p.getByRole('button',{name:'Next contact',exact:true}).isDisabled());assert(await p.getByRole('button',{name:'Finish fitting practice',exact:true}).isDisabled());
      const r=await p.locator('.parking-preview-scene').boundingBox();assert(r&&r.y>=0&&r.y+r.height<=1100,'Live model not visible while fitting');assert.equal(await p.locator('.tracker-live-label').innerText(),await p.getByLabel('Parking part',{exact:true}).locator('option:checked').innerText());
      if(id===ids.at(-1)){
        await p.screenshot({path:`/tmp/parking-fitting-open-${width}.png`,fullPage:false});await p.reload();await p.waitForFunction(()=>window.__parkingPreview?.fitting?.withdrawal===6);const restored=await checkPose(p);assert(restored.state.active);assert.equal(restored.id,id);assert.equal(restored.settings.logicPower,false);assert(restored.error<1e-5);assert(restored.inFrame,id+' restored plug clipped');await p.waitForFunction(()=>document.querySelector('.parking-fitting-label')?.offsetWidth>0);assert((await checkPose(p)).labelClear,id+' restored caption covers part');
      }
      await p.getByRole('button',{name:'Fit connector',exact:true}).click();await p.waitForFunction(()=>window.__parkingPreview.fitting.withdrawal===0);assert.equal((await checkPose(p)).closed,32);console.log('Actual reversible connector motion, power lock and seating PASS',width,id,samples.length);
    }
    await p.getByRole('button',{name:'Finish fitting practice',exact:true}).click();await p.waitForFunction(()=>!window.__parkingPreview.fitting.active);
    assert(!await p.getByRole('button',{name:'Logic source on',exact:true}).isDisabled());if(cameraOnly){assert.deepEqual(errors,[]);assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));console.log('Fitting envelope camera, restore and power admission PASS',width);await p.close();continue;}await p.getByRole('button',{name:'Logic source on',exact:true}).click();await p.getByRole('button',{name:'Follow car',exact:true}).click();await p.waitForFunction(()=>window.__parkingPreview.world.controller.range.every(n=>n>=0));await p.getByRole('button',{name:'Motor source on',exact:true}).click();await p.getByRole('button',{name:'Press start / stop',exact:true}).click();
    await p.waitForFunction(()=>window.__parkingPreview.world.controller.lines.at(-1)==='Parked');assert(await p.evaluate(()=>window.__parkingPreview.insideBay));assert.deepEqual(errors,[]);assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));await p.locator('.parking-preview-scene').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/parking-after-fitting-${width}.png`,fullPage:false});console.log('Checkpoint restore, complete fitting, power admission and actual contained parking PASS',width);await p.close();
  }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
