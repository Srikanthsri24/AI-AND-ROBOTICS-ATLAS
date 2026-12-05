const fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const {interlockContactLayout:pose}=require('../src/data/light-interlock-contact-layout.ts'),{interlockWireLengths:L}=require('../src/data/light-interlock-wire-routes.ts');
let self={gap:Infinity},pair={gap:2.9,searchBound:true},poses=0;
const cached=new Map(),key=(x,y,z)=>`${x}/${y}/${z}`;
function points(id,t){const k=id+'/'+t;if(!cached.has(k))cached.set(k,pose(id,t).curve.getSpacedPoints(Math.ceil(L[id]/.4)));return cached.get(k);}
for(const id of ['contact-signal','contact-ground'])for(let n=0;n<=60;n++){
  const t=n/60,p=points(id,t);poses++;
  for(let i=0;i<p.length;i++)for(let j=i+Math.ceil(10/(L[id]/(p.length-1)));j<p.length;j++){
    const gap=p[i].distanceTo(p[j])-1.1;if(gap<self.gap)self={gap,id,progress:t,i,j};
  }
}
const steps=[0,.03,.06,.1,.12,.25,.4,.55,.7,.85,.95,.99,1];let pairs=0;
for(const a of steps){const buckets=new Map();for(const point of points('contact-signal',a)){const k=key(Math.floor(point.x/4),Math.floor(point.y/4),Math.floor(point.z/4));if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(point);}
  for(const b of steps){pairs++;for(const point of points('contact-ground',b)){
    const x=Math.floor(point.x/4),y=Math.floor(point.y/4),z=Math.floor(point.z/4);
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(const q of buckets.get(key(x+dx,y+dy,z+dz))??[]){const gap=point.distanceTo(q)-1.1;if(gap<pair.gap)pair={gap,signal:a,ground:b};}
  }}
}
console.log('Contact-layout sampled cable clearance',JSON.stringify({poses,pairs,self,pair,samplingAllowance:.4,selfLowerBound:self.gap-.4,pairLowerBound:pair.gap-.4}));
if(self.gap-.4<.1||pair.gap-.4<.1)process.exitCode=1;
