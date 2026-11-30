import{test}from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import fs from'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const{toshaliCordCurve:curve,toshaliPlugZ:plugZ}=require('../src/data/toshali-bench-geometry.ts');
test('keyboard lead retains its 260 mm centreline and both endpoints across 81 insertion poses',()=>{
 for(let i=0;i<=80;i++){const p=i/80,c=curve(p),points=c.getPoints(2048),measured=points.slice(1).reduce((sum,q,j)=>sum+q.distanceTo(points[j]),0);
 assert.ok(Math.abs(measured-260)<.03);assert.deepEqual(points[0].toArray(),[-310,44,41]);assert.ok(points.at(-1).distanceTo({x:-300,y:43,z:-110+plugZ(p)+24})<1e-10);assert.ok(Math.min(...points.map(q=>q.y))>37.4,'cable insulation must clear the 36 mm table top');
 }
 assert.throws(()=>curve(-.1),RangeError);assert.throws(()=>curve(NaN),RangeError);assert.equal(plugZ(0),88);assert.equal(plugZ(1),70);
});
