const{chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:1300,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.setDefaultTimeout(120000);
 await page.goto('http://127.0.0.1:5190/scripts/fixtures/line-connectors.html');await page.waitForFunction(()=>window.__lineConnectorScene?.ready&&window.__lineConnectorStudy);
 const report=await page.evaluate(async()=>{
  const{Box3,Matrix4,Vector3}=await import('/node_modules/three/build/three.module.js');const s=window.__lineConnectorScene,b=window.__lineConnectorStudy,rows=[],poses=[0,.1,.4,.8,1,1.4,1.8,2,3,4,5,6,8,12];
  const meshes=o=>{const result=[];o.traverse(m=>{if(m.isMesh&&!('text'in m))result.push(m)});return result;},box=m=>new Box3().setFromObject(m,true),instanceBox=(mesh,i)=>{const matrix=new Matrix4();mesh.getMatrixAt(i,matrix);mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox.clone().applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld);};
  for(const travel of poses){for(const e of b.ends)b.motions.get(e.node).current=e.port.family==='prepared'?0:travel;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);s.root.updateWorldMatrix(true,true);
   for(const end of b.ends){const p=end.port,mover=s.root.getObjectByName(end.id+'-mover'),metal=s.root.getObjectByName(end.id+'-metal'),at=mover.getWorldPosition(new Vector3()),wanted=new Vector3(...p.connector).addScaledVector(new Vector3(...p.axis),p.family==='prepared'?0:travel),row={node:end.node,travel:p.family==='prepared'?0:travel,family:p.family,positionGap:at.distanceTo(wanted)};
    if(p.family==='male'){
     const leaves=p.instanceIds?p.instanceIds.map(i=>instanceBox(s.root.getObjectByName(p.fixedMeshes[0]),i)):p.fixedMeshes.map(n=>box(s.root.getObjectByName(n)));leaves.sort((a,b)=>a.min.x-b.min.x);
     const shaft=meshes(metal).find(m=>m.geometry.type==='BoxGeometry'),shaftBox=box(shaft),pinTip=at.y,leafTop=leaves[0].max.y,depth=Math.max(0,Math.min(.5,leafTop-pinTip)),pinHalf=.22/Math.SQRT2+(.32-.22/Math.SQRT2)*depth/.5,empty=p.location==='uno'?.275:.22,expectedHalf=Math.max(empty,pinHalf),innerLeft=leaves[0].max.x,innerRight=leaves[1].min.x;
     Object.assign(row,{leafGap:innerRight-innerLeft,expectedGap:expectedHalf*2,axisGap:Math.abs((innerLeft+innerRight)/2-at.x),shaftHalf:(shaftBox.max.x-shaftBox.min.x)/2,axialOverlap:Math.max(0,Math.min(shaftBox.max.y,leafTop)-Math.max(shaftBox.min.y,leaves[0].min.y)),bridgeGap:pinTip-(p.location==='uno'?46.8:37.8)});
    }else if(p.family==='female'){
     const copper=meshes(metal),leaves=copper.filter(m=>m.geometry.type==='BoxGeometry'&&Math.abs(m.geometry.parameters.height-5.6)<1e-8).map(box).sort((a,b)=>a.min.x-b.min.x),bridge=copper.find(m=>m.geometry.type==='BoxGeometry'&&Math.abs(m.geometry.parameters.height-.3)<1e-8),fixed=s.root.getObjectByName(p.fixedOwner),pinBox=box(fixed),shoulder=p.fixedPinTip[1]-.5;
     Object.assign(row,{leafGap:leaves[1].min.x-leaves[0].max.x,pinWidth:.64,axisGap:Math.abs((leaves[0].max.x+leaves[1].min.x)/2-at.x),axialOverlap:Math.max(0,Math.min(leaves[0].max.y,shoulder)-Math.max(leaves[0].min.y,pinBox.min.y)),bridgeGap:box(bridge).min.y-p.fixedPinTip[1]});
    }else{const fixedBox=box(s.root.getObjectByName(p.fixedOwner));row.jointInside=fixedBox.containsPoint(at);}
    rows.push(row);
   }
  }
  return{scope:'Actual rendered connector transforms, spring faces and nominal metal engagement. No powered-circuit or full external-jacket clearance claim.',poses,rows};
 });
 assert.equal(report.rows.length,46*14);for(const r of report.rows){assert(r.positionGap<1e-5,JSON.stringify(r));if(r.family==='male'){assert(Math.abs(r.leafGap-r.expectedGap)<1e-5,JSON.stringify(r));assert(r.axisGap<1e-5);assert(Math.abs(r.shaftHalf-.32)<1e-5);assert(r.bridgeGap>0);if(r.travel===0)assert(r.axialOverlap>.5,JSON.stringify(r));if(r.travel===12)assert.equal(r.axialOverlap,0);}else if(r.family==='female'){assert(Math.abs(r.leafGap-r.pinWidth)<1e-5,JSON.stringify(r));assert(r.axisGap<1e-5);assert(r.bridgeGap>.25,JSON.stringify(r));if(r.travel===0)assert(r.axialOverlap>4.7,JSON.stringify(r));if(r.travel===12)assert.equal(r.axialOverlap,0);}else assert(r.jointInside,JSON.stringify(r));}
 assert.deepEqual(errors,[]);fs.writeFileSync('docs/qa/evidence/line-connectors-fit.json',JSON.stringify({...report,errors},null,2)+'\n');console.log('Actual connector metal/spring fitting poses PASS',report.rows.length);await page.close();
}finally{await browser.close();assert(!browser.isConnected());console.log('Line connector fit browser closed');}})().catch(e=>{console.error(e);process.exitCode=1});
