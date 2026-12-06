// Sampled capsule check: detects route intersections; not a continuous swept-volume proof.
const fs=require('node:fs'),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const h=require('../src/data/ble-arm-harness.ts'),{raArmNeutral}=require('../src/data/rover-arm-mechanics.ts');
function distance(p,q,a,b){const u=q.clone().sub(p),v=b.clone().sub(a),w=p.clone().sub(a),A=u.dot(u),B=u.dot(v),C=v.dot(v),D=u.dot(w),E=v.dot(w),den=A*C-B*B;let s=den>1e-12?Math.max(0,Math.min(1,(B*E-C*D)/den)):0,t=(B*s+E)/C;if(t<0){t=0;s=Math.max(0,Math.min(1,-D/A));}else if(t>1){t=1;s=Math.max(0,Math.min(1,(B-D)/A));}return w.addScaledVector(u,s).addScaledVector(v,-t).length();}
function check(a,segments=1000,movingOnly=false){const curves=Array.from({length:6},(_,ch)=>h.bleArmHarnessRows.map(r=>({id:ch+'-'+r.id,curve:(()=>{const c=movingOnly?h.bleArmExtensionBuilder(ch,r.id,a,0,0)(40):h.bleArmExtensionCurve(ch,r.id,a);return movingOnly?c.curves[0]:c;})()}))).flat();return inspectCurves(curves,segments);}
function inspectCurves(curves,segments=1000,threshold=1.05){const grid=new Map(),fail=new Map();let min=Infinity;
for(let c=0;c<curves.length;c++){const points=curves[c].curve.getSpacedPoints(segments);for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],low=a.clone().min(b).addScalar(-threshold),high=a.clone().max(b).addScalar(threshold),seen=new Set();for(let x=Math.floor(low.x/6);x<=Math.floor(high.x/6);x++)for(let y=Math.floor(low.y/6);y<=Math.floor(high.y/6);y++)for(let z=Math.floor(low.z/6);z<=Math.floor(high.z/6);z++){const key=x+','+y+','+z,cell=grid.get(key)||[];for(const other of cell){if(other.c===c&&Math.abs(other.i-i)<8)continue;const check=other.c+':'+other.i;if(seen.has(check))continue;seen.add(check);const gap=distance(a,b,other.a,other.b);min=Math.min(min,gap);if(gap<threshold-1e-8){const pair=curves[other.c].id+' / '+curves[c].id,old=fail.get(pair);if(!old||old.gap>gap)fail.set(pair,{gap,at:a.toArray(),i,otherI:other.i});}}cell.push({c,i,a,b});grid.set(key,cell);}}}
return {min,fail:[...fail]};}
module.exports={check,inspectCurves};
if(require.main===module){if(process.argv.includes('--pose')){
 const value=process.argv[process.argv.indexOf('--pose')+1],pose=Number(value);
 if(value===undefined||!Number.isInteger(pose)||pose<0||pose>=243)throw new RangeError('--pose requires a grid index from 0 to 242');
 const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');
 const a=cal.map((c,i)=>i<5?c.minAngle+(c.maxAngle-c.minAngle)*(Math.floor(pose/3**i)%3)/2:c.minAngle),result=check(a);
 console.log(JSON.stringify({pose,angles:a,...result}));if(result.fail.length)process.exitCode=1;
}else if(process.argv.includes('--corners')){
 const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');let failed=0;
 for(let mask=0;mask<32;mask++){const a=cal.map((c,i)=>mask&(1<<i)?c.maxAngle:c.minAngle),result=check(a);console.log(JSON.stringify({mask,...result}));if(result.fail.length)failed++;}
 if(failed)process.exitCode=1;
}else if(process.argv.includes('--grid')){
 const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');let failed=0;
 for(let pose=0;pose<243;pose++){const a=cal.map((c,i)=>i<5?c.minAngle+(c.maxAngle-c.minAngle)*(Math.floor(pose/3**i)%3)/2:c.minAngle),result=check(a);console.log(JSON.stringify({pose,...result}));if(result.fail.length)failed++;}if(failed)process.exitCode=1;
}else if(process.argv.includes('--factory')){
 let failed=0;for(let ch=0;ch<6;ch++)for(const travel of[0,6,12]){const curves=h.bleArmHarnessRows.map(r=>({id:ch+'-'+r.id,curve:h.bleArmFactoryCurve(ch,r.id,travel)})),result=inspectCurves(curves,600,.925);console.log(JSON.stringify({ch,travel,...result}));if(result.fail.length)failed++;}if(failed)process.exitCode=1;
}else{const result=check(raArmNeutral);console.log(JSON.stringify({mode:'neutral, seated, 1000 chord segments per extension',...result},null,2));if(result.fail.length)process.exitCode=1;}

}
