import {greenhouseProbePose,greenhouseProbeSteps,type GreenhouseProbePose} from './greenhouse-probe-fitting';
import type {GreenhouseLesson} from './greenhouse-lesson';
const approach=[[-170,40,193],[-170,151,265],[76,151,265],[76,151,185]] as const;
export const greenhouseProbeWorkshopSteps=[
 ['Release and raise the probe','Ease the disconnected neck forward out of the open fork, then raise the probe clear of its rest. Keep the upper connector dry.'],
 ['Carry above the front of the bench','Carry the raised probe across the front, clear of the staged plant crown. Do not drag the probe or its connector through leaves.'],
 ['Line up with the service opening','Bring the held probe back to the left passage while keeping it raised. The plant must already be seated inside.'],
 ...greenhouseProbeSteps,
] as const;
export function greenhouseProbeWorkshopProgress(s:Pick<GreenhouseLesson,'receiver'|'probeTransit'>){return s.receiver.probeCursor>0?3+s.receiver.probeCursor:s.probeTransit;}
export function greenhouseProbeWorkshopPose(progress:number):GreenhouseProbePose{
 if(!Number.isFinite(progress)||progress<0||progress>10)throw new RangeError('Invalid supported probe progress');
 if(progress>=3)return greenhouseProbePose(progress-3);
 const release=[-170,40+Math.cos(Math.PI/6)-7*Math.sin(Math.PI/6),193+Math.sin(Math.PI/6)+7*Math.cos(Math.PI/6)] as const,blend=(a:readonly number[],b:readonly number[],t:number)=>{const e=t*t*(3-2*t);return a.map((v,i)=>v+(b[i]-v)*e) as[number,number,number];};
 if(progress<1)return{position:progress<.2?blend(approach[0],release,progress/.2):blend(release,approach[1],(progress-.2)/.8),rotation:[Math.PI/6,0,0]};
 const n=Math.floor(progress),t=progress-n;return{position:blend(approach[n],approach[n+1],t),rotation:[Math.PI/6,0,0]};
}
export const greenhouseProbeRestPart={id:'greenhouse-probe-rest',label:'Dry probe staging cradle',description:'The insulated fork supports the probe at its dry PCB neck. Its base rests on the worktop, away from the plant and calibration-cup route. Disconnect the keyed cable before withdrawing or carrying the probe; lift it free before moving across the bench.'};
