// Sampled jacket-to-support audit; not a continuous swept-volume proof.
require('./check-ble-arm-extension-clearance.cjs');
const h=require('../src/data/ble-arm-harness.ts');
const {raArmNeutral}=require('../src/data/rover-arm-mechanics.ts');
function check(angles){
 const frames=h.bleArmServoFrames(angles),rods=h.bleArmMovingRetainers.flatMap(r=>{
  const points=h.bleArmRetainerSupportPoints(r.channel).map(p=>p.applyMatrix4(frames[r.channel]));
  return points.slice(1).map((b,i)=>({id:r.channel+'-support-'+i,a:points[i],b}));
 });
 let min=Infinity;const fail=new Map();
 for(let ch=0;ch<6;ch++)for(const row of h.bleArmHarnessRows){
  const moving=h.bleArmExtensionBuilder(ch,row.id,angles,0,0)(40).curves[0],factory=h.bleArmFactoryCurve(ch,row.id,0);
  for(const [name,curve]of[['extension',moving],['factory',factory]])for(const p of curve.getSpacedPoints(1000)){
   if(name==='factory')p.applyMatrix4(frames[ch]);
   for(const r of rods){
    const v=r.b.clone().sub(r.a),t=Math.max(0,Math.min(1,p.clone().sub(r.a).dot(v)/v.lengthSq()));
    const gap=p.distanceTo(r.a.clone().addScaledVector(v,t));min=Math.min(min,gap);
    // Jacket .45 + rod 1.1 + sampling allowance .1 mm.
    if(gap<1.65){const key=ch+'-'+row.id+'-'+name+' / '+r.id,old=fail.get(key);if(!old||gap<old.gap)fail.set(key,{gap,at:p.toArray()});}
   }
  }
 }
 return {min,fail:[...fail]};
}
module.exports={check};
if(require.main===module){
 let failed=0;
 if(process.argv.includes('--grid')){
  const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');
  for(let pose=0;pose<243;pose++){
   const angles=cal.map((c,i)=>i<5?c.minAngle+(c.maxAngle-c.minAngle)*(Math.floor(pose/3**i)%3)/2:c.minAngle),result=check(angles);
   console.log(JSON.stringify({pose,...result}));if(result.fail.length)failed++;
  }
 }else{
  const result=check(raArmNeutral);console.log(JSON.stringify({mode:'neutral seated; 1000 samples per factory/moving extension',...result}));if(result.fail.length)failed++;
 }
 if(failed)process.exitCode=1;
}
