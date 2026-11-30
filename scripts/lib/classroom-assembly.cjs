// Drives the real learner controls; it does not assign application state.
const assert=require('node:assert/strict');
module.exports=async function assembleClassroom(page,clickPart){
 const steps=await page.evaluate(async()=>(await import('/src/data/classroom-assembly.ts')).classAssemblySteps);
 assert.equal(steps.length,18);assert.equal(steps.filter(s=>s.station==='switch').length,9);
 for(const step of steps){
  await page.getByRole('button',{name:step.station==='switch'?'1 · Switch & LED':'2 · Measure distance',exact:true}).click();
  const inspect=clickPart&&['switch-board','switch-led','switch-d9'].includes(step.id);
  if(inspect){if(step.id==='switch-board'){await page.getByRole('button',{name:'See inside the housings',exact:true}).click();await clickPart('class-switch-bb-rail-front-ground');}else await clickPart(step.partId,step.id==='switch-led'?'class-led-body':'class-d9-jumper-to-collar');}
  await page.getByRole('button',{name:'Fit: '+step.label,exact:true}).click();
  await page.waitForFunction(id=>window.__classroomWorkshop.state.motion?.kind==='assemble'&&window.__classroomWorkshop.state.motion.id===id,step.id);
  if(inspect){
   await page.waitForFunction(()=>{const s=window.__classroomWorkshop.state;return (s.clockUs-s.motion.startUs)/s.motion.durationUs>.25});
   await page.getByRole('button',{name:'Pause movement',exact:true}).click();await page.waitForFunction(()=>window.__classroomWorkshop.state.paused);
   const paused=await page.evaluate(()=>({clock:window.__classroomWorkshop.state.clockUs,assembled:[...window.__classroomWorkshop.state.assembled]}));assert.ok(!paused.assembled.includes(step.id));
   await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>window.__classroomWorkshop.state.clockUs),paused.clock);
   await page.getByRole('button',{name:'Resume movement',exact:true}).click();
   const proof=await(await page.waitForFunction(id=>{const s=window.__classroomWorkshop,m=s.state.motion;if(m?.kind!=='assemble'||m.id!==id)return false;const p=(s.state.clockUs-m.startUs)/m.durationUs,gap=s.scene.getObjectByName('crane-selected-surface').position.distanceTo(window.__classroomSurface.floodAnchorWorld(s.anchor));if(p>.65&&p<.9&&gap<1e-6)return{gap,stageY:['switch-led','switch-board'].includes(id)?s.root.getObjectByName('class-stage-'+id).position.y:null,fromY:id==='switch-d9'?s.root.getObjectByName('class-d9-jumper-from').position.y:null,toY:id==='switch-d9'?s.root.getObjectByName('class-d9-jumper-to').position.y:null};return false;},step.id)).jsonValue();
   assert.ok(proof.gap<1e-6);if(step.id==='switch-led'||step.id==='switch-board')assert.ok(proof.stageY>0&&proof.stageY<(step.id==='switch-board'?35:45));else{assert.ok(Math.abs(proof.fromY-19.3)<1e-6);assert.ok(proof.toY>10&&proof.toY<80);}console.log('Actual assembly surface label and staged fit motion',step.id,proof);
  }
  await page.waitForFunction(id=>window.__classroomWorkshop.state.assembled.includes(id)&&!window.__classroomWorkshop.state.motion,step.id);
  if(inspect&&step.id==='switch-board')await page.getByRole('button',{name:'Hide contact interiors',exact:true}).click();
 }
 assert.equal(await page.evaluate(()=>window.__classroomWorkshop.state.assembled.length),18);console.log('All eighteen real component and wire assembly controls PASS');
};
