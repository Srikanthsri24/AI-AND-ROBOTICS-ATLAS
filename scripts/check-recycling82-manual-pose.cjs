const{chromium}=require('playwright');const assert=require('node:assert/strict');
const{prepareRecycling82}=require('./recycling82-browser-setup.cjs');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});let p;
try{
 p=await browser.newPage({viewport:{width:1440,height:1050}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await prepareRecycling82(p);
 const pose=()=>p.evaluate(()=>{const root=window.__recycling82Scene;return{hold:root.getObjectByName('rv82-hold-gate').rotation.x*180/Math.PI,swivel:root.getObjectByName('rv82-swivel').rotation.y*180/Math.PI};});
 const reset=async()=>{await p.getByRole('button',{name:'Reset mechanical bench',exact:true}).click();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle'&&window.__recycling82Mechanical.body===null&&Math.abs(window.__recycling82Program.signals.hold.angle)<.001&&Math.abs(window.__recycling82Program.signals.swivel.angle)<.001);};
 const start=async()=>{await p.getByRole('button',{name:'Start sorting cycle',exact:true}).click();await p.getByRole('button',{name:'Blue bottle',exact:true}).click();};
 await reset();
 const stop=p.getByRole('button',{name:'Stop controller',exact:true});
 await stop.evaluate(button=>button.addEventListener('click',()=>{window.__r82StopAtClick={hold:window.__recycling82Scene.getObjectByName('rv82-hold-gate').rotation.x*180/Math.PI,swivel:window.__recycling82Scene.getObjectByName('rv82-swivel').rotation.y*180/Math.PI,phase:window.__recycling82Program.state.phase};},{capture:true,once:true}));
 await start();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='releasing'&&window.__recycling82Program.signals.hold.angle>0,null,{timeout:180000});
 await stop.click();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle'&&window.__recycling82Program.state.elapsed>=200);
 const clicked=await p.evaluate(()=>window.__r82StopAtClick),stopped=await pose();console.log('Stop event and settled pose',JSON.stringify({clicked,stopped}));
 assert((['releasing','closing'].includes(clicked.phase)&&clicked.hold>.6&&clicked.hold<34.4)||(['aiming','homing'].includes(clicked.phase)&&Math.abs(clicked.swivel)>.6&&Math.abs(clicked.swivel)<34.4),'Stop must be tested during actual movement');assert(Math.abs(clicked.hold-stopped.hold)<1e-6,'Stop moved the actual gate away from its click-time angle');assert(Math.abs(clicked.swivel-stopped.swivel)<1e-6);assert.equal(await p.evaluate(()=>window.__recycling82Program.state.rewards),0);
 console.log('PASS stop preserves click-time actual poses without a backward step');

 // Both independent controls may arrive in one task before a render tick.
 await p.evaluate(()=>{const buttons=[...document.querySelectorAll('button')];buttons.find(b=>b.textContent==='Open hold gate').click();buttons.find(b=>b.textContent==='Can bin').click();});
 await p.waitForFunction(()=>Math.abs(window.__recycling82Program.signals.hold.angle-35)<.001&&Math.abs(window.__recycling82Program.signals.swivel.angle)<.001);
 await p.getByRole('button',{name:'Close gate',exact:true}).click();await p.waitForFunction(()=>Math.abs(window.__recycling82Program.signals.hold.angle)<.001);
 console.log('PASS a burst of independent manual controls preserves both requested channels');

 await reset();await start();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='aiming'&&Math.abs(window.__recycling82Program.signals.swivel.angle)>4,null,{timeout:180000});
 const serial=await p.evaluate(()=>window.__recycling82Rgb.placementSerial);
 await p.getByRole('button',{name:'Green can',exact:true}).click();
 await p.getByText('Stop the cycle before replacing its sample.',{exact:true}).waitFor();assert.equal(await p.evaluate(()=>window.__recycling82Rgb.placementSerial),serial);
 await p.getByRole('button',{name:'Reset mechanical bench',exact:true}).click();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle'&&window.__recycling82Mechanical.body===null&&Math.abs(window.__recycling82Program.signals.swivel.angle)<.001);
 console.log('PASS mid-cycle replacement is rejected and active reset reaches actual home');

 await start();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='releasing'&&window.__recycling82Program.signals.hold.angle>4,null,{timeout:180000});
 await p.getByRole('button',{name:'Place black reference',exact:true}).click();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle'&&window.__recycling82Mechanical.body===null&&Math.abs(window.__recycling82Program.signals.hold.angle)<.001);
 assert(await p.getByRole('button',{name:'Start sorting cycle',exact:true}).isDisabled());
 await p.getByRole('button',{name:'Can bin',exact:true}).click();await p.waitForFunction(()=>Math.abs(window.__recycling82Program.signals.swivel.angle)<.001);
 assert.equal(await p.getByRole('button',{name:'Can bin',exact:true}).getAttribute('aria-pressed'),'true');
 await p.setViewportSize({width:390,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 console.log('PASS calibration placement closes the actual floor, pauses automatic operation and keeps manual labels coherent; phone layout clean');
}catch(error){if(p)console.error('Failure snapshot',JSON.stringify(await p.evaluate(()=>window.__recycling82Program).catch(()=>null)));throw error;}finally{await browser.close();console.log('Browser closed');}})().catch(e=>{console.error(e);process.exitCode=1;});
