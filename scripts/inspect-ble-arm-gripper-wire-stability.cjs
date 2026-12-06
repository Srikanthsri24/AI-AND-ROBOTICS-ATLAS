const assert=require('node:assert/strict'),{chromium}=require('playwright');
async function closeBrowser(b){if(!b.isConnected())return;const off=new Promise(r=>b.once('disconnected',r));await Promise.race([b.close(),off]);assert(!b.isConnected());}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{for(const width of[1300,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:1100}}),errors=[];
  page.setDefaultTimeout(120000);page.on('pageerror',e=>errors.push(e.stack));page.on('crash',()=>{console.error('Gripper stability renderer crashed');void browser.close();});
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/ble-arm-preview.html');await page.waitForFunction(()=>window.__bleArmPreview);
  const button=name=>page.getByRole('button',{name,exact:true});
  await page.getByRole('switch',{name:'USB logic power',exact:true}).click();await page.getByRole('switch',{name:'Servo supply',exact:true}).click();
  await button('Connect phone').click();await button('H · Enable / home').click();await page.waitForFunction(()=>window.__bleArmPreview.bench.pose.status.every(s=>s==='settled'));
  await button('Pause').click();await page.waitForTimeout(150);
  const snapshot=()=>page.evaluate(async()=>{
   const {Vector3}=await import('/node_modules/.vite/deps/three.js'),s=window.__bleArmPreview;s.scene.updateMatrixWorld(true);
   const wires=[];for(let ch=0;ch<6;ch++)for(const row of['ground','power','signal']){
    const mesh=s.scene.getObjectByName(`ble-arm-servo-${ch}-${row}-extension`).children[0],curve=mesh.geometry.userData.motionPath??mesh.geometry.parameters.path;
    wires.push({geometry:mesh.geometry.uuid,version:mesh.geometry.attributes.position.version,points:curve.getSpacedPoints(4).map(p=>mesh.localToWorld(p).toArray())});
   }
   return{wires,finger:s.scene.getObjectByName('ra-arm-left-finger').getWorldPosition(new Vector3()).toArray(),grip:s.bench.pose.angles[5]};
  });
  const before=await snapshot();assert.equal(before.wires.length,18);
  await button('Resume').click();await page.getByRole('textbox',{name:'Phone UART text',exact:true}).fill('f'.repeat(10));await button('Send text').click();
  await page.waitForFunction(()=>window.__bleArmPreview.bench.controller.current[5]===20&&window.__bleArmPreview.bench.pose.status.every(s=>s==='settled'));
  await button('Pause').click();await page.waitForTimeout(150);const after=await snapshot();
  assert.deepEqual(after.wires,before.wires,'Gripper motion rebuilt or displaced fixed-case extension wires');
  assert(Math.abs(after.grip-before.grip)>.1,'Source-driven gripper joint did not move');
  assert(Math.hypot(...after.finger.map((v,i)=>v-before.finger[i]))>.1,'Actual finger did not move');
  assert.deepEqual(errors,[]);console.log('Actual gripper moves while all18 extension buffers and routes remain stable PASS '+width);
  await page.close();
 }}finally{await closeBrowser(browser);console.log('Gripper stability native browser closed');}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
