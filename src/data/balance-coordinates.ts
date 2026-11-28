/** Stable owner IDs retain their original bench-view names. Display labels
 * use actual channel/axis and sensor/USB positions instead of robot-relative
 * left/right or the old corner front/rear names. No physical transform changes. */
export const balanceCoordinateLegend='Sensor side is +Z; USB side is −Z. Channel A is the −X wheel (l in the bench view); channel B is the +X wheel (r). A positive pitch leans toward +Z and positive travel moves toward +Z. Left/right command names describe the bench view, not the viewer’s camera position.';
export function balanceChannel(side:'left'|'right'){return side==='left'?'Channel A (−X)':'Channel B (+X)';}
export function balanceCornerLabel(key:string){const[side,end]=key.split('-');if((side!=='left'&&side!=='right')||(end!=='front'&&end!=='rear'))throw new Error('Unknown balance corner '+key);return balanceChannel(side)+' · '+(end==='front'?'USB side (−Z)':'sensor side (+Z)');}
export function balanceMotorStation(index:number){if(index!==0&&index!==1)throw new Error('Unknown motor collar station');return index===0?'gearbox-side':'motor-can-side';}
