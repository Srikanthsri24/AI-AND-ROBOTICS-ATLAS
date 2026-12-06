const assert=require('node:assert/strict'),{chromium}=require('playwright');
async function closeBrowser(b){if(!b.isConnected())return;const off=new Promise(r=>b.once('disconnected',r));await Promise.race([b.close(),off]);assert(!b.isConnected());}
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.stack));p.on('crash',()=>{console.error('Mobile assembly renderer crashed');void b.close();});p.setDefaultTimeout(120000);
 await p.goto('http://127.0.0.1:5190/scripts/fixtures/ble-arm-assembly.html');await p.waitForFunction(()=>window.__bleArmAssemblyFlow);
 const button=name=>p.getByRole('button',{name,exact:true});
 await p.getByRole('switch',{name:'Service USB logic',exact:true}).click();await p.getByRole('switch',{name:'Service servo supply',exact:true}).click();await button('Connect phone · UART').click();
 await p.waitForFunction(()=>{const c=document.querySelector('.baf-canvas').getBoundingClientRect(),a=document.querySelector('.baf-mobile-actions').getBoundingClientRect();return c.top>=0&&c.bottom<=innerHeight&&a.top>=0&&a.bottom<=innerHeight;});
 let neutral=null;
 for(const [step,key]of[['neutral','H'],['jog','a'],['return','A']]){
  await button('3D view: Send '+key).click();const confirm=button('3D view: Confirm '+step);await p.waitForFunction(check=>{const s=window.__bleArmAssemblyFlow.flow.service;return s.requested===check&&s.bench.pose.status[0]==='settled'&&s.bench.queue.length===0&&s.bench.radioQueue.length===0;},step);await confirm.click();
  const shaft=await p.evaluate(async()=>{const{Quaternion}=await import('/node_modules/.vite/deps/three.js');const s=window.__bleArmAssemblyFlow;s.scene.updateMatrixWorld(true);return s.scene.getObjectByName('ra-calibration-servo-shaft').getWorldQuaternion(new Quaternion()).toArray();});
  if(step==='neutral')neutral=shaft;if(step==='jog'){assert(Math.max(...shaft.map((v,i)=>Math.abs(v-neutral[i])))>.005,'The actual shaft did not rotate');await p.screenshot({path:'/tmp/ble-arm-mobile-inline-jog.png'});}
 }
 await button('3D view: Switch servo supply off').click();await button('3D view: Switch USB logic off').click();await button('3D view: Record unloaded check').click();
 assert.equal(await p.evaluate(()=>window.__bleArmAssemblyFlow.flow.assembly.calibrated.length),1);assert(await button('Choose the next servo').isVisible());assert.deepEqual(errors,[]);
 console.log('Phone inline controls keep model/actions visible, rotate actual shaft, confirm all source checks and record with sources off PASS');await p.close();
}finally{await closeBrowser(b);console.log('Mobile inline-controls native browser closed');}})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
