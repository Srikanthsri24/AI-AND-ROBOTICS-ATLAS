import{test}from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import fs from'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const{classroomUsbCable:cable,classroomUsbCableLength:length}=require('../src/data/classroom-usb-cable.ts'),{classroomInitial:initial,classroomAdvance:advance,classroomCancel:cancel,classroomPause:pause}=require('../src/data/classroom-workshop-runtime.ts'),{classroomUsbPort:port,classroomUsbPose:pose}=require('../src/data/classroom-workshop-usb.ts');
test('both USB cords keep their length and remain above the table at 81 insertion poses',()=>{
 for(const station of['switch','range']){
  const start={...initial(),motion:{kind:'usb',station,startUs:0,durationUs:1800000}},fixed=length(station),pc=station==='switch'?[70,-125]:[100,-260];
  for(let i=0;i<=80;i++){
   const s=advance(start,1800*i/80),curve=cable(s,station),points=curve.getPoints(2048),measured=points.slice(1).reduce((n,p,j)=>n+p.distanceTo(points[j]),0),p=port(station),offset=pose(s,station),end=[p[0]+offset[0]-16,p[1]+offset[1],p[2]+offset[2]];
   assert.ok(Math.abs(measured-fixed)<.06,station+' cord stretch '+(measured-fixed));
   assert.deepEqual(points[0].toArray(),[pc[0]-66,3.4,pc[1]]);
   points.at(-1).toArray().forEach((v,j)=>assert.ok(Math.abs(v-end[j])<1e-10));
   assert.ok(Math.min(...points.map(p=>p.y))>=1.2,station+' insulation touches table');
  }
 }
});
test('pause preserves the cord pose; cancellation restores the staged lead without changing length',()=>{
 const s={...initial(),motion:{kind:'usb',station:'switch',startUs:0,durationUs:1800000}},moving=advance(s,800),held=pause(moving);
 assert.deepEqual(cable(advance(held,9000),'switch').getPoints(32),cable(moving,'switch').getPoints(32));
 assert.deepEqual(cable(cancel(moving),'switch').getPoints(32),cable(initial(),'switch').getPoints(32));
});
