import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-loom-routing.ts');
test('route-cut leads keep their own lengths, remain on their drums and remove the tall arches',()=>{
 for(const kind of ['soil','temperature'])for(const channel of d.greenhouseLoomChannels)for(const phase of [0,.25,.5,.75,1]){
  const routed=d.greenhouseLoomLead(kind,channel,kind==='soil'?phase:1,phase),s=d.greenhouseLoomSpools[kind+'-'+channel];
  assert.ok(Math.abs(routed.curve.getLength()-routed.length)<1e-6);assert.equal(routed.length%10,0);assert.ok(routed.angle>Math.PI&&routed.angle<8*Math.PI);
  const coil=routed.curve.curves[3];for(let i=0;i<=100;i++){const p=coil.getPoint(i/100);assert.ok(Math.abs(Math.hypot(p.x-s.x,p.y-s.y)-s.drumRadius-s.jacket-.05)<1e-8);assert.ok(p.z>=-153.40001&&p.z< -142.5);}
  for(const p of routed.curve.getSpacedPoints(1000))assert.ok(p.y<=187,'Unsupported high arch '+kind+' '+channel+' '+p.y);
 }
});
test('all six conductors pass through their fixed entry comb and output eyelet centres',()=>{
 for(const kind of ['soil','temperature'])for(const channel of d.greenhouseLoomChannels)for(const phase of [0,.5,1]){
  const routed=d.greenhouseLoomLead(kind,channel,phase,phase),dry=routed.curve.curves[1],sourceEnd=routed.curve.curves[0].getPoint(1),z=kind==='soil'?-100:-110;let lo=0,hi=1;
  for(let i=0;i<500;i++){const t=(i+1)/500;if(dry.getPoint(t).z<=z){lo=i/500;hi=t;break;}}
  for(let i=0;i<40;i++){const t=(lo+hi)/2;if(dry.getPoint(t).z>z)lo=t;else hi=t;}
  const p=dry.getPoint((lo+hi)/2);assert.ok(Math.abs(p.x-(kind==='soil'?-35:-45))<1e-7&&Math.abs(p.y-sourceEnd.y-(kind==='soil'?0:32))<1e-7&&Math.abs(p.z-z)<1e-7);
  const guide=routed.curve.curves[7].getPoint(.5),expected=d.greenhouseLoomGuide(kind+'-'+channel);assert.ok(guide.distanceTo({x:expected[0],y:expected[1],z:expected[2]})<1e-8);
 }
});
test('fitting changes the service bend smoothly while the two supported wraps stay fixed',()=>{
 for(const kind of ['soil','temperature'])for(const channel of d.greenhouseLoomChannels)for(const mode of kind==='soil'?['plug','end']:['end']){
  let previous=null;for(let i=0;i<=40;i++){const phase=i/40,r=d.greenhouseLoomLead(kind,channel,mode==='plug'?phase:1,mode==='end'?phase:1);assert.equal(r.angle,4*Math.PI);assert.ok(r.sag>8&&r.sag<42);if(previous!==null)assert.ok(Math.abs(r.sag-previous)<2,'Abrupt service-bend change '+kind+' '+channel);previous=r.sag;}
 }
});
function distance(p,q,a,b){const u=q.clone().sub(p),v=b.clone().sub(a),r=p.clone().sub(a),aa=u.dot(u),ee=v.dot(v),uv=u.dot(v),c=u.dot(r),f=v.dot(r),clamp=x=>Math.max(0,Math.min(1,x));let s=aa*ee-uv*uv>1e-16?clamp((uv*f-c*ee)/(aa*ee-uv*uv)):0,t=(uv*s+f)/ee;if(t<0){t=0;s=clamp(-c/aa);}else if(t>1){t=1;s=clamp((uv-c)/aa);}return p.clone().addScaledVector(u,s).distanceTo(a.clone().addScaledVector(v,t));}
function cells(p,q,padding=0){const result=[];for(let x=Math.floor((Math.min(p.x,q.x)-padding)/3);x<=Math.floor((Math.max(p.x,q.x)+padding)/3);x++)for(let y=Math.floor((Math.min(p.y,q.y)-padding)/3);y<=Math.floor((Math.max(p.y,q.y)+padding)/3);y++)for(let z=Math.floor((Math.min(p.z,q.z)-padding)/3);z<=Math.floor((Math.max(p.z,q.z)+padding)/3);z++)result.push(x+':'+y+':'+z);return result;}
test('supported leads do not cross themselves or the other five conductors while either harness is fitted',()=>{
 const soil=require('../src/data/greenhouse-soil-harness.ts'),temperature=require('../src/data/greenhouse-temperature-harness.ts'),cache=new Map(),cases=[...Array.from({length:17},(_,i)=>[i/4,3]),...Array.from({length:12},(_,i)=>[4,i/4])];
 function sampled(kind,channel,plug,phase){const key=[kind,channel,plug,phase].join(':');if(cache.has(key))return cache.get(key);const routed=d.greenhouseLoomLead(kind,channel,plug,phase),p=routed.curve.getSpacedPoints(1600),hash=new Map();for(let i=0;i<1600;i++)for(const cell of cells(p[i],p[i+1],1)){if(!hash.has(cell))hash.set(cell,[]);hash.get(cell).push(i);}const result={key,p,hash,radius:kind==='soil'?.45:.3,skip:Math.ceil(3/(routed.length/1600))};cache.set(key,result);return result;}
 for(const [soilCursor,tempCursor]of cases){const s=soil.greenhouseSoilHarnessPose(soilCursor),t=temperature.greenhouseTemperatureHarnessPose(tempCursor),wires=d.greenhouseLoomChannels.flatMap(channel=>[sampled('soil',channel,s.plug,s.ends[channel]),sampled('temperature',channel,1,t[channel])]);
  for(let a=0;a<6;a++)for(let b=a;b<6;b++){const first=wires[a],second=wires[b];for(let i=0;i<1600;i++){const candidates=new Set(cells(first.p[i],first.p[i+1]).flatMap(cell=>second.hash.get(cell)??[]));for(const j of candidates){if(a===b&&(j<=i||j-i<=first.skip))continue;const gap=distance(first.p[i],first.p[i+1],second.p[j],second.p[j+1]);assert.ok(gap>first.radius+second.radius,'Loom collision '+JSON.stringify({soilCursor,tempCursor,a:first.key,b:second.key,i,j,gap,point:first.p[i].toArray(),other:second.p[j].toArray()}));}}}
 }
});
