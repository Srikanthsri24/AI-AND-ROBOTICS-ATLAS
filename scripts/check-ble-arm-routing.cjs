// Combined sampled wire/support audit. Neither mode proves a continuous sweep.
const {check:wire}=require('./check-ble-arm-extension-clearance.cjs');
const {check:support}=require('./check-ble-arm-support-clearance.cjs');
const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');
const corners=process.argv.includes('--corners'),count=corners?32:243;
let failed=0;
for(let pose=0;pose<count;pose++){
 const angles=cal.map((c,i)=>i<5?c.minAngle+(c.maxAngle-c.minAngle)*(corners?Number(Boolean(pose&(1<<i))):(Math.floor(pose/3**i)%3)/2):c.minAngle);
 const result={mode:corners?'corners':'grid',pose,support:support(angles),wire:wire(angles)};
 console.log(JSON.stringify(result));
 if(result.support.fail.length||result.wire.fail.length)failed++;
}
if(failed)process.exitCode=1;
