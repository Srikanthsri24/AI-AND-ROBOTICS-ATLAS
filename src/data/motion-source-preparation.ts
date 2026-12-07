import {CatmullRomCurve3,Vector3} from 'three';
import {pickWheelBattery} from './pick-rover-battery';
import {motionMountingInitial,motionMountingPlay,motionMountingTick,motionMountingNext,type MotionMountingState} from './motion-pick-mounting';
import type {MotionFrameStep} from './motion-pick-frame';
export const motionSourceBench={wheel:[-148,-38.8,-160],servo:[46,-38.8,-172],usb:[173,-22.2,-98]} as const;
const ease=(p:number)=>p*p*(3-2*p);
function fraction(p:number){if(!Number.isFinite(p)||p<0||p>1)throw RangeError('Source preparation progress must be 0–1');}
/** Two-turn spring with constant ideal centreline length. Four-turn pack geometry
 * is unchanged in the separate geared pick-rover project. */
export function motionBatterySpring(index:number,compression=0){
 if(!Number.isInteger(index)||index<0||index>3||!Number.isFinite(compression)||compression<0||compression>.8)throw RangeError('Unknown cell or spring compression');
 const side=index%2?1:-1,z=pickWheelBattery.rows[index],span=1.8-compression,wireLength=Math.hypot(4*Math.PI*2.4,1.8),radius=Math.sqrt(wireLength**2-span**2)/(4*Math.PI);
 const points=Array.from({length:121},(_,n)=>{const t=n/120,a=t*Math.PI*4;return new Vector3(side*(24.82+compression+span*t),8.7+radius*Math.cos(a),z+radius*Math.sin(a));});
 return{curve:new CatmullRomCurve3(points,false,'centripetal'),radius,span,pitch:span/2,wireLength,compression};
}
export function motionCellPreparation(index:number,progress:number){
 fraction(progress);if(!Number.isInteger(index)||index<0||index>3)throw RangeError('Unknown AA bay');const positive=index%2?-1:1;
 let height:number,compression:number;if(progress<.3){const p=ease(progress/.3);height=32+(18.3-8.7-32)*p;compression=0;}else if(progress<.7){const p=ease((progress-.3)/.4);height=9.6*(1-p);compression=.8*p;}else{const p=ease((progress-.7)/.3);height=0;compression=.8*(1-p);}
 return{offset:[-positive*compression,height,0] as const,compression,positive,phase:progress<.3?'Approach the empty bay':progress<.7?'Press the flat end against the spring and lower':'Release onto the positive contact'};
}
export type MotionSourceStep=MotionFrameStep&{focusUnit:boolean;cell?:number};
export const motionSourceSteps:readonly MotionSourceStep[]=[
 {id:'holder',node:'motion-wheel-holder-assembly',part:'motion-wheel-battery-holder',title:'Place the empty switched holder',why:'Four separate alkaline cells form the wheel source; the holder keeps the series contacts aligned.',how:'Put the empty prepared holder on the bench with its output switch OFF. The instructor prepares and insulates its output leads with the cells removed; keep their free ends disconnected. The two fixed-length leads are already attached here; keep their separate storage loops and free connectors clear while loading and mounting. They connect to the driver in the later wheel-power chapter. The insulating mounting strips are fitted later on the rover.',check:'All four bays are empty. Springs, positive plates and the alternating polarity markings remain accessible.',offset:[0,25,0],view:[1,1,.6],focusUnit:true},
 ...[0,1,2,3].map(cell=>({id:'cell-'+cell,node:'motion-wheel-cell-'+cell,part:'motion-wheel-cell-'+cell,title:`Fit AA cell ${cell+1} · positive ${cell%2?'left':'right'}`,why:'The raised button is positive and the flat end is negative. Alternating cell directions make the series chain.',how:'Use a matching nominal 1.5 V alkaline AA cell. Press its flat end against the spring, lower it level into its own bay, then release it gently onto the positive plate. Do not mix cell types or force a reversed cell.',check:'The flat end meets the spring and the raised button meets the opposite plate. The cell sits inside its dividers.',offset:[0,32,0],view:[cell%2?-1:1,1,.5],focusUnit:true,cell} as MotionSourceStep)),
 {id:'servo-source',node:'motion-servo-source-unit',part:'motion-servo-supply-case',title:'Prepare the separate regulated 5 V servo source',why:'The two servo motors draw from a separate regulated source, not Uno 5 V or the AA wheel pack.',how:'Use the instructor-prepared regulated 5 V source matched to the kit. Keep its switch OFF and its two sockets disconnected. Students do not open or assemble the protected enclosure.',check:'The case is marked SERVO · 5 V. Identify the red positive socket and black return; keep them separate from wheel VM and USB logic.',offset:[0,25,0],view:[.7,.8,1],focusUnit:true},
 {id:'usb-source',node:'motion-usb-source-unit',part:'motion-usb-bank-case',title:'Prepare the 5 V logic bank and unplugged USB cable',why:'USB powers the Uno logic separately. This bank is not a computer for uploading the program.',how:'Keep the bank OFF. Inspect both ends of the prepared USB cable and leave them unseated. The controller is not connected in this preparation chapter.',check:'Both USB plugs remain withdrawn. The three source switches are OFF before taking the prepared hardware to the rover.',offset:[0,25,0],view:[-.8,1,1],focusUnit:true},
];
export type MotionSourcePreparation=MotionMountingState;
export const motionSourceInitial=motionMountingInitial;
export const motionSourcePlay=(s:MotionSourcePreparation,powered=false)=>powered?s:motionMountingPlay(s);
export const motionSourceTick=(s:MotionSourcePreparation,ms:number,powered=false)=>motionMountingTick(powered?{...s,playing:false}:s,ms);
export const motionSourceNext=(s:MotionSourcePreparation,powered=false)=>powered?s:motionMountingNext(s,motionSourceSteps);
export function motionSourcePose(s:MotionSourcePreparation,index:number,preview:number|null=null){const step=motionSourceSteps[index];if(!step)throw RangeError('Unknown preparation step');const progress=index<s.completed?1:index===s.current?preview??s.progress:0;fraction(progress);const cell=step.cell===undefined?null:motionCellPreparation(step.cell,progress);return{visible:index<=s.current,progress,offset:cell?.offset??[step.offset[0]*(1-ease(progress)),step.offset[1]*(1-ease(progress)),step.offset[2]*(1-ease(progress))] as const,compression:cell?.compression??0};}
