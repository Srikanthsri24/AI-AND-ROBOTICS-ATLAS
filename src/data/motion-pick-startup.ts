import {motionPadSample,motionPickBoot,motionReadPad,type MotionPadSample,type MotionPickController} from './motion-pick-controller';

export type MotionStartupEvent={atUs:number;kind:'sample'|'complete';accepted:number};
/** Interactive setup() timing. Each sample is captured at its actual source
 * request time, so moving the pad or holding Enable during setup can fail it.
 * The adapter supplies bus duration; this is not Wire electrical emulation. */
export class MotionPickStartup {
 readonly samples:MotionPadSample[]=[];
 readonly startUs:number;
 readonly wakeAck:boolean;
 readonly wakeCostUs:number;
 result:MotionPickController|null=null;
 accepted=0;
 private phase:'wake'|'sample'|'delay'|'complete'='wake';
 private dueUs:number;
 private sampled:MotionPadSample|null=null;
 private lastUs:number;
 constructor({startUs=0,wakeAck=true,wakeCostUs=0}:{startUs?:number;wakeAck?:boolean;wakeCostUs?:number}={}){
  if(!Number.isSafeInteger(startUs)||startUs<0||!Number.isInteger(wakeCostUs)||wakeCostUs<0||wakeCostUs>3000)throw new RangeError('Use a monotonic source clock and bounded wake time');
  this.startUs=startUs;this.wakeAck=wakeAck;this.wakeCostUs=wakeCostUs;this.lastUs=startUs;this.dueUs=startUs+wakeCostUs+(wakeAck?150000:0);
 }
 private complete(atUs:number,events:MotionStartupEvent[]){
  const samples=[...this.samples];while(samples.length<24)samples.push(motionPadSample());
  this.result=motionPickBoot({startUs:this.startUs,wakeAck:this.wakeAck,wakeCostUs:this.wakeCostUs,samples});
  if(this.result.nowUs!==atUs)throw new Error('Startup adapter diverged from retained sketch timing');
  this.phase='complete';events.push({atUs,kind:'complete',accepted:this.accepted});
 }
 advance(toUs:number,sampleAt:(atUs:number)=>MotionPadSample):MotionStartupEvent[]{
  if(!Number.isSafeInteger(toUs)||toUs<this.lastUs)throw new RangeError('Advance startup monotonically');
  const events:MotionStartupEvent[]=[];
  while(this.phase!=='complete'&&this.dueUs<=toUs){
   const at=this.dueUs;
   if(this.phase==='wake'){
    if(!this.wakeAck){this.complete(at,events);break;}
    this.capture(at,sampleAt);continue;
   }
   if(this.phase==='sample'){
    const sample=this.sampled!,read=motionReadPad(sample);
    if(sample.enable||!read.valid||Math.abs(read.pitch)>10||Math.abs(read.roll)>10){this.complete(at,events);break;}
    this.accepted++;events.push({atUs:at,kind:'sample',accepted:this.accepted});
    this.phase='delay';this.dueUs=at+20000;continue;
   }
   if(this.accepted===24){this.complete(at,events);break;}
   this.capture(at,sampleAt);
  }
  this.lastUs=toUs;return events;
 }
 private capture(atUs:number,sampleAt:(atUs:number)=>MotionPadSample){
  const source=sampleAt(atUs),sample={...source,raw:[...source.raw] as [number,number,number]};
  motionReadPad(sample); // Validate supplied bounds before retaining the sample.
  this.samples.push(sample);this.sampled=sample;this.phase='sample';
  this.dueUs=atUs+(sample.enable?0:sample.costUs);
 }
}
