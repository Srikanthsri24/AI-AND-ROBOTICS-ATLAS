const assert=require('node:assert/strict'),{chromium}=require('playwright'),pick=require('./helpers/horizon-actual-pick.cjs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});let page;
 try{for(const width of[1300,390]){
  const context=await browser.newContext({viewport:{width,height:width===390?844:1000},hasTouch:width===390});page=await context.newPage();page.setDefaultTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5190/scripts/fixtures/motion-pick-pad.html');await page.waitForFunction(()=>window.__motionPad?.ready);
  const inventory=await page.evaluate(()=>{const s=window.__motionPad,ids=new Set();s.scene.traverse(o=>{if(o.userData.partId)ids.add(o.userData.partId);});return{ids:[...ids],missing:[...ids].filter(id=>!s.parts.has(id))};});assert.deepEqual(inventory.missing,[]);
  const ids=inventory.ids.filter(id=>!['motion-pad-imu-mounting-pads'].includes(id));
  for(const id of ids){
   await page.locator('.hws-canvas').scrollIntoViewIfNeeded();await page.evaluate(id=>window.__motionPad.frame(id),id);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const point=await pick(page,id,'__motionPad');assert(point,'Actual visible surface '+id+' width'+width);await page.mouse.click(point.x,point.y);await page.waitForFunction(id=>window.__motionPad.selected===id,id);
   const check=await page.evaluate(id=>{const s=window.__motionPad;let changed=false;s.scene.traverse(m=>{let owner;for(let p=m;p;p=p.parent)if(p.userData.partId){owner=p.userData.partId;break;}if(owner===id&&m.isMesh&&['bc95fa','c4a2ff'].includes(m.material?.color?.getHexString()))changed=true;});return{changed,label:s.parts.get(id).label,description:s.parts.get(id).description};},id);
   assert(check.changed,'Actual material highlight '+id);assert.equal(await page.locator('.hws-inspection h2').innerText(),check.label);assert((await page.locator('.hws-inspection').innerText()).includes(check.description));await page.locator('.tracker-live-label').waitFor({state:'visible'});
  }
  console.log('Actual pad surface picking/material/labels PASS',width,ids.length);
  const step=async n=>{for(let i=0;i<n;i++)await page.getByRole('button',{name:'Step 20 ms',exact:true}).click();};
  await step(31);let s=await page.evaluate(()=>({state:window.__motionPad.state,accepted:window.__motionPad.accepted}));assert.equal(s.accepted,24);assert.equal(s.state,null);
  await step(1);await page.waitForFunction(()=>window.__motionPad.state?.calibrated);assert((await page.getByRole('status',{name:'Controller status'}).innerText()).includes('Calibration ready'));
  const range=async(label,value)=>{const slider=page.getByRole('slider',{name:label});await slider.focus();await slider.press('Home');for(let i=0;i<value+60;i++)await slider.press('ArrowRight');await slider.blur();};
  await range('Pad pitch',25);await page.keyboard.down('e');await page.waitForFunction(()=>window.__motionPad.input.enable);await step(2);assert.equal(await page.evaluate(()=>window.__motionPad.state.left),1);
  await page.keyboard.down('g');await step(1);assert(await page.evaluate(()=>window.__motionPad.state.modeInterlock));await page.keyboard.up('e');await step(1);assert(!await page.evaluate(()=>window.__motionPad.state.modeInterlock));await page.keyboard.down('e');await step(2);assert(await page.evaluate(()=>window.__motionPad.state.liftAngle>90&&window.__motionPad.state.left===0));await page.keyboard.up('e');await page.keyboard.up('g');
  await page.getByRole('button',{name:'Inject incomplete pad read',exact:true}).click();await step(1);assert(!await page.evaluate(()=>window.__motionPad.state.calibrated));await page.getByRole('button',{name:'Restore complete pad reads',exact:true}).click();await step(2);assert(!await page.evaluate(()=>window.__motionPad.state.calibrated));
  await page.getByRole('button',{name:'Lay pad flat',exact:true}).click();await page.getByRole('button',{name:'Reset controller',exact:true}).click();await step(32);assert(await page.evaluate(()=>window.__motionPad.state.calibrated));
  const button=page.getByRole('button',{name:'Enable (E)',exact:true});await button.scrollIntoViewIfNeeded();const b=await button.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForFunction(()=>window.__motionPad.input.enable);await page.waitForFunction(()=>{let y;window.__motionPad.scene.traverse(o=>{if(o.userData.partId==='motion-pad-enable')o.traverse(m=>{if(m.geometry?.type==='CylinderGeometry')y=m.position.y;});});return Math.abs(y-6.28)<1e-9;});await page.mouse.move(5,5);await page.mouse.up();await page.waitForFunction(()=>!window.__motionPad.input.enable);await page.waitForFunction(()=>{let y;window.__motionPad.scene.traverse(o=>{if(o.userData.partId==='motion-pad-enable')o.traverse(m=>{if(m.geometry?.type==='CylinderGeometry')y=m.position.y;});});return y===6.5;});
  if(width===390){
   const e=page.getByRole('button',{name:'Enable (E)',exact:true}),g=page.getByRole('button',{name:'Gripper mode (G)',exact:true});await e.scrollIntoViewIfNeeded();const eb=await e.boundingBox(),gb=await g.boundingBox(),session=await context.newCDPSession(page),points=[{id:1,x:eb.x+eb.width/2,y:eb.y+eb.height/2},{id:2,x:gb.x+gb.width/2,y:gb.y+gb.height/2}];
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});await page.waitForFunction(()=>window.__motionPad.input.enable&&window.__motionPad.input.gripper);
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[points[1]]});await page.waitForFunction(()=>window.__motionPad.input.enable&&!window.__motionPad.input.gripper,null,{timeout:5000}).catch(async e=>{console.log('Touch release state',await page.evaluate(()=>window.__motionPad.input));throw e;});
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForFunction(()=>!window.__motionPad.input.enable&&!window.__motionPad.input.gripper);await session.detach();console.log('Independent two-finger momentary button release PASS');
  }
  await page.getByRole('button',{name:'Whole pad',exact:true}).click();await page.locator('.hws-canvas').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/motion-pick-pad-${width}.png`});assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  console.log('Interactive calibration/mode latch/drive/servo/invalid-read recovery/momentary release PASS',width);
  await context.close();
 }}catch(e){await page?.screenshot({path:'/tmp/motion-pick-pad-failed.png',fullPage:true}).catch(()=>{});throw e;}
 finally{await browser.close();assert(!browser.isConnected());console.log('Motion pad native browser closed');}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
