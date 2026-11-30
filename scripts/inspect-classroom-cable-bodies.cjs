const{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const p=await browser.newPage({viewport:{width:1500,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5190/scripts/fixtures/classroom-workshop.html');await p.waitForFunction(()=>window.__classroomWorkshop?.root?.parent);
 let placed=0;for(const id of['switch','range','route']){await p.getByRole('button',{name:'Place: '+id+' station',exact:true}).click();await p.waitForFunction(n=>window.__classroomWorkshop.state.fitted.length===n&&!window.__classroomWorkshop.state.motion,++placed);}await require('./lib/classroom-assembly.cjs')(p);

 const result=await p.evaluate(async()=>{
 const{Box3,Vector3,Triangle,Matrix4}=await import('/node_modules/three/build/three.module.js'),{floodOwner}=await import('/src/data/flood-surface.ts'),s=window.__classroomWorkshop;
 s.root.updateWorldMatrix(true,true);const meshes=[],cables=[],triangles=new Map();
 s.root.traverse(o=>{if(o.isMesh&&!('text'in o)&&o.geometry?.attributes.position){meshes.push({object:o,box:new Box3().setFromObject(o,true),owner:floodOwner(o)});if(o.name.endsWith('-insulation')||o.name.endsWith('-cord'))cables.push(o);}});
 function surface(mesh){
  if(triangles.has(mesh))return triangles.get(mesh);const list=[],g=mesh.geometry,attr=g.attributes.position,index=g.index,instances=mesh.isInstancedMesh?mesh.count:1;
  for(let instance=0;instance<instances;instance++){const world=mesh.matrixWorld.clone();if(mesh.isInstancedMesh){const local=new Matrix4();mesh.getMatrixAt(instance,local);world.multiply(local);}
   const count=index?index.count:attr.count;
   for(let i=0;i<count;i+=3){const points=[0,1,2].map(j=>new Vector3().fromBufferAttribute(attr,index?index.getX(i+j):i+j).applyMatrix4(world));list.push(new Triangle(...points));}
  }
  triangles.set(mesh,list);return list;
 }

 const{classAssemblySteps}=await import('/src/data/classroom-assembly.ts'),{classroomCable}=await import('/src/data/classroom-cable.ts'),{classroomUsbCable}=await import('/src/data/classroom-usb-cable.ts');
 const order=new Map(classAssemblySteps.map((step,i)=>[step.partId,i]));
 function query(points,owner,radius,stepIndex=Infinity){
  let closest=Infinity,nearest='',at=0;
  for(const body of meshes){
   if(body.owner===owner)continue;
   if((order.get(body.owner)??-1)>=stepIndex)continue;
   const relevant=points.map((q,i)=>({q,i})).filter(({q})=>body.box.distanceToPoint(q)<(radius+2)*.003);
   if(!relevant.length)continue;
   const faces=surface(body.object),hit=new Vector3();
   for(const{q,i}of relevant)for(const tri of faces){tri.closestPointToPoint(q,hit);const gap=q.distanceTo(hit)/.003-radius;if(gap<closest){closest=gap;nearest=body.object.name||body.owner;at=i/(points.length-1);}}
  }
  return{minimumSampledSurfaceGapMm:closest,nearest,at};
 }
 const rows=[],motionRows=[],collisions=[];
 for(const cable of cables){
  const radius=cable.name.endsWith('-cord')?1.2:.65,owner=floodOwner(cable),path=cable.geometry.parameters.path,worldPoints=c=>c.getSpacedPoints(128).map(q=>q.applyMatrix4(cable.matrixWorld));
  const fitted={cable:cable.name,...query(worldPoints(path),owner,radius)};
  rows.push(fitted);if(fitted.minimumSampledSurfaceGapMm<-.02)collisions.push(fitted);
  let worst={cable:cable.name,minimumSampledSurfaceGapMm:Infinity,nearest:'',at:0,progress:0};
  const a=path.getPoint(0).toArray(),b=path.getPoint(1).toArray(),fixed=Math.round(path.getLength()),sensor=owner.endsWith('-sensor'),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  for(let frame=0;frame<=80;frame++){
   const t=frame/80,from=1-smooth(2*t),to=1-smooth(2*t-1);
   const curve=cable.name.endsWith('-cord')?classroomUsbCable({...s.state,powered:[],clockUs:t*1800000,motion:{kind:'usb',station:owner.includes('switch')?'switch':'range',startUs:0,durationUs:1800000}},owner.includes('switch')?'switch':'range'):classroomCable([a[0],a[1]+(sensor?-8:70)*from,a[2]],[b[0],b[1]+70*to,b[2]],fixed,sensor);
   const found=query(worldPoints(curve),owner,radius,order.get(owner)??Infinity);
   if(found.minimumSampledSurfaceGapMm<worst.minimumSampledSurfaceGapMm)worst={cable:cable.name,...found,progress:t};
  }
  motionRows.push(worst);console.log('Body sweep sampled',cable.name);
  if(worst.minimumSampledSurfaceGapMm<-.02)collisions.push(worst);
 }
 return{scope:'Fitted scene and 81 assembly poses per cable; circular cable envelopes against actual native mesh triangles sampled at 129 centreline points. Own connector and not-yet-assembled wire owners excluded. Positive Infinity is serialized as null and means no candidate within the 2 mm search band. Values above 2 mm are minima among candidate triangles only, not global minima; omitted mesh bounds lie outside that band.',rows,motionRows,collisions};

 });
 require('node:fs').writeFileSync('/tmp/classroom-body-clearance.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));assert.equal(result.rows.length,15);assert.deepEqual(result.collisions,[]);
 assert.deepEqual(errors,[]);
 }finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))]);}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
