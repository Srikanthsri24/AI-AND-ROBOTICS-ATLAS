const assert=require('node:assert/strict'),pick=require('./ble-arm-assembly-pick.cjs');
module.exports=async function verifyControllers(page,width){
 const button=name=>page.getByRole('button',{name,exact:true});
 await button('Continue to controller mounting').click();await page.waitForFunction(()=>window.__bleArmAssemblyFlow.flow.phase==='boards');
 assert.equal(await page.evaluate(()=>window.__bleArmAssemblyFlow.flow.boards.completed.length),0);assert.equal(await page.locator('.baf-fit-list li').count(),12);
 let count=0;
 for(const board of['uno','pca','radio']){
  const title={uno:'Arduino Uno R3',pca:'PCA9685 PWM driver',radio:'Bluefruit LE UART'}[board],part={uno:'ble-arm-uno-pcb',pca:'ra-pca-board',radio:'ble-arm-radio-pcb'}[board];
  for(const kind of['spacers','board','fasteners','nuts']){
   await button('Fit this part').click();
   if(kind==='nuts'){
    await page.waitForFunction(()=>window.__bleArmAssemblyFlow.flow.boards.progress>=.2);await button('Pause animation').click();await page.locator('.baf-canvas').scrollIntoViewIfNeeded();await page.waitForTimeout(150);
    assert(await pick(page,'ble-arm-'+board+'-nuts'),'Retaining nuts must be visible from below during fitting '+board);await button('Resume animation').click();console.log('Actual underside nut animation visible PASS '+width+' '+board);
   }
   if(kind==='board'){
    await page.waitForFunction(()=>window.__bleArmAssemblyFlow.flow.boards.progress>=.2);await button('Pause animation').click();await page.waitForTimeout(150);
    const snapshot=()=>page.evaluate(board=>{const s=window.__bleArmAssemblyFlow;s.scene.updateMatrixWorld(true);return{progress:s.flow.boards.progress,y:s.scene.getObjectByName('ble-mounting-'+board).matrixWorld.elements[13]};},board);
    const held=await snapshot();assert(held.progress>0&&held.progress<1&&held.y>3);await page.waitForTimeout(250);assert.deepEqual(await snapshot(),held);await button('Resume animation').click();
   }
   await page.waitForFunction(n=>window.__bleArmAssemblyFlow.flow.boards.completed.length===n,++count);await page.waitForTimeout(100);
   if(kind==='board'){
    const bore=await page.evaluate(async({board,part})=>{
     const{Vector3,Raycaster,Box3}=await import('/node_modules/.vite/deps/three.js'),d=await import('/src/data/ble-arm-board-assembly.ts'),s=window.__bleArmAssemblyFlow;
     s.scene.updateMatrixWorld(true);let pcb;s.scene.traverse(o=>{if(!pcb&&o.userData.partId===part)pcb=o;});if(!pcb)throw Error('No actual PCB '+part);
     const ray=new Raycaster(),hits=(x,z)=>{ray.set(new Vector3(x,80,z),new Vector3(0,-1,0));return ray.intersectObject(pcb,true).filter(h=>{for(let p=h.object;p;p=p.parent)if(!p.visible||'text'in p)return false;return true;});};
     const points=d.bleArmBoardMounts.filter(p=>p.board===board);for(const p of points){if(hits(p.x,p.z).length)throw Error('PCB mounting bore blocked '+board+' '+JSON.stringify(p));if(!Array.from({length:8},(_,i)=>hits(p.x+2*Math.cos(i*Math.PI/4),p.z+2*Math.sin(i*Math.PI/4)).length).some(Boolean))throw Error('No neighboring solid PCB control '+board);}
     const bounds=new Box3();s.scene.getObjectByName('ble-mounting-'+board).traverse(o=>{if(!o.isMesh||'text'in o)return;o.geometry.computeBoundingBox();bounds.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));});
     return{holes:points.length,underside:bounds.min.y};
    },{board,part});assert.equal(bore.holes,board==='radio'?2:4);assert(bore.underside>.05,'Board underside intersects fixture '+board+' '+bore.underside);console.log('Actual open PCB bores, solid controls and underside clearance PASS '+width+' '+board+' '+JSON.stringify(bore));
   }
  }
  const stack=await page.evaluate(async board=>{
   const{Box3}=await import('/node_modules/.vite/deps/three.js'),d=await import('/src/data/ble-arm-board-assembly.ts'),s=window.__bleArmAssemblyFlow;s.scene.updateMatrixWorld(true);
   const bounds=id=>{const node=s.scene.getObjectByName(id);if(!node)throw Error('Missing actual mount '+id);return new Box3().setFromObject(node);};
   const points=d.bleArmBoardMounts.filter(p=>p.board===board);for(let i=0;i<points.length;i++){
    const spacer=bounds(`ble-arm-${board}-spacers-spacer-${i}`),washer=bounds(`ble-arm-${board}-fasteners-washer-${i}`),nut=bounds(`ble-arm-${board}-nuts-nut-${i}`),screw=bounds(`ble-arm-${board}-fasteners-screw-${i}`);
    if(Math.abs(spacer.min.y)>1e-5||Math.abs(spacer.max.y-2.2)>1e-4||Math.abs(washer.min.y-3.8)>1e-4||Math.abs(nut.max.y+6)>1e-4||screw.min.y>=nut.min.y-.5||screw.max.y<=washer.max.y)throw Error('Mounting stack contact mismatch '+board+' '+i);
    if(Math.abs((spacer.min.x+spacer.max.x)/2-points[i].x)>1e-4||Math.abs((nut.min.z+nut.max.z)/2-points[i].z)>1e-4)throw Error('Mount axis mismatch '+board+' '+i);
   }return points.length;
  },board);assert.equal(stack,board==='radio'?2:4);
  await button('Review '+title+' · retain underneath').click();await page.locator('.baf-canvas').scrollIntoViewIfNeeded();await page.evaluate(part=>window.__bleArmAssemblyFlow.frame(part),part);await page.waitForTimeout(150);
  const color=()=>page.evaluate(part=>{let target;window.__bleArmAssemblyFlow.scene.traverse(o=>{if(!target&&o.userData.partId===part)target=o;});let color;target.traverse(o=>{if(!color&&o.isMesh&&o.geometry.type==='ExtrudeGeometry'&&o.material?.color)color=o.material.color.getHexString();});return color;},part);
  const before=await color(),at=await pick(page,part);assert(at,'No exposed actual PCB '+part);await page.mouse.click(at.x,at.y);await page.waitForFunction(part=>window.__bleArmAssemblyFlow.selected===part,part);assert.notEqual(await color(),before,'PCB surface did not highlight');assert((await page.locator('.baf-inspector p').innerText()).length>60);assert.equal(await page.evaluate(()=>window.__bleArmAssemblyFlow.flow.boards.completed.length),count);console.log('Actual retained stack, PCB click/highlight/description and read-only review PASS '+width+' '+board);
 }
 await page.waitForFunction(()=>window.__bleArmAssemblyFlow.flow.boards.completed.length===12);await page.getByRole('heading',{name:'Your controllers are mounted',exact:true}).waitFor();
 await button('Show controllers').click();await page.locator('.baf-canvas').scrollIntoViewIfNeeded();await page.waitForTimeout(200);await page.screenshot({path:`/tmp/ble-arm-controllers-${width}.png`,fullPage:width===1300});
 assert(await page.evaluate(()=>{const s=window.__bleArmAssemblyFlow;return!s.flow.service.bench.host&&!s.flow.service.bench.servo&&s.flow.assembly.completed.length===43;}));
 console.log('All twelve controller fittings completed with both sources off PASS '+width);
};
