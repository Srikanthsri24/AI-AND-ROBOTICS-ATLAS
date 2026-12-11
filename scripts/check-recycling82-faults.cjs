const{chromium}=require('playwright');
const assert=require('node:assert/strict');
const{prepareRecycling82}=require('./recycling82-browser-setup.cjs');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
  let p;
  try{
    p=await browser.newPage({viewport:{width:1440,height:1050}});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',message=>{if(message.text().startsWith('R82 FAULT WAIT '))console.log(message.text());});
    await prepareRecycling82(p);
    const state=()=>p.evaluate(()=>window.__recycling82Program.state);
    const reset=async()=>{
      await p.getByRole('button',{name:'Reset mechanical bench',exact:true}).click();
      await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle'&&window.__recycling82Mechanical.body===null&&Math.abs(window.__recycling82Program.signals.hold.angle)<.001&&Math.abs(window.__recycling82Program.signals.swivel.angle)<.001,null,{timeout:30000});
    };
    const start=async()=>{
      await p.getByRole('button',{name:'Start sorting cycle',exact:true}).click();
      await p.getByRole('button',{name:'Blue bottle',exact:true}).click();
    };
    const aiming=()=>p.waitForFunction(()=>window.__recycling82Program.state.phase==='aiming'&&Math.abs(window.__recycling82Program.signals.swivel.angle)>4,null,{timeout:180000});
    const fault=async(reason)=>{
      await p.waitForFunction(()=>{const s=window.__recycling82Program.state;if(Date.now()-(window.__r82FaultLog??0)>30000){window.__r82FaultLog=Date.now();console.log('R82 FAULT WAIT '+JSON.stringify({phase:s.phase,elapsed:s.elapsed,support:window.__recycling82Mechanical.body?.support,points:s.rewards}));}return s.phase==='fault';},null,{timeout:900000});
      const s=await state();assert.match(s.reason,reason);assert.equal(s.rewards,0);assert.equal(s.confirmed,0);
      const pose=await p.evaluate(()=>({h:window.__recycling82Program.signals.hold.angle,s:window.__recycling82Program.signals.swivel.angle}));
      await p.waitForFunction(()=>window.__recycling82Program.state.elapsed>=200);
      const after=await p.evaluate(()=>({h:window.__recycling82Program.signals.hold.angle,s:window.__recycling82Program.signals.swivel.angle}));
      if(Number.isFinite(pose.h))assert(Math.abs(pose.h-after.h)<1e-6);
      if(Number.isFinite(pose.s))assert(Math.abs(pose.s-after.s)<1e-6);
      return s;
    };
    if(!process.argv.includes('--remaining')){
    await reset();await start();await aiming();await reset();
    await p.waitForFunction(()=>window.__recycling82Program.state.elapsed>=200);
    assert.equal((await state()).phase,'idle');
    console.log('PASS active bench reset stops the controller and resets actual load/coupling poses');

    await p.getByRole('button',{name:'Servo source output ON',exact:true}).click();
    await p.waitForFunction(()=>!window.__recycling82Program.signals.hold.ready);
    await p.getByRole('button',{name:'Start sorting cycle',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Program.state.reason.includes('Start requires'));
    assert.equal((await state()).phase,'idle');
    await p.getByRole('button',{name:'Servo source output OFF',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Program.signals.hold.ready);
    console.log('PASS no start without actual servo source admission');

    await start();await aiming();
    await p.locator('select:has(option[value="hold-servo-signal:1"])').selectOption('hold-servo-signal:1');
    await p.getByRole('button',{name:'Withdraw contact',exact:true}).click();
    await fault(/servo power, reference, signal or mechanical coupling/);
    assert(await p.evaluate(()=>!window.__recycling82Mechanical.core.leads.find(l=>l.id==='hold-servo-signal').conducting));
    await p.getByRole('button',{name:'Reseat contact',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Program.signals.hold.ready);
    assert.equal((await state()).phase,'fault');
    await reset();
    console.log('PASS live signal-contact withdrawal, pose hold and latched fault after reseating');

    for(const[name,label]of[['rv82-swivel-coupling-0','load coupling'],['rv82-hold-tail-0-copper','prepared servo conductor']]){
      await start();await aiming();
      await p.evaluate(name=>{const node=window.__recycling82Scene.getObjectByName(name);if(!node)throw Error('Missing retained part '+name);node.visible=false;},name);
      await fault(/servo power, reference, signal or mechanical coupling/);
      await p.evaluate(name=>{window.__recycling82Scene.getObjectByName(name).visible=true;},name);
      await p.waitForFunction(()=>window.__recycling82Program.signals.hold.ready&&window.__recycling82Program.signals.swivel.ready);
      assert.equal((await state()).phase,'fault');await reset();
      console.log('PASS missing actual '+label+' prevents continued actuation or points');
    }

    await start();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='releasing'&&window.__recycling82Program.signals.hold.angle>4,null,{timeout:180000});
    await p.getByRole('button',{name:'Stop controller',exact:true}).evaluate(button=>button.addEventListener('click',()=>{window.__r82FaultStopPose={h:window.__recycling82Scene.getObjectByName('rv82-hold-gate').rotation.x*180/Math.PI,s:window.__recycling82Scene.getObjectByName('rv82-swivel').rotation.y*180/Math.PI};},{capture:true,once:true}));
    await p.getByRole('button',{name:'Stop controller',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle');
    const stopped=await p.evaluate(()=>({h:window.__recycling82Program.signals.hold.angle,s:window.__recycling82Program.signals.swivel.angle}));
    await p.waitForFunction(()=>window.__recycling82Program.state.elapsed>=200);
    assert(await p.evaluate(pose=>Math.abs(window.__recycling82Program.signals.hold.angle-pose.h)<1e-6&&Math.abs(window.__recycling82Program.signals.swivel.angle-pose.s)<1e-6,stopped));
    const clickPose=await p.evaluate(()=>window.__r82FaultStopPose);assert(Math.abs(stopped.h-clickPose.h)<1e-6&&Math.abs(stopped.s-clickPose.s)<1e-6,'Stop must preserve its click-time actual pose');
    assert.equal((await state()).rewards,0);await reset();
    console.log('PASS explicit stop holds observed angles and cannot invent a reward');

    await start();await aiming();
    await p.getByRole('button',{name:'Place black reference',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle'&&window.__recycling82Mechanical.body===null);
    assert(await p.getByRole('button',{name:'Start sorting cycle',exact:true}).isDisabled());
    await reset();console.log('PASS reference placement stops operation and prevents a new automatic cycle');

    await start();await aiming();
    await p.getByRole('button',{name:'Computer USB output ON',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Program.state.phase==='off');
    assert(await p.evaluate(()=>window.__recycling82Program.loaded&&window.__recycling82Mechanical.source.enabled&&!window.__recycling82Program.signals.logicPowered));
    assert.equal((await state()).rewards,0);
    await p.getByRole('button',{name:'Computer USB output OFF',exact:true}).click();
    await p.waitForFunction(()=>window.__recycling82Program.state.phase==='idle');await reset();
    console.log('PASS logic-power loss stops the transaction independently of stored code and motor source');

    }else{await reset();}
    await p.getByText('Physical fault checks',{exact:true}).click();
    await p.getByRole('button',{name:'Add chute 1 obstruction',exact:true}).click();
    await start();await fault(/No complete exit passage/);
    assert(await p.evaluate(()=>window.__recycling82Mechanical.body?.collected===null&&!window.__recycling82Program.state.exitSeen));
    await p.getByRole('button',{name:'Remove chute 1 obstruction',exact:true}).click();await reset();
    console.log('PASS actual chute jam retains the sample and times out without a point');

    await start();await p.waitForFunction(()=>window.__recycling82Program.state.phase==='releasing',null,{timeout:180000});
    await p.evaluate(async()=>{
      const{Vector3,Mesh,BoxGeometry,MeshStandardMaterial}=await import('/node_modules/three/build/three.module.js');
      const root=window.__recycling82Scene.getObjectByName('rv82-mechanical-kit');root.updateWorldMatrix(true,true);
      const a=root.getObjectByName('rv82-exit-1-emitter-lens-solid').getWorldPosition(new Vector3()),b=root.getObjectByName('rv82-exit-1-receiver-lens-solid').getWorldPosition(new Vector3());
      const node=new Mesh(new BoxGeometry(4,4,4),new MeshStandardMaterial({color:'#c85a64'}));node.name='native-wrong-exit-block';node.position.copy(root.worldToLocal(a.add(b).multiplyScalar(.5)));root.add(node);
    });
    await fault(/different exit beam/);
    await p.evaluate(()=>{const node=window.__recycling82Scene.getObjectByName('native-wrong-exit-block');node.removeFromParent();node.geometry.dispose();node.material.dispose();});await reset();
    console.log('PASS an actual obstruction at a different exit faults without credit');

    await start();await p.waitForFunction(()=>['complete','fault'].includes(window.__recycling82Program.state.phase),null,{timeout:900000});
    const recovered=await state();assert.equal(recovered.phase,'complete',recovered.reason);assert.equal(recovered.rewards,1);assert.equal(recovered.confirmed,1);assert.equal(await p.evaluate(()=>window.__recycling82Mechanical.body.collected),0);
    await p.waitForFunction(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Can bin')?.getAttribute('aria-pressed')==='true');
    await p.setViewportSize({width:390,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.screenshot({path:'/tmp/recycling82-fault-recovery-phone.png'});
    assert.deepEqual(errors,[]);console.log('PASS explicit recovery completes one real delivery; phone and browser-error checks pass');
  }catch(error){if(p)console.error('Failure snapshot',JSON.stringify(await p.evaluate(()=>({program:window.__recycling82Program,body:window.__recycling82Mechanical?.body})).catch(()=>null)));throw error;
  }finally{await browser.close();console.log('Browser closed');}
})().catch(e=>{console.error(e);process.exitCode=1;});
