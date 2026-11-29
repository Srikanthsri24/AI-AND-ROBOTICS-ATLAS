const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/greenhouse-controller-mounting.html');await page.waitForFunction(()=>!!window.__greenhouseControllerMounting,{},{timeout:120000});
 const actions=await page.evaluate(async()=>[...(await import('/src/data/greenhouse-controller-mounting.ts')).greenhouseControllerMountingSteps]);
 const requested=process.argv.find(v=>v.startsWith('--step=')),from=process.argv.find(v=>v.startsWith('--from=')),indices=requested?[Number(requested.slice(7))]:actions.map((_,i)=>i).filter(i=>!from||i>=Number(from.slice(7)));assert.ok(indices.every(n=>Number.isInteger(n)&&n>=0&&n<18));
 for(const index of indices){for(let n=0;n<=8;n++){
  const progress=index+n/8;await page.evaluate(v=>window.__greenhouseControllerMounting.apply(v),progress);await page.waitForFunction(v=>window.__greenhouseControllerMounting.progress===v,progress);
  const proof=await page.evaluate(async({index,step})=>{
   const p=window.__greenhouseControllerMounting,{Box3}=await import('/node_modules/three/build/three.module.js'),{floodOwner,floodVisible}=await import('/src/data/flood-surface.ts'),{roverConnectorMeshesIntersect:intersect}=await import('/src/modules/rover-connector-intersection.ts');p.root.updateWorldMatrix(true,true);
   const name=step.kind==='uno'?'greenhouse-uno-placement':step.kind==='shield'?'greenhouse-shield-placement':step.part+'-placement',actor=p.root.getObjectByName(name);if(!actor)throw Error('Missing moving actor '+name);
   const moving=[],fixed=[];p.root.traverse(m=>{if(!m.isMesh||m.text!==undefined||!floodVisible(m))return;let a=m,belongs=false;while(a){if(a===actor)belongs=true;a=a.parent;}const item={mesh:m,box:new Box3().setFromObject(m,true)};(belongs?moving:fixed).push(item);});
   let pairs=0;for(const a of moving)for(const b of fixed){if(!a.box.intersectsBox(b.box))continue;pairs++;if(intersect(a.mesh,b.mesh))return{index,progress:p.progress,hit:{moving:floodOwner(a.mesh)??a.mesh.name,fixed:floodOwner(b.mesh)??b.mesh.name,movingMetal:a.mesh.material.metalness,fixedMetal:b.mesh.material.metalness,movingBounds:[a.box.min.toArray(),a.box.max.toArray()],fixedBounds:[b.box.min.toArray(),b.box.max.toArray()]},pairs};}
   return{index,progress:p.progress,hit:null,pairs,movingMeshes:moving.length};
  },{index,step:actions[index]});console.log('CONTROLLER MOVING ACTOR / ACTUAL FIXED HARDWARE',JSON.stringify(proof));assert.equal(proof.hit,null,JSON.stringify(proof));
 }}assert.deepEqual(errors,[]);console.log('CONTROLLER SAMPLED ASSEMBLY CLEARANCE PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
