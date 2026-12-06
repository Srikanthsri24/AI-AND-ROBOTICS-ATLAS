import {digitNames} from './mimic-hand';
import {mimicWires} from './mimic-hand-electrical';
import type {MimicPoint} from './mimic-hand-mechanics';

export type MimicFitStep={id:string;chapter:string;title:string;parts:string[];label:string;instructions:string;check:string;approach:MimicPoint;thread?:boolean};
export const mimicFitSteps:MimicFitStep[]=[];
function step(id:string,chapter:string,title:string,parts:string[],label:string,instructions:string,check:string,approach:MimicPoint=[0,35,0],thread=false){mimicFitSteps.push({id,chapter,title,parts,label,instructions,check,approach,thread});}
step('palm','Frame','Stand and palm',['mimic-stand','mimic-palm','mimic-palm-clamps'],'mimic-palm','Fasten the rigid palm to the raised U-stand. Keep the underside clear: the five tendons will fan out below the palm toward the servo row.','The palm is rigid, the stand cannot slide, and the thumb notch faces the correct side.');
digitNames.forEach((digit,i)=>step('digit-'+i,'Frame',digit+' two-link digit',['proximal','distal','hinge-base','hinge-tip'].map(k=>'mimic-'+k+'-'+i),'mimic-hinge-base-'+i,`Prepare the two ${digit.toLowerCase()} card links with dorsal fabric-tape hinges, then fit the root to the palm. Leave a small hinge gap and put smooth tendon guides on the palm side; the elastic guide runs on the back.`, 'Both joints swing freely toward the palm. Tape does not bridge a sharp edge or lock a joint.',[0,35,-18]));
digitNames.forEach((digit,i)=>step('mount-'+i,'Actuators',digit+' servo body',['mimic-servo-'+i,'mimic-servo-mount-'+i],'mimic-servo-'+i,`Secure the ${digit.toLowerCase()} positional micro servo to its insulating bench mount. Keep the horn and tendon detached for the first powered centering check. Route its three leads toward the rear.`, 'The case is secure; neither the shaft nor the cable exit is clamped.',[0,30,15]));
step('glove','Sensors','Glove support',['mimic-glove-support'],'mimic-glove-support','Place the glove on its teaching support. In a wearable build use a snug glove, flexible sleeves and slack at the wrist. This support keeps the demonstration visible without requiring a real hand.','The glove can bend without stretching the tether.');
digitNames.forEach((digit,i)=>step('input-'+i,'Sensors',digit+' flex sleeve',['mimic-glove-'+i,'mimic-flex-contacts-'+i],'mimic-glove-'+i,`Fit the ${digit.toLowerCase()} sleeve assembly so its single flex strip crosses the knuckle gently. Brace the connector near the palm and mark this channel A${i}. Do not fold the strip sharply.`, 'The strip bends smoothly and the contact end stays still.',[0,22,-12]));
step('board','Sensors','Sensor breadboard',['mimic-breadboard'],'mimic-breadboard','Place the sensor breadboard beyond the glove cuff. Its five-hole strips hold five independent junctions; the long rails provide Uno logic 5 V and ground. Servo current will use separate rated terminals.','All five sensor rows are separate and the board is clear of the cuff.');
digitNames.forEach((digit,i)=>step('resistor-'+i,'Sensors',digit+' 10 kΩ pull-up',['mimic-resistor-'+i],'mimic-resistor-'+i,`Insert the brown–black–orange–gold 10 kΩ resistor between the logic +5 V rail and the ${digit.toLowerCase()} junction. Its ADC lead and flex lead will occupy separate holes on the same connected strip.`, 'One resistor end reaches the positive rail; the other reaches only this channel.'));
step('controller','Control','Uno and calibration switch',['mimic-controller','mimic-calibration-button'],'mimic-uno-pcb','Place the Uno on insulating supports and the momentary switch beside it. Leave USB unplugged while connecting the signal wiring. The switch will join D2 to GND; INPUT_PULLUP holds it high when released.','The underside of the Uno does not touch metal and the switch is momentary.');
step('supply','Power','Separate servo distribution',['mimic-supply','mimic-positive-bus','mimic-ground-bus'],'mimic-positive-bus','Place the regulated supply and the rated positive and return blocks. With the output off, set 5 V and select wiring, current limit and protection for the combined stall-current ratings of the chosen servos. Keep the positive block separate from Uno 5 V.','Supply output is off. Servo power will bypass the sensor breadboard.');
mimicWires.forEach(w=>step(w.id,'Connections',w.label,[w.id],w.id,w.why+' Connect with both power sources disconnected.', 'Trace this lead end to end and compare both terminal labels before fitting the next connection.',[0,0,0],true));
step('usb','First power','USB programming connection',['mimic-computer-port','mimic-usb-cable'],'mimic-usb-cable','Connect USB-A to the computer port and USB-B to the Uno. Select Arduino Uno in the Arduino IDE, choose the connected port and upload animatronic_mimic_hand.ino. Open Serial Monitor at 115200 baud. With horns and tendons still detached, enable the separate regulated 5 V servo output and let all five shafts settle at rest. Switch that output off again before seating the horns.','The source begins with all five channels commanded to 90°. No tendon can pull a finger during centering.',[-20,0,0]);
digitNames.forEach((digit,i)=>step('horn-'+i,'Center and tie',digit+' centered horn',['mimic-horn-'+i],'mimic-horn-'+i,`With all tendons detached, verify the ${digit.toLowerCase()} servo rests at 90°. Disconnect servo power before seating and securing its horn. This model ties the cord 12 mm from the shaft.`, 'The horn is secured at its centered position, and the cord hole is clear.',[0,20,0]));
digitNames.forEach((digit,i)=>step('tendon-'+i,'Center and tie',digit+' nylon tendon',['mimic-tendon-'+i],'mimic-tendon-'+i,`With servo power off, thread the ${digit.toLowerCase()} nylon cord through its palm-side guides and tie the fingertip end. Attach the other end to the 12 mm horn hole with minimal initial tension. The animated reveal follows the prepared cord route; it does not simulate a knot being tied.`, 'Only this digit moves when its cord is gently pulled. The cord clears the stand and neighbouring digits.',[0,0,0],true));
digitNames.forEach((digit,i)=>step('return-'+i,'Center and tie',digit+' elastic return',['mimic-return-'+i],'mimic-return-'+i,`Route a light elastic return over the back of the ${digit.toLowerCase()} digit through the raised guides. Use only enough tension to reopen the two joints when the tendon releases.`, 'The digit opens freely and the elastic does not cut across a tape hinge.',[0,0,0],true));

export type MimicFitState={active:boolean;index:number;phase:'ready'|'fitting'|'fitted';elapsed:number;playing:boolean;autoplay:boolean};
export const mimicFitInitial=():MimicFitState=>({active:false,index:0,phase:'ready',elapsed:0,playing:false,autoplay:false});
export type MimicFitAction={type:'begin'|'close'|'fit'|'toggle'|'next'|'back'|'replay'|'auto'}|{type:'tick';ms:number};
export const mimicFitDuration=1400,mimicFitDwell=700;
export function mimicFitReduce(s:MimicFitState,a:MimicFitAction):MimicFitState{
 if(a.type==='begin')return{...mimicFitInitial(),active:true};
 if(a.type==='close')return mimicFitInitial();
 if(!s.active)return s;
 if(a.type==='back')return{...s,index:Math.max(0,s.index-1),phase:'ready',elapsed:0,playing:false,autoplay:false};
 if(a.type==='replay')return{...s,phase:'ready',elapsed:0,playing:false,autoplay:false};
 if(a.type==='fit')return s.phase==='ready'?{...s,phase:'fitting',elapsed:0,playing:true}:s;
 if(a.type==='auto')return s.index===mimicFitSteps.length-1&&s.phase==='fitted'?{...mimicFitInitial(),active:true,autoplay:true,playing:true,phase:'fitting'}:{...s,autoplay:true,playing:true,phase:s.phase==='ready'?'fitting':s.phase};
 if(a.type==='toggle')return{...s,playing:!s.playing};
 if(a.type==='next')return s.phase==='fitted'&&s.index<mimicFitSteps.length-1?{...s,index:s.index+1,phase:'ready',elapsed:0,playing:false,autoplay:false}:s;
 if(a.type!=='tick')return s;
 if(!Number.isFinite(a.ms)||a.ms<0)throw new RangeError('Assembly time must be nonnegative');
 if(!s.playing)return s;
 const elapsed=s.elapsed+Math.min(a.ms,100);
 if(s.phase==='fitting')return elapsed>=mimicFitDuration?{...s,phase:'fitted',elapsed:0,playing:s.autoplay}: {...s,elapsed};
 if(s.phase==='fitted'&&s.autoplay&&elapsed>=mimicFitDwell)return s.index<mimicFitSteps.length-1?{...s,index:s.index+1,phase:'fitting',elapsed:0}:{...s,playing:false,autoplay:false};
 return{...s,elapsed};
}
export function mimicFitProgress(s:MimicFitState){return s.phase==='fitted'?1:s.phase==='ready'?0:Math.min(1,s.elapsed/mimicFitDuration);}
export function mimicFitStatus(s:MimicFitState,id:string){
 if(!s.active)return{visible:true,progress:1,offset:[0,0,0] as MimicPoint,thread:false};
 const index=mimicFitSteps.findIndex(step=>step.parts.includes(id));if(index<0)return null;
 const step=mimicFitSteps[index],progress=index<s.index?1:index>s.index?0:mimicFitProgress(s),ease=progress*progress*(3-2*progress);
 return{visible:index<=s.index,progress,offset:step.approach.map(v=>v*(1-ease)) as MimicPoint,thread:!!step.thread};
}
