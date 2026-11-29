import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const {gpsWireCurve}=require('../src/data/gps-alert-wire-motion.ts');
const control=curve=>curve.curves.map(c=>c.isLineCurve3?[c.v1.toArray(),c.v2.toArray()]:[c.v0.toArray(),c.v1.toArray(),c.v2.toArray()]);
const bounds=p=>[0,1,2].map(i=>[Math.min(...p.map(v=>v[i])),Math.max(...p.map(v=>v[i]))]);
const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
const divide=p=>p.length===2?[[p[0],mid(p[0],p[1])],[mid(p[0],p[1]),p[1]]]:[[p[0],mid(p[0],p[1]),mid(mid(p[0],p[1]),mid(p[1],p[2]))],[mid(mid(p[0],p[1]),mid(p[1],p[2])),mid(p[1],p[2]),p[2]]];
function clear(a,b,depth=0){const x=bounds(a),y=bounds(b),gap=x.reduce((sum,v,i)=>sum+Math.max(0,v[0]-y[i][1],y[i][0]-v[1])**2,0);if(gap>1.3**2+1e-8)return true;if(depth===20)return false;const size=p=>bounds(p).reduce((s,v)=>s+(v[1]-v[0])**2,0);return size(a)>size(b)?divide(a).every(half=>clear(half,b,depth+1)):divide(b).every(half=>clear(a,half,depth+1));}
test('all eight cable jackets clear at every integer receiver-end fitting pose',()=>{
 const cached=new Map(),route=(index,lift)=>{const key=index+':'+lift;if(!cached.has(key))cached.set(key,control(gpsWireCurve(index,lift)));return cached.get(key);};
 // Exact convex-hull bounds enclose each continuous line/Bezier span, avoiding a
 // false pass from sampling sparse points along an intersecting cable.
 for(let moving=0;moving<8;moving++)for(let lift=0;lift<=12;lift++)for(let other=0;other<8;other++)if(other!==moving){const fixed=other<moving?0:12;for(const a of route(moving,lift))for(const b of route(other,fixed))assert.ok(clear(a,b),`1.3 mm jacket clearance: wire ${moving} at ${lift} mm against ${other} at ${fixed} mm`);}
});
