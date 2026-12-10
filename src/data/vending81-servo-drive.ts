/** Authored slow teaching travel, not a manufacturer speed/torque claim.
 * A disabled actuator retains its observed pose; this model does not solve
 * back-driving, load torque, gear friction or electrical motor transients. */
export const vending81ServoDegreesPerSecond=180;
export function vending81AdvanceServo(current:number,command:number,enabled:boolean,ms:number){if(!Number.isFinite(current)||current< -1e-6||current>30+1e-6)throw new RangeError('Observed rocker pose is outside the authored0–30degree range');if(command!==90&&command!==120)throw new RangeError('Expected the matched90/120degree teaching command');if(!Number.isFinite(ms)||ms<0||ms>5)throw new RangeError('Use physical substeps of5ms or finer');const actual=Math.max(0,Math.min(30,current));if(!enabled)return actual;const target=command-90,delta=target-actual;return actual+Math.sign(delta)*Math.min(Math.abs(delta),vending81ServoDegreesPerSecond*ms/1000);}
