// CPU route preparation benchmark; excludes rendering and is not an FPS claim.
const fs=require('node:fs');require('./check-ble-arm-extension-clearance.cjs');
const h=require('../src/data/ble-arm-harness.ts');
const neutral=[0,-.3,-.7,.35,0,.25];
const cases=[{angles:neutral},{angles:[.02,-.3,-.7,.35,0,.25]},{angles:[.02,-.28,-.7,.35,0,.25]},{angles:[.02,-.28,-.68,.35,0,.25]},{angles:neutral,channel:2,part:'female',travel:6},{angles:neutral,channel:3,part:'male',travel:6}];
const results=[];
for(const spec of cases){
 const fit=h.bleArmHarnessInitial();if(spec.part)fit[spec.part][spec.channel]=spec.travel;
 const start=performance.now(),curves=[];
 for(let ch=0;ch<6;ch++)for(const row of h.bleArmHarnessRows)curves.push(h.bleArmExtensionCurve(ch,row.id,spec.angles,fit.male[ch],fit.ends[row.id][ch],fit));
 const prepareMs=performance.now()-start;
 results.push({spec,prepareMs,paths:curves.map(c=>({length:c.getLength(),points:c.getSpacedPoints(36).map(p=>p.toArray())}))});
}
const report={scope:'18 complete extension routes per case; CPU only',results};
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report));
console.log(JSON.stringify({scope:report.scope,prepareMs:results.map(r=>r.prepareMs),totalMs:results.reduce((s,r)=>s+r.prepareMs,0)}));
