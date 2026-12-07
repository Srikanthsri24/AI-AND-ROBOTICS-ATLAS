const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const chapters=[
 ['frame','Rolling frame',26,'__motionFrame','Play assembly','Next part'],
 ['pad-build','Build the handheld pad',17,'__motionPadBuild','Play assembly','Next part'],
 ['core-build','Build the lift and jaws',36,'__motionCore','Play assembly','Next part'],
 ['routing','Route cords and returns',13,'__motionRouting','Play assembly','Next part'],
 ['source-prep','Prepare the power sources',7,'__motionSourcesPrep','Play assembly','Next part'],
 ['mounting','Mount the hardware',20,'__motionMounting','Play mounting','Next part'],
 ['motors','Motor output leads',4,'__motionMotorWiring','Play fitting','Next lead'],
 ['wheel-power','Wheel power',2,'__motionWheelFeed','Play fitting','Next lead'],
 ['driver','Driver commands',11,'__motionControls','Play fitting','Next lead'],
 ['sonar','Sonar wiring',4,'__motionSonarWires','Play fitting','Next lead'],
 ['pad','Handheld pad tether',6,'__motionPadTethers','Play fitting','Next lead'],
 ['servos','Servo power and signals',7,'__motionServoHarness','Play fitting','Next connection'],
 ['retention','Support the tether wires',12,'__motionRetention','Play assembly','Next part'],
];
const report={startedAt:new Date().toISOString(),seeded:false,accelerated:false,url:process.env.MOTION_JOURNEY_URL||'http://127.0.0.1:5190/?preview=motion-workshop#/project-builder/directory-75/workshop',actions:[],chapters:[],complete:false};
const reportPath=process.env.MOTION_JOURNEY_REPORT||'/tmp/motion-workshop-journey.json';
const save=()=>fs.writeFileSync(reportPath,JSON.stringify(report,null,2));
async function physical(page,key){return page.evaluate(key=>{const s=window[key];s.scene.updateMatrixWorld(true);let hash=2166136261,count=0;const add=v=>{hash^=Math.round(v*10000);hash=Math.imul(hash,16777619);};s.scene.traverse(o=>{if(!o.isMesh||'text'in o)return;for(let p=o;p;p=p.parent)if(!p.visible)return;count++;o.matrixWorld.elements.forEach(add);const a=o.geometry.attributes.position;if(a)for(let i=0;i<a.array.length;i+=Math.max(1,Math.floor(a.array.length/19)))add(a.array[i]);if(o.isInstancedMesh){add(o.count);for(let i=0;i<o.instanceMatrix.array.length;i++)add(o.instanceMatrix.array[i]);}});return{hash:hash>>>0,count};},key);}
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});let page;try{
 const context=await browser.newContext({viewport:{width:1300,height:1000}});page=await context.newPage();page.setDefaultTimeout(60000);const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('BROWSER ERROR',e.message);});
 await page.addInitScript(()=>{window.__journeyInitialMotionKeys=Object.keys(localStorage).filter(k=>k.startsWith('atlas:motion-pick:workshop-v1:'));});
 await page.goto(report.url);assert.deepEqual(await page.evaluate(()=>window.__journeyInitialMotionKeys),[],'Fresh isolated session; no checkpoint seeding');save();
 for(let chapterIndex=0;chapterIndex<chapters.length;chapterIndex++){
  const[id,title,count,key,play,next]=chapters[chapterIndex];await page.waitForFunction(key=>window[key]?.ready,key);assert.deepEqual(await page.evaluate(key=>({current:window[key].state.current,completed:window[key].state.completed,progress:window[key].state.progress,playing:window[key].state.playing}),key),{current:0,completed:0,progress:0,playing:false});
  const following=chapters[chapterIndex+1]?.[1]||'Calibrate and run',continueButton=page.getByRole('button',{name:'Continue: '+following+' →',exact:true});assert(await continueButton.isDisabled());console.log(new Date().toISOString(),'START',id,count);
  for(let action=0;action<count;action++){
   await page.waitForFunction(({key,action})=>window[key].state.current===action&&!window[key].state.playing,{key,action});assert(await page.getByRole('button',{name:next,exact:true}).isDisabled());assert(await continueButton.isDisabled());
   const selected=await page.evaluate(key=>{const s=window[key],p=s.parts.get(s.selected);return{id:s.selected,label:p?.label,description:p?.description};},key);assert(selected.label&&selected.description,'Actual part metadata for '+id+'/'+action);
   const before=await physical(page,key);await page.getByRole('button',{name:play,exact:true}).click();
   await page.waitForFunction(({key,action})=>window[key].state.completed===action+1&&!window[key].state.playing,{key,action},{timeout:120000});
   const after=await physical(page,key);assert(after.count>0);assert.notEqual(after.hash,before.hash,'Actual visible geometry must change during '+id+'/'+action);
   await page.waitForFunction(({id,action})=>JSON.parse(localStorage.getItem('atlas:motion-pick:workshop-v1:'+id))?.state.completed===action+1,{id,action});
   const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('atlas:motion-pick:workshop-v1:'+id)),id);assert.equal(saved.state.progress,1);assert.equal(saved.state.playing,false);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
   report.actions.push({chapter:id,action:action+1,selected,before,after,savedState:saved.state,at:new Date().toISOString()});save();console.log(new Date().toISOString(),'FITTED',id,action+1+'/'+count,'total',report.actions.length);
   if(action<count-1){assert(await continueButton.isDisabled());await page.getByRole('button',{name:next,exact:true}).click();}
  }
  await continueButton.waitFor({state:'visible'});assert(!(await continueButton.isDisabled()));await page.locator('.hws-canvas').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/motion-journey-'+id+'.png'});report.chapters.push({id,completed:count,at:new Date().toISOString()});save();await continueButton.click();
 }
 assert.equal(report.actions.length,165);await page.waitForFunction(()=>window.__motionOperation?.ready);await page.getByRole('button',{name:'Play guided demonstration',exact:true}).click();await page.waitForFunction(()=>window.__motionOperation.operation.foam.held,null,{timeout:120000});await page.getByRole('button',{name:'Pause demonstration',exact:true}).click();const pickup=await page.evaluate(()=>{const s=window.__motionOperation;return{grabs:s.operation.foam.grabs,blocked:s.session.demo.maxBlockedFaceRays};});assert.equal(pickup.grabs,1);assert.equal(pickup.blocked,0);await page.getByRole('button',{name:'Resume demonstration',exact:true}).click();await page.waitForFunction(()=>['done','failed'].includes(window.__motionOperation.session.demo.phase),null,{timeout:120000});report.demo=await page.evaluate(()=>{const s=window.__motionOperation,o=s.operation;return{phase:s.session.demo.phase,grabs:o.foam.grabs,placements:o.foam.placements,held:o.foam.held,enabled:o.controller.enabled,left:o.controller.leftPwm,right:o.controller.rightPwm,tether:s.tether.poses(),overflow:document.documentElement.scrollWidth>innerWidth};});assert.equal(report.demo.phase,'done');assert.equal(report.demo.grabs,1);assert.equal(report.demo.placements,1);assert(!report.demo.held&&!report.demo.enabled);assert.equal(report.demo.left,0);assert.equal(report.demo.right,0);assert(report.demo.tether.every(t=>t===1));assert(!report.demo.overflow);assert.deepEqual(errors,[]);report.complete=true;report.finishedAt=new Date().toISOString();save();await page.locator('.hws-canvas').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/motion-journey-complete.png'});console.log('Full unseeded 165-action Atlas journey and working demo PASS');await context.close();
 }catch(e){report.complete=false;report.error={message:e.message,stack:e.stack,at:new Date().toISOString()};save();if(page)await page.screenshot({path:'/tmp/motion-journey-failure.png'}).catch(()=>{});throw e;}finally{await browser.close();assert(!browser.isConnected());console.log('Motion full journey native browser closed');}})().catch(e=>{console.error(e);process.exitCode=1;});
