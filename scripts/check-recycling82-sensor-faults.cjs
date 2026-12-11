const{chromium}=require('playwright');const assert=require('node:assert/strict');
const{prepareRecycling82}=require('./recycling82-browser-setup.cjs');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});let p;
try{
 p=await browser.newPage({viewport:{width:1440,height:1050}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await prepareRecycling82(p);
 const reset=async()=>{await p.getByRole('button',{name:'Reset mechanical bench',exact:true}).click();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle'&&window.__recycling82Mechanical.body===null&&Math.abs(window.__recycling82Program.signals.hold.angle)<.001&&Math.abs(window.__recycling82Program.signals.swivel.angle)<.001);};
 const start=async()=>{await p.getByRole('button',{name:'Start sorting cycle',exact:true}).click();await p.getByRole('button',{name:'Blue bottle',exact:true}).click();};
 const read=()=>p.waitForFunction(()=>window.__recycling82Program.state.phase==='reading'&&window.__recycling82Program.state.intakeSeen&&window.__recycling82Program.state.clearMs>0,null,{timeout:180000});
 const fail=async reason=>{await p.waitForFunction(()=>window.__recycling82Program.state.phase==='fault',null,{timeout:180000});const s=await p.evaluate(()=>window.__recycling82Program.state);assert.match(s.reason,reason);assert.equal(s.rewards,0);assert.equal(s.confirmed,0);};
 const visibility=async(name,visible)=>p.evaluate(({name,visible})=>{const node=window.__recycling82Scene.getObjectByName(name);if(!node)throw Error('Missing actual contact '+name);node.visible=visible;},{name,visible});
 await reset();await start();await read();
 await visibility('rv82-core-end-color-SCL-1-metal',false);await fail(/usable calibrated colou?r response/);
 assert(await p.evaluate(()=>window.__recycling82Rgb.reading.devicePresent&&!window.__recycling82Rgb.reading.usable&&window.__recycling82Rgb.reading.raw===null&&!window.__recycling82Mechanical.core.leads.find(l=>l.id==='color-SCL').conducting));
 await visibility('rv82-core-end-color-SCL-1-metal',true);await p.waitForFunction(()=>window.__recycling82Rgb.reading.usable);assert.equal(await p.evaluate(()=>window.__recycling82Program.state.phase),'fault');await reset();
 console.log('PASS actual SCL contact loss invalidates colour during measurement; repair does not auto-restart');

 await start();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='aiming',null,{timeout:180000});
 await visibility('rv82-core-end-intake-receiver-signal-1-metal',false);await fail(/powered detector path/);
 assert(await p.evaluate(()=>!window.__recycling82Program.signals.intake.available&&window.__recycling82Mechanical.beams[0].aligned&&window.__recycling82Rgb.reading.usable));
 await visibility('rv82-core-end-intake-receiver-signal-1-metal',true);await p.waitForFunction(()=>window.__recycling82Program.signals.intake.available);assert.equal(await p.evaluate(()=>window.__recycling82Program.state.phase),'fault');await reset();
 console.log('PASS receiver signal contact loss is distinct from beam alignment and stops the cycle');

 await start();await read();
 await p.evaluate(async()=>{const{Mesh,BoxGeometry,MeshStandardMaterial}=await import('/node_modules/three/build/three.module.js'),node=new Mesh(new BoxGeometry(2,2,2),new MeshStandardMaterial({color:'#101010'}));node.name='native-controller-lamp-obstruction';node.position.set(16,151,4);window.__recycling82Scene.getObjectByName('rv82-mechanical-kit').add(node);});
 await fail(/usable calibrated colou?r response/);
 assert(await p.evaluate(()=>window.__recycling82Rgb.reading.surfaceKind==='tag'&&!window.__recycling82Rgb.reading.usable&&window.__recycling82Rgb.reading.reason.includes('blocked')));
 await p.evaluate(()=>{const node=window.__recycling82Scene.getObjectByName('native-controller-lamp-obstruction');node.removeFromParent();node.geometry.dispose();node.material.dispose();});await p.waitForFunction(()=>window.__recycling82Rgb.reading.usable);assert.equal(await p.evaluate(()=>window.__recycling82Program.state.phase),'fault');await reset();
 console.log('PASS actual lamp occlusion faults without replacing the visible tag or awarding stale colour credit');

 await start();await p.waitForFunction(()=>['complete','fault'].includes(window.__recycling82Program.state.phase),null,{timeout:360000});const s=await p.evaluate(()=>window.__recycling82Program.state);assert.equal(s.phase,'complete',s.reason);assert.equal(s.rewards,1);assert.equal(s.confirmed,1);assert.equal(await p.evaluate(()=>window.__recycling82Mechanical.body.collected),0);assert.deepEqual(errors,[]);
 console.log('PASS explicit sensor-path recovery completes one confirmed actual bottle delivery');
}catch(error){if(p)console.error('Failure snapshot',JSON.stringify(await p.evaluate(()=>({program:window.__recycling82Program,rgb:window.__recycling82Rgb,body:window.__recycling82Mechanical.body})).catch(()=>null)));throw error;}finally{await browser.close();console.log('Browser closed');}})().catch(e=>{console.error(e);process.exitCode=1;});
