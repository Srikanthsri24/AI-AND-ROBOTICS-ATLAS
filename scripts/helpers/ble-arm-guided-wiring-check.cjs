const assert=require('node:assert/strict'),pick=require('./ble-arm-assembly-pick.cjs');
module.exports=async function verifyWiring(page,width,isolated=false){
 const button=name=>page.getByRole('button',{name,exact:true});if(!isolated)await button('Continue to final wiring').click();await page.waitForFunction(()=>window.__bleArmAssemblyFlow.flow.phase==='wiring');
 const start=await page.evaluate(()=>window.__bleArmAssemblyFlow.flow.wiring.completed.length);
 if(!start)assert(await page.evaluate(()=>{const s=window.__bleArmAssemblyFlow.flow.wiring;return !s.completed.length&&!s.bench.host&&!s.bench.servo&&s.bench.usbFit.every(v=>v===12)&&Object.values(s.bench.logicFit).every(v=>v.every(n=>n===12))&&s.bench.harness.male.every(v=>v===12);}));
 const fits=await page.evaluate(async()=>{const d=await import('/src/data/ble-arm-wiring.ts');return d.bleArmWireFits;});assert.equal(fits.length,76);
 for(let i=start;i<fits.length;i++){
  const fit=fits[i];await button(width===390?'3D view: Fit this part':'Fit this part').click();await page.waitForFunction(()=>window.__bleArmAssemblyFlow.flow.wiring.progress>=.1);await button('Pause animation').click();
  await page.locator('.baf-canvas').scrollIntoViewIfNeeded();assert(await page.evaluate(id=>{const w=window.__bleArmAssemblyFlow.flow.wiring;return w.active===id&&w.progress>0&&w.progress<1;},fit.id),'Pause must hold the active insertion '+fit.id);
  if(i===0){const state=()=>page.evaluate(()=>{const w=window.__bleArmAssemblyFlow.flow.wiring;return{progress:w.progress,offset:w.bench.logicFit['five-feed'][0]};});const before=await state();assert(before.progress>0&&before.progress<1&&before.offset>0&&before.offset<12);await page.waitForTimeout(250);assert.deepEqual(await state(),before);}
  // Probe the real approaching conductor while it is still visible. Once fully
  // seated, prepared metal correctly disappears inside the insulating splice.
  await page.evaluate(()=>window.__bleArmAssemblyFlow.frame('ble-arm-uno-pcb'));await page.waitForTimeout(80);const other=await pick(page,'ble-arm-uno-pcb');assert(other,'No exposed Uno review target');await page.mouse.click(other.x,other.y);await page.waitForFunction(()=>window.__bleArmAssemblyFlow.selected==='ble-arm-uno-pcb');
  await page.evaluate(id=>window.__bleArmAssemblyFlow.frame(id),fit.part);await page.waitForTimeout(80);const colors=()=>page.evaluate(id=>{const values=[];window.__bleArmAssemblyFlow.scene.traverse(o=>{if(o.userData.partId===id)o.traverse(m=>{if(m.material?.color)values.push(m.material.color.getHexString());});});return values;},fit.part);const unselected=await colors(),actual=await pick(page,fit.part);if(!actual)await page.screenshot({path:`/tmp/ble-arm-wiring-failed-${width}-${fit.id}.png`,fullPage:true});assert(actual,'No exposed approaching endpoint '+fit.id);await page.mouse.click(actual.x,actual.y);await page.waitForFunction(id=>window.__bleArmAssemblyFlow.selected===id,fit.part);assert((await page.locator('.baf-inspector p').innerText()).length>45);
  assert.notDeepEqual(await colors(),unselected,'Actual endpoint surface must highlight '+fit.id);
  if(i===0||fit.id==='power-positive-feed-0'||fit.id==='servo-5-signal'||i===fits.length-1)await page.screenshot({path:`/tmp/ble-arm-wiring-${width}-${i+1}.png`,fullPage:width===1300});
  await button('Resume animation').click();await page.waitForFunction(n=>window.__bleArmAssemblyFlow.flow.wiring.completed.length===n,i+1);
  assert(await page.evaluate(()=>{const b=window.__bleArmAssemblyFlow.flow.wiring.bench;return !b.host&&!b.servo&&!b.logic;}));
  console.log('Ordered actual guided wiring animation, direct click and highlight PASS '+width+' '+(i+1)+' '+fit.id);
 }
 await page.getByRole('heading',{name:'Your final wiring is connected',exact:true}).waitFor();assert(await page.evaluate(async()=>{const d=await import('/src/data/ble-arm-wiring.ts');return d.bleArmWiringReady(window.__bleArmAssemblyFlow.flow.wiring);}));
 await button('Review '+fits[0].title).click();assert.equal(await page.evaluate(()=>window.__bleArmAssemblyFlow.flow.wiring.completed.length),76);await button('Return to current stage').click();assert.equal(await page.evaluate(()=>window.__bleArmAssemblyFlow.flow.wiring.completed.length),76);
 await page.screenshot({path:`/tmp/ble-arm-wiring-${width}-76.png`,fullPage:width===1300});console.log('All 76 final wiring steps, actual continuity and read-only review PASS '+width);
};
