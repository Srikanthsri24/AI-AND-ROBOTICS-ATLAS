import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-reference-jumpers.ts'),loom=require('../src/data/greenhouse-loom-routing.ts');
test('each reference wire fits its actual terminals without stretching during six ordered actions',()=>{
 for(let cursor=0;cursor<=6;cursor+=.25){const state=d.greenhouseReferencePose(cursor);for(const j of d.greenhouseReferenceJumpers){const path=d.greenhouseReferenceLead(j.id,state);assert.ok(Math.abs(path.getLength()-d.greenhouseReferenceLength(j.id))<1e-6);for(let i=0;i<2;i++){const p=path.getPoint(i),e=j.ends[i];assert.ok(Math.abs(p.x-e.at[0])<1e-8&&Math.abs(p.z-e.at[2])<1e-8);const phase=state[j.id][i],withdrawal=12*(1-phase*phase*(3-2*phase));assert.ok(Math.abs(p.y-e.tip-14-withdrawal)<1e-8);}}}
 for(const invalid of[-1,6.1,NaN,Infinity])assert.throws(()=>d.greenhouseReferencePose(invalid));
});
test('open reference jumpers interrupt sensors and driver commands in the real circuit graph',()=>{
 const {greenhouseWires,greenhouseCircuit}=require('../src/data/greenhouse-circuit.ts'),all=new Set(greenhouseWires.map(w=>w[0]));
 const circuit=wires=>greenhouseCircuit({wires,shieldSeated:true,usbSeated:true,usbOn:true,barrelSeated:true,loadOn:true});
 for(const j of d.greenhouseReferenceJumpers){const actual=greenhouseWires.find(w=>w[0]===j.id);assert.deepEqual(new Set(j.nodes),new Set(actual.slice(1,3)));const removed=new Set(all);removed.delete(j.id);const result=circuit(removed);if(j.id==='common-ground'){assert.equal(result.pump.reference,false);assert.equal(result.fan.reference,false);assert.equal(result.soil,true);}else{assert.equal(result.soil,false);assert.equal(result.temperature,false);assert.equal(result.load,true);}}
 const complete=circuit(all);assert.equal(complete.soil,true);assert.equal(complete.temperature,true);assert.equal(complete.pump.reference,true);assert.equal(complete.fan.reference,true);
});
function distance(p,q,a,b){const u=q.clone().sub(p),v=b.clone().sub(a),r=p.clone().sub(a),aa=u.dot(u),ee=v.dot(v),uv=u.dot(v),c=u.dot(r),f=v.dot(r),clamp=x=>Math.max(0,Math.min(1,x));let s=aa*ee-uv*uv>1e-16?clamp((uv*f-c*ee)/(aa*ee-uv*uv)):0,t=(uv*s+f)/ee;if(t<0){t=0;s=clamp(-c/aa);}else if(t>1){t=1;s=clamp((uv-c)/aa);}return p.clone().addScaledVector(u,s).distanceTo(a.clone().addScaledVector(v,t));}
function cells(p,q,padding=0){const result=[];for(let x=Math.floor((Math.min(p.x,q.x)-padding)/3);x<=Math.floor((Math.max(p.x,q.x)+padding)/3);x++)for(let y=Math.floor((Math.min(p.y,q.y)-padding)/3);y<=Math.floor((Math.max(p.y,q.y)+padding)/3);y++)for(let z=Math.floor((Math.min(p.z,q.z)-padding)/3);z<=Math.floor((Math.max(p.z,q.z)+padding)/3);z++)result.push(x+':'+y+':'+z);return result;}

test('all reference routes stay separate from one another and both fitted sensor harnesses',()=>{
 function sample(curve,radius,key){const p=curve.getSpacedPoints(1600),hash=new Map();for(let i=0;i<1600;i++)for(const cell of cells(p[i],p[i+1],1)){if(!hash.has(cell))hash.set(cell,[]);hash.get(cell).push(i);}return{p,hash,radius,key};}
 const fixed=[];for(const kind of ['soil','temperature'])for(const channel of loom.greenhouseLoomChannels)fixed.push(sample(loom.greenhouseLoomLead(kind,channel,1,1).curve,kind==='soil'?.45:.3,kind+channel));
 for(let c=0;c<=24;c++){const state=d.greenhouseReferencePose(c/4),current=d.greenhouseReferenceJumpers.map(j=>sample(d.greenhouseReferenceLead(j.id,state),.45,j.id));for(let i=0;i<3;i++){const a=current[i];for(const b of [...fixed,...current.slice(i+1)])for(let n=0;n<1600;n++){const candidates=new Set(cells(a.p[n],a.p[n+1]).flatMap(cell=>b.hash.get(cell)??[]));for(const k of candidates){const gap=distance(a.p[n],a.p[n+1],b.p[k],b.p[k+1]);assert.ok(gap>a.radius+b.radius,JSON.stringify({cursor:c/4,a:a.key,b:b.key,gap,point:a.p[n].toArray()}));}}}}
});
