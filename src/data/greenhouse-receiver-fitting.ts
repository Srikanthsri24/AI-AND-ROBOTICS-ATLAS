import{greenhousePlumbing as p,type GreenhousePoint}from'./greenhouse-plumbing';
export type GreenhouseReceiverPose={cup:GreenhousePoint;pot:GreenhousePoint};
const cup:readonly GreenhousePoint[]=[[100,18,47],[100,31,47],[76,31,80],[76,31,165],[76,225,165],[-120,225,185],p.stagedCup];
const pot:readonly GreenhousePoint[]=[p.stagedPot,[-10,31,185],[76,31,185],[76,31,80],[76,31,30],[125,31,30],p.pot];
export const greenhouseReceiverSteps=[
 ['Lift the calibration cup','Raise its foot above the tray rim before moving sideways. Keep the outlet hose and its support fixed.','greenhouse-catch-cup'],
 ['Line up with the service opening','Carry the cup toward the left-hand passage. The plant remains on its staging pad.','greenhouse-catch-cup'],
 ['Carry the cup outside','Pass through the open left service pane. The cup clears the lower track and stays below the outlet clamp.','greenhouse-catch-cup'],
 ['Lift clear of the staged plant','Once fully outside the cabinet, lift the cup above the plant before carrying it left. Keep collected water in the upright cup.','greenhouse-catch-cup'],
 ['Carry the cup to its dry parking place','Move over the staged plant with vertical clearance, keeping the cup upright. The receiving hose stays in place.','greenhouse-catch-cup'],
 ['Set the cup down','Lower its wide foot onto the dry bench. Its collected volume remains in the cup; moving it does not empty it.','greenhouse-catch-cup'],
 ['Lift the plant from its pad','Lift the pot and plant together. Its feet must clear the front track; leave the probe out until the pot is positioned.','greenhouse-plant-pot'],
 ['Line up the plant with the opening','Carry the pot to the centre of the left-hand passage. The parked cup is clear of this route.','greenhouse-plant-pot'],
 ['Pass the plant through the service opening','Keep the pot upright and raised. Its rim passes between the frame and the open sliding pane.','greenhouse-plant-pot'],
 ['Move behind the watering crossbar','Stay on the left while carrying the plant farther back. The crown and stems must pass behind the crossbar before moving sideways.','greenhouse-plant-pot'],
 ['Centre the plant above the tray','With the crown behind the crossbar, move sideways onto the tray. Keep the feet above the tray rim until the pot is centred.','greenhouse-plant-pot'],
 ['Lower onto the tray','Rest all three feet on the tray floor. The drainage opening remains above the tray. Fit the soil probe afterwards at its marked depth.','greenhouse-plant-pot'],
]as const;
export const greenhouseReceiverStepCount=greenhouseReceiverSteps.length;
export function greenhouseReceiverPose(cursor:number):GreenhouseReceiverPose{if(!Number.isFinite(cursor)||cursor<0||cursor>greenhouseReceiverStepCount)throw new RangeError('Invalid receiver fitting progress');const interpolate=(points:readonly GreenhousePoint[],value:number):GreenhousePoint=>{const n=Math.min(points.length-2,Math.floor(value)),t=Math.max(0,Math.min(1,value-n)),smooth=t*t*(3-2*t);return points[n].map((v,i)=>v+(points[n+1][i]-v)*smooth)as[number,number,number];};return{cup:interpolate(cup,Math.min(6,cursor)),pot:interpolate(pot,Math.max(0,cursor-6))};}
export type GreenhouseReceiverIsolation={usbOn:boolean;loadOn:boolean;airborneDrops:number;probeFitted:boolean;serviceOpening:number};
export function greenhouseReceiverFittingAllowed(s:GreenhouseReceiverIsolation){return!s.usbOn&&!s.loadOn&&s.airborneDrops===0&&!s.probeFitted&&s.serviceOpening===1;}
/** Conservative rim/foot envelopes keep the sliding pane out of either
 * receiver's occupied doorway, including while a carrying motion is paused. */
export function greenhouseReceiverDoorClear(cursor:number){const pose=greenhouseReceiverPose(cursor);return([[pose.cup,23],[pose.pot,45]]as const).every(([at,radius])=>at[2]+radius<=130.5||at[2]-radius>=136);}
