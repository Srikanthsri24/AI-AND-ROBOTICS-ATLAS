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
  const fixed=length(a,b,sensor,id==='echo-source'?30:id==='ground-source'?-40:id==='vcc-sensor'?20:0);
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
function segmentGap(p1,q1,p2,q2){
 const d1=q1.clone().sub(p1),d2=q2.clone().sub(p2),r=p1.clone().sub(p2),a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r),c=d1.dot(r),b=d1.dot(d2),den=a*e-b*b;
 let s=den>1e-16?Math.max(0,Math.min(1,(b*f-c*e)/den)):0,t=(b*s+f)/e;
 if(t<0){t=0;s=Math.max(0,Math.min(1,-c/a));}else if(t>1){t=1;s=Math.max(0,Math.min(1,(b-c)/a));}
 return p1.clone().addScaledVector(d1,s).distanceTo(p2.clone().addScaledVector(d2,t));
}
test('completed jumper insulation has separate physical clearance',()=>{
 const points=leads.map(([id,a,b,sensor])=>curve(a,b,length(a,b,sensor,id==='echo-source'?30:id==='ground-source'?-40:id==='vcc-sensor'?20:0),sensor).getPoints(160));let worst=Infinity;
 for(let i=0;i<leads.length;i++)for(let j=i+1;j<leads.length;j++){
  if((i<5)!==(j<5))continue;let gap=Infinity;
  for(let x=0;x<points[i].length-1;x++)for(let y=0;y<points[j].length-1;y++)gap=Math.min(gap,segmentGap(points[i][x],points[i][x+1],points[j][y],points[j][y+1]));
  worst=Math.min(worst,gap);if(gap<1.8)console.log('CABLE_PAIR',leads[i][0],leads[j][0],gap);
 }
 assert.ok(worst>1.6,'Completed cables need insulation clearance: '+worst);console.log('WORST_CABLE_GAP',worst);
});
test('sampled sequential insertion clears all already seated jumper insulation',()=>{
 const order=['d9','d2','ground','led-return','switch-return','vcc-source','ground-source','trigger-source','vcc-sensor','trigger-sensor','echo-source','echo-sensor','ground-sensor'];
 const actual=require('../src/data/classroom-assembly.ts').classAssemblySteps.filter(p=>p.station==='range'&&p.kind==='wire').map(p=>p.id.replace('range-',''));
 assert.deepEqual(actual,order.slice(5),'The checked motion order must match the real learner controls');
 const seated=[];let worst=Infinity,which='';
 for(const id of order){let leadWorst=Infinity;
  const index=leads.findIndex(p=>p[0]===id),[,a,b,sensor]=leads[index],fixed=length(a,b,sensor,id==='echo-source'?30:id==='ground-source'?-40:id==='vcc-sensor'?20:0);
  for(let frame=0;frame<=80;frame++){
   const t=frame/80,smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},from=1-smooth(2*t),to=1-smooth(2*t-1),start=[a[0],a[1]+(sensor?-8:70)*from,a[2]],end=[b[0],b[1]+70*to,b[2]],points=curve(start,end,fixed,sensor).getPoints(128);
   for(const prior of seated){if((index<5)!==(prior.index<5))continue;let gap=Infinity;
    for(let x=0;x<points.length-1;x++)for(let y=0;y<prior.points.length-1;y++)gap=Math.min(gap,segmentGap(points[x],points[x+1],prior.points[y],prior.points[y+1]));
    leadWorst=Math.min(leadWorst,gap);if(gap<worst){worst=gap;which=id+' against '+leads[prior.index][0]+' at '+t;}
   }
  }
  if(leadWorst<1.8)console.log('MOVING_LEAD',id,leadWorst);seated.push({index,points:curve(a,b,fixed,sensor).getPoints(128)});
 }
 assert.ok(worst>1.8,'Moving insulation overlap: '+worst+' '+which);console.log('MOVING_CABLE_GAP',worst,which);
});
