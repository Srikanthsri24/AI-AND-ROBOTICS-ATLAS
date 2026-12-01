import {CatmullRomCurve3,Vector3} from 'three';
import {tapPowerParts} from './tap-power';
export const refillPowerPlacement={adapter:[70,92,-73] as const,source:[0,-4,-210] as const};
/** Raise the forward service bend during barrel travel; keep the rear leg clear of sensor cables. */
function cordRoute(withdrawal:number,slack:number){return new CatmullRomCurve3([new Vector3(23-withdrawal,99,-73),new Vector3(10-withdrawal,99,-55),new Vector3(-100,70+slack,-55+slack/2),new Vector3(-110,20,-170),new Vector3(-60,14,-170),new Vector3(0,14,-160),new Vector3(0,14,-180)],false,'centripetal');}
export const refillPowerCordLength=cordRoute(0,0).getLength();
export function refillPowerCord(withdrawal=0){
 if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>16)throw new RangeError('Invalid refill barrel travel');
 if(withdrawal===0)return cordRoute(0,0);
 let low=0,high=60;
 for(let i=0;i<36;i++){const mid=(low+high)/2;if(cordRoute(withdrawal,mid).getLength()<refillPowerCordLength)low=mid;else high=mid;}
 return cordRoute(withdrawal,(low+high)/2);
}
export const refillPowerParts=tapPowerParts.map(([id,label,description])=>({id:id.replace(/^tap-/,'refill-'),label,description,connection:'Independent regulated 5 V motor supply. Connect its separate VIN/GND leads to the matching adapter clamps before seating the keyed driver plug. The Uno sensor 5 V rail stays separate. Inspect the barrel contacts with the plug withdrawn; no internal mains circuitry is shown.'}));
