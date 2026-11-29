const assert=require('node:assert/strict');
const {chromium}=require('playwright');
// Final fitted-harness inspection, not a substitute for insertion/contact sweeps.
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/balance-operating-handoff.html');
  await page.waitForFunction(()=>!!window.__balanceOperatingFocus);
  const routes=await page.evaluate(async()=>{
   const motor=await import('/src/data/balance-motor-leads.ts'),supply=await import('/src/data/balance-wheel-supply.ts'),logic=await import('/src/data/balance-logic-leads.ts'),bus=await import('/src/data/balance-i2c-leads.ts'),control=await import('/src/data/balance-control-leads.ts');
   return ['balance-usb-cable',...motor.balanceMotorLinks.map(l=>'balance-motor-lead-'+l.id+'-wire'),...supply.balanceWheelSupplyLinks.map(l=>'balance-wheel-supply-'+l.id+'-wire'),...logic.balanceLogicLinks.map(l=>'balance-logic-'+l.id+'-wire'),...bus.balanceI2cLinks.map(l=>'balance-i2c-'+l.id+'-wire'),...control.balanceControlLinks.map(l=>'balance-control-'+l.id+'-wire')];
  });
  assert.equal(routes.length,23);assert.equal(new Set(routes).size,23);
  for(const id of routes){
   await page.locator('canvas').scrollIntoViewIfNeeded();
   const point=await page.evaluate(id=>window.__balanceOperatingFocus(id),id);
   assert.ok(point,'Exposed physical wire surface: '+id);
   const canvas=await page.locator('canvas').boundingBox();
   await page.mouse.click(canvas.x+point.x,canvas.y+point.y);
   await page.waitForFunction(id=>window.__balanceOperatingSelected===id,id);
   await page.locator('.crane-surface-label').waitFor();
   assert.ok((await page.locator('.balance-frame-inspection p').innerText()).length>40,'Connection explanation for '+id);
   await page.waitForFunction(id=>{
    let highlighted=false;window.__balanceOperatingScene.scene.getObjectByName(id).traverse(o=>{if(o.isMesh&&o.material.color?.getHexString()==='c4a2ff')highlighted=true;});return highlighted;
   },id);
   console.log('FITTED ROUTE / ACTUAL WIRE PICK / HIGHLIGHT / EXPLANATION PASS',id);
  }
  const state=await page.evaluate(()=>{const s=window.__balanceOperatingState.session;return {logic:s.logicOn,wheel:s.wheelOn,phase:s.phase,checks:s.checks};});
  assert.deepEqual(state,{logic:false,wheel:false,phase:'bench',checks:[false,false]});
  await page.getByRole('button',{name:'Fit workbench',exact:true}).click();
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
  await page.locator('canvas').screenshot({path:'/tmp/atlas-balance-final-harness.png'});
  assert.deepEqual(errors,[]);
  console.log('ALL 23 FITTED HARNESSES INSPECTABLE WITHOUT ENABLING SOURCES PASS');
 }finally{await browser.close();}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1);});
