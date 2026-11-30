const assert=require('node:assert/strict'),{chromium}=require('playwright');(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{const width=Number(process.env.ATLAS_TOSHALI_WIDTH??1500),p=await b.newPage({viewport:{width,height:width===390?844:1100}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message)});const remote=[],bad=[];p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:5190/'))remote.push(r.url());});p.on('response',r=>{if(r.status()>=400)bad.push(r.url());});await p.goto('http://127.0.0.1:5190/scripts/fixtures/toshali-bench.html');await p.waitForFunction(()=>window.__toshaliBench?.root?.parent);await p.evaluate(async()=>{window.__classroomSurface=await import('/src/data/flood-surface.ts')});
async function click(id,meshName=""){const point=await p.evaluate(async({id,meshName})=>{const{Box3,Vector3}=await import('/node_modules/three/build/three.module.js'),{inspectCraneSurface}=await import('/src/modules/crane-inspection.ts'),{floodOwner,floodAnchorWorld}=await import('/src/data/flood-surface.ts'),s=window.__toshaliBench,box=new Box3();s.root.updateWorldMatrix(true,true);s.root.traverse(o=>{if(o.isMesh&&!('text'in o)&&floodOwner(o)===id&&(!meshName||o.name===meshName))box.expandByObject(o,true)});const hit=inspectCraneSurface(meshName?s.root.getObjectByName(meshName):s.root,s.camera,s.controls,id,box.getCenter(new Vector3()),Math.max(.08,box.getSize(new Vector3()).length()*1.8),s.size.width,s.size.height,[...(id.startsWith('class-sonar-')?[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]]:[]),[0,1,.3],[-1,1,.5],[1,1,.5],[0,-1,.2],[0,-.3,1],[0,-.5,1],[0,-.025,1],[-1,-.3,1],[1,-.3,1],[0,-.3,-1],[-1,-1,.5],[1,-1,.5]]);if(!hit)return null;const q=floodAnchorWorld(hit).project(s.camera);return{x:(q.x+1)*s.size.width/2,y:(1-q.y)*s.size.height/2}},{id,meshName});assert.ok(point,'visible surface '+id);const canvas=p.locator('canvas');await canvas.scrollIntoViewIfNeeded();const rect=await canvas.boundingBox();await p.mouse.click(rect.x+point.x,rect.y+point.y);await p.waitForFunction(id=>{const{floodOwner}=window.__classroomSurface,s=window.__toshaliBench;return s.selected===id&&s.anchor&&floodOwner(s.anchor.object)===id},id);await p.waitForFunction(id=>{const{floodOwner}=window.__classroomSurface;let lit=false;window.__toshaliBench.root.traverse(o=>{if(o.isMesh&&floodOwner(o)===id&&['c4a2ff','b78be8'].includes(o.material.color?.getHexString()))lit=true});return lit},id);const label=await p.evaluate(async id=>(await import('/src/data/toshali-bench-parts.ts')).toshaliBenchParts.find(x=>x.id===id).label,id);await p.locator('.crane-surface-label').filter({hasText:label}).waitFor({state:'visible'});console.log('Actual part click, highlight and visible label',id)}


const labels={terminal:'Visitor terminal',keyboard:'Keyboard',pattachitra:'Pattachitra display',chandua:'Pipili appliqué display',tarakasi:'Tarakasi display'};
let n=0;for(const id of Object.keys(labels)){await p.getByRole('button',{name:'Fit: '+labels[id],exact:true}).click();await p.waitForFunction(n=>window.__toshaliBench.state.fitted.length===n&&!window.__toshaliBench.state.motion,++n);}
await p.getByRole('button',{name:'Connect keyboard lead',exact:true}).click();await p.waitForFunction(()=>window.__toshaliBench.state.connected&&!window.__toshaliBench.state.motion);
const measurements=await p.evaluate(async()=>{
 const{Box3,Vector3}=await import('/node_modules/three/build/three.module.js'),s=window.__toshaliBench,scale=.0022,rows=[],photos=[];
 s.root.updateWorldMatrix(true,true);
 const box=name=>new Box3().setFromObject(s.root.getObjectByName(name),true),face=(name,value,expected=0)=>rows.push({name,measuredMm:value/scale,expectedMm:expected});
 const table=box('tb-table-top'),base=box('tb-base-bottom'),top=box('tb-base-top'),body=box('tb-keyboard-body');
 face('Terminal base to table',base.min.y-table.max.y);face('Display support to base',box('tb-support').min.y-top.max.y);
 for(const x of[-1,1])for(const z of[-1,1]){
  const foot=box('tb-keyboard-foot-'+x+'-'+z);face('Keyboard foot to table '+x+','+z,foot.min.y-table.max.y);face('Keyboard body to foot '+x+','+z,body.min.y-foot.max.y);
  const leg=box('tb-leg-'+x+'-'+z);face('Leg to table underside '+x+','+z,table.min.y-leg.max.y);
 }
 for(let i=0;i<48;i++)face('Key seating '+i,box('tb-key-'+i).min.y-body.max.y);face('Space bar seating',box('tb-spacebar').min.y-body.max.y);
 for(const id of['pattachitra','chandua','tarakasi']){
  const foot=box('tb-card-foot-'+id),frame=box('tb-card-frame-'+id),mat=box('tb-card-mat-'+id);
  face(id+' foot to table',foot.min.y-table.max.y);face(id+' mat to frame',mat.min.z-frame.max.z);
  const paper=box('tb-examples-card-'+id);face(id+' example card to holder',paper.min.y-box('tb-examples-foot-'+id).max.y);
  face(id+' front retaining lip',box('tb-examples-lip-'+id+'-22.5').min.z-paper.max.z);face(id+' rear retaining lip',paper.min.z-box('tb-examples-lip-'+id+'-19.5').max.z);
  for(const x of[-1,1]){
   const post=box('tb-card-post-'+id+'-'+x);face(id+' post to foot '+x,post.min.y-foot.max.y);
   for(const y of[65,110]){
    const spacer=box('tb-frame-spacer-'+id+'-'+x+'-'+y),head=box('tb-frame-head-'+id+'-'+x+'-'+y);
    face(id+' spacer to post '+x+','+y,spacer.min.z-post.max.z);face(id+' spacer to frame '+x+','+y,frame.min.z-spacer.max.z);face(id+' rear head to post '+x+','+y,post.min.z-head.max.z);
   }
  }
  const photo=s.root.getObjectByName('tb-'+id+'-photo').children.find(o=>o.isMesh),g=photo.geometry.parameters,img=photo.material.map.image;
  photos.push({id,planeRatio:g.width/g.height,imageRatio:img.width/img.height,colorSpace:photo.material.map.colorSpace});
 }
 const shell=new Box3();s.root.getObjectByName('tb-keyboard-plug').traverse(o=>{if(o.isMesh&&/^tb-plug-(cap|wall)-/.test(o.name))shell.expandByObject(o,true);});
 const clearances={
  bottomMm:(shell.min.y-box('tb-port-cap-4.2').max.y)/scale,
  topMm:(box('tb-port-cap-9.8').min.y-shell.max.y)/scale,
  leftMm:(shell.min.x-box('tb-port-wall--1').max.x)/scale,
  rightMm:(box('tb-port-wall-1').min.x-shell.max.x)/scale,
 };
 const contacts=[];for(const x of[-3.5,-1.17,1.17,3.5]){
  const plug=box('tb-plug-contact-'+x),socket=box('tb-port-contact-'+x);
  contacts.push({x,gapMm:(socket.min.y-plug.max.y)/scale,overlapXmm:(Math.min(plug.max.x,socket.max.x)-Math.max(plug.min.x,socket.min.x))/scale,overlapZmm:(Math.min(plug.max.z,socket.max.z)-Math.max(plug.min.z,socket.min.z))/scale});
  face('Socket pad backing '+x,box('tb-port-tongue').min.y-socket.max.y);face('Plug pad backing '+x,plug.min.y-box('tb-plug-tongue').max.y);
 }

 const{floodOwner}=await import('/src/data/flood-surface.ts'),{toshaliCordCurve}=await import('/src/data/toshali-bench-geometry.ts'),{toshaliLift}=await import('/src/data/toshali-bench-runtime.ts');
 const cord=s.root.getObjectByName('tb-keyboard-cord'),bodies=[];
 s.root.traverse(o=>{if(o.isMesh&&!('text'in o)&&floodOwner(o)!=='tb-lead')bodies.push({name:o.name||floodOwner(o),box:new Box3().setFromObject(o,true)});});
 let cordGap=Infinity,cordNearest='',cordProgress=0;
 for(let frame=0;frame<=80;frame++)for(const q of toshaliCordCurve(frame/80).getSpacedPoints(384)){
  q.applyMatrix4(cord.matrixWorld);
  for(const body of bodies){const gap=body.box.distanceToPoint(q)/scale-1.4;if(gap<cordGap){cordGap=gap;cordNearest=body.name;cordProgress=frame/80;}}
 }
 const fixtures=['terminal','keyboard','pattachitra','chandua','tarakasi'].map(id=>({id,box:box(id==='terminal'?'tb-terminal-placement':id==='keyboard'?'tb-keyboard-placement':'tb-card-'+id)})),separations=[];
 for(let i=0;i<fixtures.length;i++)for(let j=i+1;j<fixtures.length;j++){
  const a=fixtures[i],b=fixtures[j],gap=Math.max(b.box.min.x-a.box.max.x,a.box.min.x-b.box.max.x,b.box.min.z-a.box.max.z,a.box.min.z-b.box.max.z)/scale;
  separations.push({a:a.id,b:b.id,horizontalSeparationMm:gap});
 }
 let minimumTableGap=Infinity;
 for(const fixture of fixtures)for(let frame=0;frame<=80;frame++){
  const sample={...s.state,fitted:s.state.fitted.filter(id=>id!==fixture.id),clockUs:frame/80*2000000,motion:{kind:'mount',id:fixture.id,startUs:0,durationUs:2000000}};
  minimumTableGap=Math.min(minimumTableGap,(fixture.box.min.y-table.max.y)/scale+toshaliLift(sample,fixture.id));
 }
 return{rows,photos,clearances,contacts,cordSweep:{poses:81,samplesPerPose:385,minimumBoundingSurfaceGapMm:cordGap,nearest:cordNearest,progress:cordProgress,scope:'Circular cable envelope against conservative actual other-mesh bounds; own prepared connectors excluded.'},assemblySweep:{minimumTableGapMm:minimumTableGap,separations,scope:'Vertical-only fixture paths: positive X/Z separation of actual rendered group bounds prevents inter-fixture contact regardless of lift.'}};

});
for(const row of measurements.rows)assert.ok(Math.abs(row.measuredMm-row.expectedMm)<.001,JSON.stringify(row));
for(const photo of measurements.photos){assert.ok(Math.abs(photo.planeRatio-photo.imageRatio)<1e-8);assert.equal(photo.colorSpace,'srgb');}
for(const[side,gap]of Object.entries(measurements.clearances))assert.ok(gap>.6,side+' '+gap);
for(const c of measurements.contacts){assert.ok(Math.abs(c.gapMm)<.001,JSON.stringify(c));assert.ok(c.overlapXmm>.69);assert.ok(c.overlapZmm>5.99);}
assert.ok(measurements.cordSweep.minimumBoundingSurfaceGapMm>0,JSON.stringify(measurements.cordSweep));assert.ok(measurements.assemblySweep.minimumTableGapMm>-.001);for(const pair of measurements.assemblySweep.separations)assert.ok(pair.horizontalSeparationMm>0,JSON.stringify(pair));
require('node:fs').writeFileSync('/tmp/toshali-fixture-fit.json',JSON.stringify(measurements,null,2));
console.log('Actual seating faces PASS',measurements.rows.length,'max error mm',Math.max(...measurements.rows.map(r=>Math.abs(r.measuredMm-r.expectedMm))));console.log('Actual USB shell clearance and four mating contacts PASS',JSON.stringify(measurements.clearances),JSON.stringify(measurements.contacts));console.log('Cable insertion and vertical fixture bounds clear other bodies PASS',JSON.stringify(measurements.cordSweep),JSON.stringify(measurements.assemblySweep));console.log('All three photo planes preserve the original aspect ratio and sRGB colour');
await p.getByRole('button',{name:'Keyboard',exact:true}).click();await p.locator('.classbench-scene').screenshot({path:'/tmp/toshali-keyboard-fit.png'});assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);assert.deepEqual(bad,[]);
}finally{await Promise.race([b.close(),new Promise(r=>setTimeout(r,10000))]);}})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
