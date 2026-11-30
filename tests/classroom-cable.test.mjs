import{test}from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import fs from'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const{classroomCable:curve,classroomCableLength:length}=require('../src/data/classroom-cable.ts'),{classContact:contact,classRailPoint:rail,classRangeNets:nets}=require('../src/data/classroom-circuit.ts'),{unoR3HeaderPoint:header}=require('../src/data/bluetooth-car-layout.ts');
const tip=p=>[p[0],p[1]+5.5,p[2]],uno=(bench,name)=>{const p=header(name),at=bench==='switch'?[-70,10,-70]:[-110,10,-250];return tip(p.map((v,i)=>v*50+at[i]));};
const leads=[
 ['d2',uno('switch','D2'),tip(contact('switch','B24'))],
 ['d9',uno('switch','D9'),tip(contact('switch','B11'))],
 ['ground',uno('switch','GND-D'),tip(rail('switch','front-ground',0))],
 ['led-return',tip(contact('switch','B16')),tip(rail('switch','front-ground',18))],
 ['switch-return',tip(contact('switch','J24')),tip(rail('switch','front-ground',23))],
 ...nets.flatMap((n,i)=>[[n.id+'-source',uno('range',n.uno),tip(contact('range','B'+(n.column+1)))],[n.id+'-sensor',[-3.81+i*2.54,26.5,-300],tip(contact('range','D'+(n.column+1))),true]])
];
test('all thirteen jumper centrelines keep their physical length throughout sequential insertion',()=>{
 assert.equal(leads.length,13);
 for(const[id,a,b,sensor=false]of leads){
  const fixed=length(a,b,sensor);
  for(let frame=0;frame<=40;frame++){
   const t=frame/40,smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},from=1-smooth(2*t),to=1-smooth(2*t-1),start=[a[0],a[1]+(sensor?-8:70)*from,a[2]],end=[b[0],b[1]+70*to,b[2]],c=curve(start,end,fixed,sensor),points=c.getPoints(2048);
   const measured=points.slice(1).reduce((n,p,i)=>n+p.distanceTo(points[i]),0);
   assert.ok(Math.abs(measured-fixed)<.06,id+' length '+measured+' versus '+fixed);
   assert.ok(points[0].distanceTo({x:start[0],y:start[1],z:start[2]})<1e-8);
   assert.ok(points.at(-1).distanceTo({x:end[0],y:end[1],z:end[2]})<1e-8);
   assert.ok(points.every(p=>p.y>=Math.min(start[1],end[1])-9),id+' tabletop clearance');
   const tangent=c.getTangent(0);assert.ok(sensor?tangent.y<-.99:tangent.y>.99,id+' connector exit');
   assert.ok(c.getTangent(1).y<-.99,id+' final male entry');
  }
 }
});
test('a lead that cannot span its endpoints fails explicitly',()=>assert.throws(()=>curve([0,0,0],[100,0,0],20),RangeError));
