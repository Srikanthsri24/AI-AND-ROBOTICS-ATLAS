const{chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-crash-reporter']});try{
 const p=await browser.newPage({viewport:{width:1500,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:5190/scripts/fixtures/classroom-workshop.html');await p.waitForFunction(()=>window.__classroomWorkshop?.root?.parent);
 let placed=0;for(const id of['switch','range','route']){await p.getByRole('button',{name:'Place: '+id+' station',exact:true}).click();await p.waitForFunction(n=>window.__classroomWorkshop.state.fitted.length===n&&!window.__classroomWorkshop.state.motion,++placed);}await require('./lib/classroom-assembly.cjs')(p);
 const fit=await p.evaluate(async()=>{
 const{Box3,Matrix4,Vector3}=await import('/node_modules/three/build/three.module.js'),{classContact,classRailPoint,classBreadboardAt,classBoardTieId}=await import('/src/data/classroom-circuit.ts'),s=window.__classroomWorkshop;s.root.updateWorldMatrix(true,true);
 const tests=[
 ['switch','class-d2-jumper-to-pin','B24'],['switch','class-d9-jumper-to-pin','B11'],
 ['switch','class-led-ground-from-pin','B16'],['switch','class-button-ground-from-pin','J24'],
 ['switch','class-uno-ground-to-pin','rail:0'],['switch','class-led-ground-to-pin','rail:18'],['switch','class-button-ground-to-pin','rail:23'],
 ['switch','class-led-anode','E15'],['switch','class-led-cathode','E16'],
 ['switch','class-resistor-lead-0','A11'],['switch','class-resistor-lead-1','A15'],
 ...[-1,1].flatMap(bank=>[23,25].map(col=>['switch','class-tactile-leg-'+bank+'-'+col,(bank<0?'E':'F')+(col+1)])),
 ...[['vcc',5],['trigger',11],['echo',17],['ground',23]].flatMap(([id,col])=>[['range','class-range-'+id+'-uno-to-pin','B'+col],['range','class-range-'+id+'-sensor-contact-pin','D'+col]])
 ];
 function instanceBox(mesh,i){const m=new Matrix4();mesh.getMatrixAt(i,m);return new Box3().setFromBufferAttribute(mesh.geometry.attributes.position).applyMatrix4(m).applyMatrix4(mesh.matrixWorld);}
 return tests.map(([bench,name,hole])=>{
 const mesh=s.root.getObjectByName(name);if(!mesh)throw Error('Missing inserted part '+name);
 const bb=s.root.getObjectByName('class-'+bench+'-bb-assembly'),at=classBreadboardAt[bench],rail=hole.startsWith('rail:'),slot=rail?+hole.slice(5):null,match=rail?null:/^([A-J])(\d+)$/.exec(hole),row=rail?slot:'ABCDEFGHIJ'.indexOf(match[1])%5,bank=rail?null:match[1]<='E'?-1:1;
 const contact=rail?classRailPoint(bench,'front-ground',slot):classContact(bench,hole),expected=bb.localToWorld(new Vector3(contact[0]-at[0],4.5,contact[2]-at[2]));
 let box;if(mesh.geometry.type==='TubeGeometry'){const attr=mesh.geometry.attributes.position;box=new Box3();for(let i=attr.count-(mesh.geometry.parameters.radialSegments+1);i<attr.count;i++)box.expandByPoint(new Vector3().fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld));}else box=new Box3().setFromObject(mesh,true);
 const centre=box.getCenter(new Vector3()),owner=s.root.getObjectByName(rail?'class-switch-bb-rail-front-ground':classBoardTieId(bench,+match[2]-1,bank)),bars=owner.children.find(o=>o.isInstancedMesh&&o.geometry.parameters?.height===.8),clips=owner.children.find(o=>o.isInstancedMesh&&o.geometry.parameters?.width===.12),left=instanceBox(clips,row*2),right=instanceBox(clips,row*2+1),bar=instanceBox(bars,0);
 return{name,hole,axisErrorMm:Math.hypot(centre.x-expected.x,centre.z-expected.z)/.003,tipErrorMm:Math.abs(box.min.y-expected.y)/.003,barGapMm:(box.min.y-bar.max.y)/.003,leftContactGapMm:(box.min.x-left.max.x)/.003,rightContactGapMm:(right.min.x-box.max.x)/.003};
 });
 });
 for(const row of fit){assert.ok(row.axisErrorMm<.001,JSON.stringify(row));assert.ok(row.tipErrorMm<.001,JSON.stringify(row));assert.ok(Math.abs(row.barGapMm)<.001,JSON.stringify(row));assert.ok(Math.abs(row.leftContactGapMm)<.001,JSON.stringify(row));assert.ok(Math.abs(row.rightContactGapMm)<.001,JSON.stringify(row));}
 require('node:fs').writeFileSync('/tmp/classroom-contact-fit.json',JSON.stringify(fit,null,2)+'\n');console.log('Actual rendered inserted-contact fits PASS',{tips:fit.length,maxAxisErrorMm:Math.max(...fit.map(p=>p.axisErrorMm)),maxTipErrorMm:Math.max(...fit.map(p=>p.tipErrorMm)),maxBarGapMm:Math.max(...fit.map(p=>Math.abs(p.barGapMm))),maxSpringGapMm:Math.max(...fit.flatMap(p=>[Math.abs(p.leftContactGapMm),Math.abs(p.rightContactGapMm)]))});
 const before=await p.evaluate(()=>JSON.stringify(window.__classroomWorkshop.state));await p.getByRole('button',{name:'See inside the housings',exact:true}).click();await p.waitForFunction(()=>window.__classroomWorkshop.root.getObjectByName('class-switch-bb-openings').material.transparent);
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__classroomWorkshop.state)),before);
 await p.getByRole('button',{name:'Switch contacts',exact:true}).click();await p.locator('.classbench-scene').screenshot({path:'/tmp/classroom-switch-contact-interiors.png'});
 await p.getByRole('button',{name:'Range contacts',exact:true}).click();await p.locator('.classbench-scene').screenshot({path:'/tmp/classroom-range-contact-interiors.png'});
 await p.getByRole('button',{name:'Leave classroom preview',exact:true}).click();await p.locator('canvas').waitFor({state:'detached'});await p.getByRole('button',{name:'Return to classroom preview',exact:true}).click();await p.waitForFunction(()=>window.__classroomWorkshop.root?.parent&&window.__classroomWorkshop.root.getObjectByName('class-switch-bb-openings').material.transparent);assert.equal(await p.getByRole('button',{name:'Hide contact interiors',exact:true}).count(),1);
 await p.getByRole('button',{name:'Start a new classroom',exact:true}).click();await p.getByRole('button',{name:'See inside the housings',exact:true}).waitFor();await p.waitForFunction(()=>!window.__classroomWorkshop.root.getObjectByName('class-switch-bb-openings').material.transparent);
 assert.deepEqual(errors,[]);console.log('Cutaway changes inspection only, survives navigation and resets to opaque housings PASS');
 }finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,10000))]);}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
