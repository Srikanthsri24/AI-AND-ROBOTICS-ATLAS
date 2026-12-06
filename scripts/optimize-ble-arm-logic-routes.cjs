// Offline route-authoring aid. Final geometry is independently swept by the
// clearance verifier at higher resolution; this does not run in the product.
const fs=require('node:fs'),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const h=require('../src/data/ble-arm-logic-harness.ts'),{envelope,overlaps}=require('./ble-arm-wire-envelope.cjs'),profiles=h.bleArmLogicProfiles.map(p=>({...p}));
const cache=new Map(),routes=(i,p)=>{const key=JSON.stringify([i,p]);if(!cache.has(key))cache.set(key,envelope(i,p,6));return cache.get(key);},pair=(a,b)=>overlaps(a,b,1.25,100);
let current=profiles.map((p,i)=>routes(i,p));
function score(){const costs=profiles.map(()=>0);let total=0;for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const n=pair(current[i],current[j]);total+=n;costs[i]+=n;costs[j]+=n;}return{total,costs};}
for(let round=0;round<20;round++){
 const before=score();console.log('Round',round,before.total,before.costs);if(!before.total)break;let changed=false;
 for(const i of before.costs.map((n,i)=>({n,i})).sort((a,b)=>b.n-a.n).map(v=>v.i)){
  if(!before.costs[i])continue;let old=0;for(let j=0;j<10;j++)if(j!==i)old+=pair(current[i],current[j]);let best=old,chosen=null,chosenPaths=null;
  for(const side of[-50,-35,-20,-10,10,20,35,50])for(const level of[42,48,56,64,72,80,88]){
   const p={...profiles[i],side,level},candidate=routes(i,p);let cost=0;for(let j=0;j<10&&cost<=best;j++)if(j!==i)cost+=pair(candidate,current[j]);
   if(cost<best){best=cost;chosen=p;chosenPaths=candidate;if(!cost)break;}
  }
  if(chosen){profiles[i]=chosen;current[i]=chosenPaths;changed=true;console.log('Rerouted',h.bleArmLogicWires[i].id,old,'→',best,chosen);}
 }
 if(!changed)break;
}
const result=score();fs.writeFileSync('/tmp/ble-arm-logic-profiles.json',JSON.stringify(profiles,null,2)+'\n');console.log('FINAL',result,profiles);if(result.total)process.exitCode=1;
