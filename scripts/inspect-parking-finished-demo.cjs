const assert=require('node:assert/strict'),{chromium}=require('playwright'),pick=require('./helpers/parking-demo-pick.cjs');
async function closeBrowser(b){if(!b.isConnected())return;const disconnected=new Promise(resolve=>b.once('disconnected',resolve));await Promise.race([b.close(),disconnected]);assert(!b.isConnected());}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{for(const width of[1300,390]){
 const p=await b.newPage({viewport:{width,height:1100}}),errors=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>errors.push(e.stack));
 await p.goto('http://127.0.0.1:5190/#/project-builder/directory-61/demo');await p.waitForFunction(()=>window.__parkingDemo);
 const button=name=>p.getByRole('button',{name,exact:true}),state=()=>p.evaluate(()=>window.__parkingDemo.state);
 assert.equal((await state()).mode,'ready');assert.equal(await p.getByLabel('Finished parking part').locator('option').count()>300,true);
 await button('Start parking').click();await p.waitForFunction(()=>window.__parkingDemo.world.controller.phase==='SCAN');assert(await p.locator('.pfd-canvas').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=60&&r.bottom<=innerHeight;}),'Start must show the complete moving canvas');
 await button('Pause parking').click();await p.waitForFunction(()=>window.__parkingDemo.state.paused);
 const held=await state();await p.waitForTimeout(250);assert.deepEqual((await state()).world,held.world);
 for(const id of['left-wheel','parking-front-tx','parking-uno-mcu','parking-driver-pcb','parking-wire-side-echo','parking-usb-b','motor-anchor-2','parking-start-actuator']){
  await p.getByLabel('Finished parking part').selectOption('');await p.waitForFunction(()=>window.__parkingDemo.selected===''&&window.__parkingDemo.view==='follow');await p.evaluate(id=>window.__parkingDemo.frame(id),id);
  await p.locator('.pfd-canvas').scrollIntoViewIfNeeded();await p.waitForTimeout(100);
  const at=await pick(p,id);assert(at,'No actual pick surface '+id);await p.mouse.click(at.x,at.y);
  await p.waitForFunction(id=>window.__parkingDemo.selected===id,id);
  assert(await p.evaluate(id=>{let lit=false;window.__parkingDemo.find(id).traverse(o=>{if(['b78be8','655075'].includes(o.material?.color?.getHexString()))lit=true;});return lit;},id),'No actual mesh highlight '+id);
  console.log('Actual mesh pick PASS '+width+' '+id);assert((await p.locator('.pfd-inspector>p').innerText()).length>50);assert((await p.locator('.tracker-live-label').innerText()).length>3);
 }
 assert.deepEqual((await state()).world,held.world,'Inspection changed the paused world');
 await button('Follow car').click();await button('Resume parking').click();await p.waitForFunction(()=>window.__parkingDemo.state.mode==='finished');
 const wide=await state();assert.deepEqual(wide.phases,['IDLE','SCAN','ARC_IN','ARC_OUT','CENTER','IDLE']);assert.equal(wide.world.collision,null);assert.equal(wide.world.controller.lines.at(-1),'Parked');assert(await p.evaluate(()=>window.__parkingDemo.insideBay));assert.equal(wide.world.controller.standby,false);
 await p.getByLabel('Finished parking part').selectOption('');await p.waitForFunction(()=>window.__parkingDemo.selected===''&&window.__parkingDemo.view==='follow');await p.locator('.pfd-canvas').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/parking-finished-car-'+width+'.png'});
 await button('Whole course').click();await p.waitForFunction(()=>window.__parkingDemo.view==='lane');await p.evaluate(async()=>{const {Box3,Vector3}=await import('/node_modules/.vite/deps/three.js'),s=window.__parkingDemo,box=new Box3().setFromObject(s.scene.getObjectByName('parking-course'));for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){const p=new Vector3(x,y,z).project(s.camera);if(Math.abs(p.x)>.91||Math.abs(p.y)>.91||p.z>1||p.z< -1)throw Error('Whole-course framing clips a real scene bound');}});await p.locator('.pfd-canvas').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/parking-finished-wide-'+width+'.png'});
 console.log('Actual wide-bay controller, integrated wheels, all phases, pause/inspection/resume and 8 actual mesh picks PASS '+width);
 await button('45 cm short bay').click();await button('Start parking').click();await p.waitForFunction(()=>window.__parkingDemo.state.mode==='finished');
 const short=await state();assert.equal(short.world.controller.lines.at(-1),'Gap rejected: too short');assert.equal(short.world.pose.x,0);assert.equal(short.world.collision,null);
 await button('130 cm wide bay').click();await p.getByLabel('Place a target inside the bay').check();await button('Start parking').click();await p.waitForFunction(()=>window.__parkingDemo.state.mode==='finished');
 const blocked=await state();assert.equal(blocked.world.controller.lines.at(-1),'Stopped: rear too close or echo missing');assert.equal(blocked.world.collision,null);
 await p.getByLabel('Place a target inside the bay').uncheck();await p.getByLabel('Demo missing echo').selectOption('1');await button('Start parking').click();await p.waitForFunction(()=>window.__parkingDemo.state.mode==='finished');
 assert.equal((await state()).world.controller.lines.at(-1),'Stopped: front too close or echo missing');
 await p.getByLabel('Demo missing echo').selectOption('-1');await button('Start parking').click();await p.waitForFunction(()=>window.__parkingDemo.world.controller.phase==='SCAN');await button('Motor cutoff').click();
 const cutoff=await state();assert.equal(cutoff.mode,'finished');assert.equal(cutoff.cutoff,true);await p.waitForTimeout(250);assert.deepEqual((await state()).world,cutoff.world);
 await button('Reset to start').click();assert.equal((await state()).mode,'ready');assert.equal((await state()).world.pose.z,150);
 assert(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));assert.deepEqual(errors,[]);
 await p.getByRole('navigation',{name:'Project stages',exact:true}).getByRole('link',{name:/Program & test/}).click();await p.getByRole('heading',{name:'Program & test',exact:true}).waitFor();
 await p.getByRole('navigation',{name:'Project stages',exact:true}).getByRole('link',{name:/Finished demo/}).click();await p.waitForFunction(()=>window.__parkingDemo?.state.mode==='ready');
 console.log('Short/obstructed/missing echo/cutoff/reset, public route teardown and return, no errors/overflow PASS '+width);await p.close();
 }}finally{await closeBrowser(b);console.log('Native finished parking demo browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
