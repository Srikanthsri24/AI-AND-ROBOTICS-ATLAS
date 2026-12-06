import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const p=require('../src/data/ble-arm-power.ts'),b=require('../src/data/ble-arm-bench.ts');
function opened(s,id,end){const t=p.bleArmPowerLinks.find(l=>l.id===id).ends[end];if(t.kind==='clamp')s=b.bleArmBenchPowerLever(s,t.bank,t.port,1);return b.bleArmBenchFitPower(s,id,end,12);}
function armed(s){s=b.bleArmBenchPower(s,'logic',true);s=b.bleArmBenchPower(s,'servo',true);s=b.bleArmBenchConnection(s,true);return b.bleArmBenchAdvance(b.bleArmBenchSend(s,'H'),100);}
test('five distribution connections use unique physical ports with separately clamped ends',()=>{
 const terminals=p.bleArmPowerLinks.flatMap(l=>l.ends.map(t=>t.at.join(',')));assert.equal(new Set(terminals).size,10);assert.equal(p.bleArmPowerBanks.length,4);assert(p.bleArmPowerInitial().levers.every(r=>r.length===5&&r.every(v=>v===0)));
 for(const l of p.bleArmPowerLinks)for(const end of[0,1]){const t=l.ends[end];let s=b.bleArmBenchInitial();if(t.kind==='clamp')assert.throws(()=>b.bleArmBenchFitPower(s,l.id,end,12),/Open/);s=opened(s,l.id,end);assert.equal(s.power.fit[l.id][end],12);assert.equal(s.power.fit[l.id][1-end],0);if(t.kind==='clamp'){assert.throws(()=>b.bleArmBenchPowerLever(s,t.bank,t.port,0),/Seat/);s=b.bleArmBenchFitPower(s,l.id,end,0);s=b.bleArmBenchPowerLever(s,t.bank,t.port,0);}else s=b.bleArmBenchFitPower(s,l.id,end,0);assert(p.bleArmPowerConnected(s.power,l.id));}
});
test('either missing source feeder end removes motor power while preserving logic and nominal header pulses',()=>{
 for(const id of['positive-feed','negative-feed'])for(const end of[0,1]){const s=armed(opened(b.bleArmBenchInitial(),id,end)),out=b.bleArmBenchOutputs(s);assert(s.host&&s.logic&&s.servo&&s.controller.armed);assert(out.every(o=>!o.powered&&o.headerPulseUs!==null));assert(out.every(o=>o.status==='no-power'));}
});
test('positive bridge, return bridge and common reference create distinct channel-level outcomes',()=>{
 let out=b.bleArmBenchOutputs(armed(opened(b.bleArmBenchInitial(),'positive-bridge',1)));assert(out.slice(0,3).every(o=>o.powered&&o.pulseUs!==null));assert(out.slice(3).every(o=>!o.powered&&o.status==='no-power'));
 out=b.bleArmBenchOutputs(armed(opened(b.bleArmBenchInitial(),'negative-bridge',1)));assert(out.slice(0,3).every(o=>o.powered&&o.pulseUs===null));assert(out.slice(3).every(o=>!o.powered&&o.status==='no-reference'));
 out=b.bleArmBenchOutputs(armed(opened(b.bleArmBenchInitial(),'logic-reference',1)));assert(out.every(o=>o.powered&&o.headerPulseUs!==null&&o.pulseUs===null));
 let s=armed(b.bleArmBenchInitial());assert.throws(()=>b.bleArmBenchPowerLever(s,0,0,1));assert.throws(()=>b.bleArmBenchFitPower(s,'positive-feed',0,12));s=b.bleArmBenchPower(s,'logic',false);assert.throws(()=>b.bleArmBenchPowerLever(s,0,0,1));
});
test('prepared actuator cables retain length, joins and exact entry-axis tangents through independent travel',()=>{
 for(let i=0;i<5;i++)for(const fit of[[0,0],[12,0],[0,12],[12,12],[3,9],[9,3]]){const c=p.bleArmPowerCurve(i,fit),l=p.bleArmPowerLinks[i];assert(Math.abs(c.getLength()-p.bleArmPowerLengths[i])<1e-3);for(const end of[0,1])assert(c.getPoint(end).distanceTo(p.bleArmPowerTerminalPose(l.ends[end],fit[end]).exit)<1e-8);const a=c.getTangent(0),z=c.getTangent(1),outA=l.ends[0].out,outB=l.ends[1].out;assert(a.x*outA[0]+a.y*outA[1]+a.z*outA[2]>.9999);assert(z.x*outB[0]+z.y*outB[1]+z.z*outB[2]<-.9999);}
});
test('continuous control hulls contain every sampled intermediate actuator pose',()=>{
 const{envelope}=require('../scripts/helpers/curve-control-envelope.cjs');
 for(let i=0;i<5;i++){const bounds=envelope(p.bleArmPowerCurve(i,[0,0]),p.bleArmPowerCurve(i,[12,12]));for(const fit of[[0,6],[6,0],[3,9],[9,3],[6,12],[12,6]]){const curve=p.bleArmPowerCurve(i,fit);for(const point of curve.getPoints(400))assert(bounds.some(box=>[0,1,2].every(k=>point.getComponent(k)>=box.lo[k]&&point.getComponent(k)<=box.hi[k])));}}
});

test('all six servo power/return pairs have distinct reserved ports with only one positive spare',()=>{
 const used=new Set();for(const l of p.bleArmPowerLinks)for(const t of l.ends)if(t.kind==='clamp')used.add(t.bank+':'+t.port);
 for(let ch=0;ch<6;ch++)for(const positive of[false,true]){const t=p.bleArmServoTerminal(ch,positive),key=t.bank+':'+t.port;assert(!used.has(key));used.add(key);assert.match(p.bleArmPowerPortRoles[t.bank][t.port],new RegExp('Channel '+ch+' '+(positive?'red':'brown')));}
 assert.equal(used.size,19);assert(!used.has('1:4'));assert.throws(()=>p.bleArmServoTerminal(6,true));
});

test('bare conductors fit inside their insulation and seat against the actual distribution floor',()=>{
 assert.equal(new Set(p.bleArmPowerParts.map(x=>x.id)).size,53);
 for(const l of p.bleArmPowerLinks){assert(l.bareRadius<l.radius);for(const t of l.ends)if(t.kind==='clamp'){assert.equal(t.conductorRadius,l.bareRadius);const contact=t.at[1]-p.bleArmPowerBanks[t.bank].at[1]-l.bareRadius;assert(Math.abs(contact-p.bleArmSpliceFloor+.005)<1e-8);assert(Math.hypot(t.at[1]-p.bleArmPowerBanks[t.bank].at[1]-2.6,0)+l.radius<1.35,'Insulation enters plastic at port');}}
});
