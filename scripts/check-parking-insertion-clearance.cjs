// Independent capsule checks against the other prepared cables while each
// actual jumper is fitted. No scene mocks or widened click targets.
const fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const{parkingLeads}=require('../src/data/self-parking-wiring.ts');
const{parkingInsertionCurve:parkingLeadCurve}=require('../src/data/self-parking-insertion.ts');
const{parkingUsbCurve,parkingUsbRadius,parkingUsbTravel}=require('../src/data/self-parking-usb.ts');
const clamp=x=>Math.max(0,Math.min(1,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]);
function distance(p,q,r,s){const d=sub(q,p),e=sub(s,r),v=sub(p,r),a=dot(d,d),c=dot(e,e),b=dot(d,e),f=dot(e,v),g=dot(d,v),den=a*c-b*b;let x=den>1e-14?clamp((b*f-g*c)/den):0,y=(b*x+f)/c;if(y<0){y=0;x=clamp(-g/a);}else if(y>1){y=1;x=clamp((b-g)/a);}return Math.hypot(...v.map((v,i)=>v+x*d[i]-y*e[i]));}
const n=256,cell=8,grid=new Map(),baseline=[...parkingLeads.map(w=>({id:w.id,r:w.power?.55:.45,curve:parkingLeadCurve(w)})),{id:'parking-usb',r:parkingUsbRadius,curve:parkingUsbCurve()}];
function keys(a,b,r){const k=[];for(let x=Math.floor((Math.min(a[0],b[0])-r)/cell);x<=Math.floor((Math.max(a[0],b[0])+r)/cell);x++)for(let y=Math.floor((Math.min(a[1],b[1])-r)/cell);y<=Math.floor((Math.max(a[1],b[1])+r)/cell);y++)for(let z=Math.floor((Math.min(a[2],b[2])-r)/cell);z<=Math.floor((Math.max(a[2],b[2])+r)/cell);z++)k.push(x+','+y+','+z);return k;}
for(const wire of baseline){const p=wire.curve.getSpacedPoints(n).map(p=>p.toArray());for(let i=0;i<n;i++){const segment={id:wire.id,r:wire.r,a:p[i],b:p[i+1]};for(const key of keys(segment.a,segment.b,segment.r)){if(!grid.has(key))grid.set(key,[]);grid.get(key).push(segment);}}}
const collisions=new Map();let poses=0,minimum=Infinity,nearest=null;
function* authoredFrames(){
if(process.env.PARKING_USB_ONLY==='1'){
 for(const end of ['a','b'])for(let frame=1;frame<=parkingUsbTravel[end]*4;frame++){const withdrawal=frame/4;yield {id:'parking-usb',end,withdrawal,r:parkingUsbRadius,curve:parkingUsbCurve({a:end==='a'?withdrawal:0,b:end==='b'?withdrawal:0})};}
}else for(const lead of parkingLeads)for(const end of ['from','to']){if(lead.ends[end==='from'?0:1].kind==='solder')continue;for(let frame=1;frame<=60;frame++){const withdrawal=frame/10;yield {id:lead.id,end,withdrawal,r:lead.power?.55:.45,curve:parkingLeadCurve(lead,{from:end==='from'?withdrawal:0,to:end==='to'?withdrawal:0})};}}
}
for(const pose of authoredFrames()){const {id,end,withdrawal,r}=pose,p=pose.curve.getSpacedPoints(n).map(p=>p.toArray());poses++;
 for(let i=0;i<n;i++){const candidates=new Set(keys(p[i],p[i+1],r).flatMap(k=>grid.get(k)||[]));for(const other of candidates){if(other.id===id)continue;const gap=distance(p[i],p[i+1],other.a,other.b)-r-other.r;if(gap<minimum){minimum=gap;nearest={wire:id,end,withdrawal,other:other.id};}if(gap<0){const key=id+'|'+end+'|'+other.id,old=collisions.get(key);if(!old||gap<old.gapMm)collisions.set(key,{wire:id,end,withdrawal,other:other.id,gapMm:gap,point:p[i]});}}}
}

console.log(JSON.stringify({poses,segmentsPerCurve:n,minimumClearanceMm:minimum,nearest,collisions:[...collisions.values()].sort((a,b)=>a.gapMm-b.gapMm)},null,2));if(collisions.size)process.exitCode=1;
