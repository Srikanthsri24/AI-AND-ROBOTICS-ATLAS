import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText,f);
const W=require('../src/data/motion-pick-motor-wires.ts'),L=require('../src/data/motion-pick-rover-layout.ts'),{Vector3}=require('three');
test('four unique prepared leads match the real motor terminals, dedicated holes and driver outputs',()=>{
 assert.deepEqual(W.motionMotorLinks.map(l=>l.pin),['A01','A02','B01','B02']);assert.deepEqual(W.motionMotorLinks.map(l=>l.hole.x),[-81,-68,68,81]);assert.equal(new Set(W.motionMotorWireParts.map(p=>p.id)).size,12);
 for(const l of W.motionMotorLinks){const r=W.motionMotorFitted(l.index);assert.deepEqual(r.pin.toArray(),L.motionDriverPin(l.pin));assert(r.curve.getPoint(0).distanceTo(l.terminalPoint.clone().add(new Vector3(0,0,1.8)))<1e-8);assert(r.curve.getPoint(1).distanceTo(r.plug.clone().add(new Vector3(0,8.05,0)))<1e-8);assert(Math.hypot(1.225,1.225)<l.hole.radius);}
});
test('prepared length and both physical endpoints are retained throughout inverted feed, carry, turn and seating',()=>{
 for(let i=0;i<4;i++)for(let n=0;n<=100;n++){
  const p=W.motionMotorFeedPose(i,n/100),l=W.motionMotorLinks[i],end=new Vector3(0,8.05,0).applyQuaternion(p.rotation).add(p.plug);
  assert(Math.abs(p.curve.getLength()-p.length)<.002,`${i}/${n}: length ${p.curve.getLength()-p.length}`);assert(p.curve.getPoint(0).distanceTo(l.terminalPoint.clone().add(new Vector3(0,0,1.8)))<1e-7);assert(p.curve.getPoint(1).distanceTo(end)<1e-7);
  assert(p.curve.getTangentAt(1).dot(new Vector3(0,-1,0).applyQuaternion(p.rotation))>.995,`${i}/${n}: connector exit tangent`);
  if(n<=42){assert.equal(p.plug.x,l.hole.x);assert.equal(p.plug.z,l.hole.z);assert(new Vector3(0,1,0).applyQuaternion(p.rotation).y<-.999);}
 }
});
test('the insulated cable crosses the plate only inside its own actual bore and stays off the floor',()=>{
 for(let i=0;i<4;i++)for(const t of W.motionMotorFeedSamples){const p=W.motionMotorFeedPose(i,t),h=W.motionMotorLinks[i].hole;
  for(let k=0;k<=1600;k++){const v=p.curve.getPointAt(k/1600);assert(v.y>=.65,`${i}/${t}: floor`);if(v.y>=35-.65&&v.y<=38+.65)assert(Math.hypot(v.x-h.x,v.z-h.z)+.65<h.radius,`${i}/${t}: plate outside bore ${v.toArray()}`);}
 }
});
test('fitting is sequential, cannot run with any source on, and pauses without automatic resumption',()=>{
 const A=require('../src/data/motion-pick-motor-assembly.ts');let s=A.motionMotorAssemblyInitial();assert.deepEqual(A.motionMotorAssemblyNext(s),s);assert.deepEqual(A.motionMotorAssemblyPlay(s,true),s);
 s=A.motionMotorAssemblyPlay(s);s=A.motionMotorAssemblyTick(s,100);assert(s.progress>0);const held=A.motionMotorAssemblyTick(s,100,true);assert(!held.playing);assert.equal(held.progress,s.progress);assert.deepEqual(A.motionMotorAssemblyTick(held,100),held);
 s=held;for(let i=0;i<4;i++){s=A.motionMotorAssemblyPlay(s);while(s.playing)s=A.motionMotorAssemblyTick(s,100);assert.equal(s.completed,i+1);assert.equal(s.progress,1);s=A.motionMotorAssemblyNext(s);}
 assert.equal(s.completed,4);assert.equal(s.current,3);assert.deepEqual(A.motionMotorAssemblyPlay(s),s);
});
test('pose inspection does not complete an action or unlock Next',()=>{
 const A=require('../src/data/motion-pick-motor-assembly.ts'),s=A.motionMotorAssemblyInitial();assert.deepEqual(A.motionMotorAssemblyPoses(s,1),[0,0,1,0]);assert.equal(s.completed,0);assert.deepEqual(A.motionMotorAssemblyNext(s),s);assert.deepEqual(A.motionMotorAssemblyReset(s,true),s);
});

test('wire poses stay continuous at feeding, carry, turning and seating boundaries',()=>{
 for(let i=0;i<4;i++)for(const boundary of[.42,.60,.75,.85,1]){const a=W.motionMotorFeedPose(i,boundary-1e-7),b=W.motionMotorFeedPose(i,Math.min(1,boundary+1e-7));for(let n=0;n<=200;n++)assert(a.curve.getPointAt(n/200).distanceTo(b.curve.getPointAt(n/200))<.03,`${i}/${boundary}: moving cable jumped`);assert(a.plug.distanceTo(b.plug)<.01);}
});

test('the rendered cable surface clears its own stepped connector housing throughout feeding and turning',()=>{
 const {TubeGeometry}=require('three');for(let i=0;i<4;i++)for(let n=0;n<=100;n++){
  const p=W.motionMotorFeedPose(i,n/100),geometry=new TubeGeometry(p.curve,800,.65,12),a=geometry.attributes.position,inverse=p.rotation.clone().invert();
  try{for(let k=0;k<a.count;k++){const v=new Vector3().fromBufferAttribute(a,k).sub(p.plug).applyQuaternion(inverse),bore=v.y<=4.1?.5:.8;
   assert(!(v.y>1e-4&&v.y<8-1e-4&&Math.abs(v.x)<1.225-1e-4&&Math.abs(v.z)<1.225-1e-4&&(Math.abs(v.x)>bore+1e-4||Math.abs(v.z)>bore+1e-4)),`${i}/${n}: insulation inside connector plastic`);
  }}finally{geometry.dispose();}
 }
});
