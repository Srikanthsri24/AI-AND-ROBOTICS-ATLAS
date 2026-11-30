const assert=require('node:assert/strict'),{chromium}=require('playwright');(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{const width=Number(process.env.ATLAS_CLASSROOM_WIDTH??1500),p=await b.newPage({viewport:{width,height:width===390?844:1100}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message)});await p.goto('http://127.0.0.1:5190/scripts/fixtures/classroom-workshop.html');await p.waitForFunction(()=>window.__classroomWorkshop?.root?.parent);await p.evaluate(async()=>{window.__classroomSurface=await import('/src/data/flood-surface.ts')});
async function click(id,meshName=""){const point=await p.evaluate(async({id,meshName})=>{const{Box3,Vector3}=await import('/node_modules/three/build/three.module.js'),{inspectCraneSurface}=await import('/src/modules/crane-inspection.ts'),{floodOwner,floodAnchorWorld}=await import('/src/data/flood-surface.ts'),s=window.__classroomWorkshop,box=new Box3();s.root.updateWorldMatrix(true,true);s.root.traverse(o=>{if(o.isMesh&&!('text'in o)&&floodOwner(o)===id&&(!meshName||o.name===meshName))box.expandByObject(o,true)});const hit=inspectCraneSurface(meshName?s.root.getObjectByName(meshName):s.root,s.camera,s.controls,id,box.getCenter(new Vector3()),Math.max(.08,box.getSize(new Vector3()).length()*1.8),s.size.width,s.size.height,[...(id.startsWith('class-sonar-')?[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]:[]),[0,1,.3],[-1,1,.5],[1,1,.5],[0,-1,.2],[0,-.3,1],[0,-.5,1],[0,-.025,1],[-1,-.3,1],[1,-.3,1],[0,-.3,-1],[-1,-1,.5],[1,-1,.5]]);if(!hit)return null;const q=floodAnchorWorld(hit).project(s.camera);return{x:(q.x+1)*s.size.width/2,y:(1-q.y)*s.size.height/2}},{id,meshName});assert.ok(point,'visible surface '+id);const canvas=p.locator('canvas');await canvas.scrollIntoViewIfNeeded();const rect=await canvas.boundingBox();await p.mouse.click(rect.x+point.x,rect.y+point.y);await p.waitForFunction(id=>{const{floodOwner}=window.__classroomSurface,s=window.__classroomWorkshop;return s.selected===id&&s.anchor&&floodOwner(s.anchor.object)===id},id);await p.waitForFunction(id=>{const{floodOwner}=window.__classroomSurface;let lit=false;window.__classroomWorkshop.root.traverse(o=>{if(o.isMesh&&floodOwner(o)===id&&['c4a2ff','b78be8'].includes(o.material.color?.getHexString()))lit=true});return lit},id);const label=await p.evaluate(async id=>(await import('/src/data/classroom-workshop-parts.ts')).classroomParts.find(x=>x.id===id).label,id);await p.locator('.crane-surface-label').filter({hasText:label}).waitFor({state:'visible'});console.log('Actual part click, highlight and visible label',id)}

let n=0;for(const id of['switch','range','route']){await p.getByRole('button',{name:'Place: '+id+' station',exact:true}).click();await p.waitForFunction(n=>window.__classroomWorkshop.state.fitted.length===n&&!window.__classroomWorkshop.state.motion,++n);}
await p.getByRole('button',{name:'See inside the housings',exact:true}).click();
for(const station of['switch','range'])for(const row of['lower','upper'])for(const side of['left','right']){const id='class-'+station+'-usb-contact-'+row+'-'+side;await click(id,id+'-pad');}
assert.equal(await p.evaluate(()=>window.__classroomWorkshop.root.getObjectByName('class-range-usb-shell-cap-1').visible),false);await p.locator('.classbench-scene').screenshot({path:'/tmp/classroom-usb-contact-selected.png'});
await p.getByRole('button',{name:'Hide contact interiors',exact:true}).click();await p.waitForFunction(()=>window.__classroomWorkshop.root.getObjectByName('class-range-usb-shell-cap-1').visible);if(process.env.ATLAS_CLASSROOM_CONTACTS_ONLY){assert.deepEqual(errors,[]);console.log('Contact selection and explicit shell removal/restoration PASS');return;}
await require('./lib/classroom-assembly.cjs')(p);
for(const station of['switch','range']){await p.getByRole('button',{name:'Connect USB: '+station+' station',exact:true}).click();await p.waitForFunction(station=>window.__classroomWorkshop.state.powered.includes(station)&&!window.__classroomWorkshop.state.motion,station);}
const fit=await p.evaluate(async()=>{
 const{Box3,Vector3}=await import('/node_modules/three/build/three.module.js'),s=window.__classroomWorkshop,{floodOwner}=window.__classroomSurface;
 s.root.updateWorldMatrix(true,true);const results=[];
 const bbox=o=>new Box3().setFromObject(o,true),size=b=>b.getSize(new Vector3()).divideScalar(.003),centre=b=>b.getCenter(new Vector3()),near=(x,y)=>Math.abs(x-y)<.001;
 for(const station of['switch','range']){
  const prefix=station==='switch'?'cs-':'cr-',springs=[],shells=[];
  s.root.traverse(o=>{if(o.isMesh&&floodOwner(o)===prefix+'uno-usb'){const b=bbox(o),d=size(b);if(near(d.x,6.5)&&near(d.y,.5)&&near(d.z,.9))springs.push(b);else shells.push(b);}});
  if(springs.length!==4)throw Error('Expected four actual socket springs');
  const plug=s.root.getObjectByName('class-'+station+'-usb-plug');
  for(const row of['lower','upper'])for(const side of['left','right']){
   const id='class-'+station+'-usb-contact-'+row+'-'+side,pad=bbox(s.root.getObjectByName(id+'-pad')),backing=bbox(s.root.getObjectByName(id+'-backing'));
   const spring=springs.reduce((best,b)=>centre(b).distanceTo(centre(pad))<centre(best).distanceTo(centre(pad))?b:best);
   const gap=(row==='lower'?spring.min.y-pad.max.y:pad.min.y-spring.max.y)/.003;
   const supportGap=(row==='lower'?pad.min.y-backing.max.y:backing.min.y-pad.max.y)/.003;
   const overlapX=(Math.min(pad.max.x,spring.max.x)-Math.max(pad.min.x,spring.min.x))/.003,overlapZ=(Math.min(pad.max.z,spring.max.z)-Math.max(pad.min.z,spring.min.z))/.003;
   results.push({id,gapMm:gap,supportGapMm:supportGap,overlapXmm:overlapX,overlapZmm:overlapZ});
  }
  const floor=shells.find(b=>near(size(b).y,.6)),roof=shells.find(b=>near(size(b).y,1)),walls=shells.filter(b=>near(size(b).z,.7));
  const plugBox=new Box3();plug.traverse(o=>{if(o.isMesh&&o.name.includes('-shell-'))plugBox.expandByObject(o,true)});
  results.push({station,plugBottomClearanceMm:(plugBox.min.y-floor.max.y)/.003,plugTopClearanceMm:(roof.min.y-plugBox.max.y)/.003,sideClearanceMm:Math.min(...walls.map(w=>Math.max(w.min.z-plugBox.max.z,plugBox.min.z-w.max.z)/.003))});
 }
 return results;
});
for(const item of fit){if(item.id){assert.ok(Math.abs(item.gapMm)<.001,JSON.stringify(item));assert.ok(Math.abs(item.supportGapMm)<.001);assert.ok(item.overlapXmm>4.9);assert.ok(item.overlapZmm>.89);}else{assert.ok(item.plugBottomClearanceMm>.8);assert.ok(item.plugTopClearanceMm>.8);assert.ok(item.sideClearanceMm>.9);}}
require('node:fs').writeFileSync('/tmp/classroom-usb-fit.json',JSON.stringify(fit,null,2));console.log('Actual eight plug pads meet socket springs and backing; both shells clear the Uno housings PASS',JSON.stringify(fit));assert.deepEqual(errors,[]);
}finally{await Promise.race([b.close(),new Promise(r=>setTimeout(r,10000))]);}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
