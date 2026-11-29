import type{GreenhousePoint}from'./greenhouse-plumbing';
export type GreenhouseProbePose={position:GreenhousePoint;rotation:GreenhousePoint};
const positions:readonly GreenhousePoint[]=[[76,151,185],[76,151,60],[135,151,60],[135,151,60],[135,103,60],[135,103,45],[135,33,45],[135,33,45]];
const angles=[30,30,30,12,12,12,12,0].map(n=>n*Math.PI/180);
export const greenhouseProbeSteps=[
 ['Carry the probe through the service opening','Hold the dry upper board at an angle so it clears the upper track. Carry the loose probe above the delivery hose through the open left passage.'],
 ['Move above the front of the pot','Keep the whole blade above the hose while moving sideways. The cable is still disconnected so the probe can move freely.'],
 ['Reduce the carrying angle','Once fully inside, bring the probe closer to upright. Leave a slight forward angle to clear the watering bar during insertion.'],
 ['Lower in front of the watering bar','Lower the loose probe while it is still in front of the bar. Keep its coated tip above the soil.'],
 ['Line up the sensing blade','Bring the tip over its insertion position. The slight forward angle keeps the upper board in front of the watering bar.'],
 ['Lower the coated blade','Gently lower the blade into the soil at the same angle. Keep the upper circuit and connector above the soil. Do not force it against the pot wall.'],
 ['Straighten to the depth mark','Gently straighten the probe below the watering bar. Stop with the workshop mark level with the soil. Connect the keyed cable only after the probe is positioned.'],
]as const;
export function greenhouseProbePose(cursor:number):GreenhouseProbePose{if(!Number.isFinite(cursor)||cursor<0||cursor>greenhouseProbeSteps.length)throw new RangeError('Invalid probe fitting progress');const n=Math.min(positions.length-2,Math.floor(cursor)),t=cursor-n,s=t*t*(3-2*t);return{position:positions[n].map((v,i)=>v+(positions[n+1][i]-v)*s)as[number,number,number],rotation:[angles[n]+(angles[n+1]-angles[n])*s,0,0]};}
export function greenhouseProbeDoorClear(cursor:number){const p=greenhouseProbePose(cursor),a=p.rotation[0],lo=p.position[2]-Math.cos(a),hi=p.position[2]+100*Math.sin(a)+9*Math.cos(a);return hi<=130.5||lo>=136;}
