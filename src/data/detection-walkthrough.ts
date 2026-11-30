import { detectionWorldInitial, detectionWorldAdvance, detectionWorldCommand, type DetectionWorld, type DetectionWorldAction } from './detection-bench-world';
import { detectionWorkshopGuide } from './detection-workshop-guide';
import type { DetectionBenchView } from '../modules/DetectionBenchScene';
type Event={at:number;step:number;title:string;text:string;view:DetectionBenchView;action?:DetectionWorldAction};
const events:Event[]=[];let cursor=0;
for(const [step,g] of detectionWorkshopGuide.entries()) {
  events.push({at:cursor,step,title:g.title,text:g.instruction,view:g.view});
  events.push({at:cursor+1000,step,title:g.title,text:g.expected,view:g.view,action:g.action});
  cursor+=g.duration+1800;
}
const bench=cursor,step=detectionWorkshopGuide.length-1;
function trial(offset:number,title:string,text:string,view:DetectionBenchView,action?:DetectionWorldAction){events.push({at:bench+offset,step,title,text,view,action})}
trial(0,'Three sensors, three different answers','The checked kit is powered and running. Wait for a fresh report: a motion count, a distance and a tag identity.','bench');
trial(2500,'Move the metal reflector','Watch the carriage roll along its rails and the radar’s yellow output pulse. The report counts falling edges; it does not report the reflector’s distance.','motion',{type:'radar-target',action:'move'});
trial(6500,'Slide the flat target to 80 cm','The sonar target moves along its ruler. A fresh report changes from 40 to 80 cm while radar movement continues independently.','lane',{type:'sonar-target',action:'far'});
trial(11000,'Present classroom Tag A','The badge lifts from its pocket and approaches the copper antenna. Its example UID appears alongside the other two readings.','reader',{type:'rfid',action:'present-A'});
trial(15500,'Read all three fields together','Look at the actual laptop screen: motion count, 80 cm and Tag A’s identity are separate fields from one reference sketch.','display');
trial(18500,'A tilted target can lose its echo','Tilt the flat card. The ideal reflected path misses the receiver, so the next result says no echo. RFID identity and radar movement remain separate.','lane',{type:'sonar-target',action:'tilt'});
trial(22000,'Hold the reflector still','The carriage stops, but an earlier LOW pulse and an existing report window may finish. Wait for a completely fresh still window before expecting zero.','motion',{type:'radar-target',action:'hold'});
trial(25500,'Return Tag A','Move the badge clear of the antenna and back into its tray. Its previous UID is not a permanent detection.','reader',{type:'rfid',action:'return'});
trial(29000,'Compare a different identity','Present Tag B in the same physical position. A new UID distinguishes the badge; its colour does not create the identity.','reader',{type:'rfid',action:'present-B'});
trial(33000,'Return Tag B','Clear the reader before trying a plain card. Only one badge is presented in this experiment.','reader',{type:'rfid',action:'return'});
trial(36500,'A plain card has no tag UID','Place the plain card over the same antenna. Its pose is correct, but no RF tag is present, so the fresh report says no tag.','reader',{type:'rfid',action:'present-plain'});
trial(41000,'Compare evidence, not appearances','The still reflector gives zero fresh edges, the tilted sonar card gives no echo, and the plain card gives no tag. These are three different outcomes.','display');
trial(44500,'Return the plain card','The card returns to its own pocket, ready for another comparison.','tags',{type:'rfid',action:'return'});
trial(48000,'Disconnect before rewiring','Withdraw the real USB-B plug. Physical contact overlap ends, the power indicators turn off, and the sketch produces no new reports.','usb',{type:'usb',action:'uno-out'});
trial(51000,'Try it yourself','Return to your own assembly or reset a new virtual kit. These browser responses teach the sketch; they are not calibrated RF or acoustic measurements.','bench');
export const detectionWalkthroughEvents:readonly Event[]=events;
export const detectionWalkthroughDuration=bench+54000;
export type DetectionWalkthrough={elapsed:number;world:DetectionWorld;index:number;done:boolean};
export const detectionWalkthroughInitial=():DetectionWalkthrough=>({elapsed:0,world:detectionWorldInitial(),index:0,done:false});
export function detectionWalkthroughAdvance(s:DetectionWalkthrough,ms:number):DetectionWalkthrough {
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid walkthrough interval');
 const end=Math.min(detectionWalkthroughDuration,s.elapsed+Math.round(ms*1000)/1000);
 let world=s.world,index=s.index,at=s.elapsed;
 while(index<events.length&&events[index].at<=end){const event=events[index++];world=detectionWorldAdvance(world,event.at-at);at=event.at;if(event.action)world=detectionWorldCommand(world,event.action)}
 world=detectionWorldAdvance(world,end-at);
 return{elapsed:end,world,index,done:end===detectionWalkthroughDuration};
}
export const detectionWalkthroughCaption=(s:DetectionWalkthrough)=>events[Math.max(0,s.index-1)];
