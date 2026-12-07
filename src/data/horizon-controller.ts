/** Browser counterpart of automatic_solar_sweep.ino. Commands remain distinct
 * from the observed physical servo pose used by the optical simulation. */
export type HorizonPhase='IDLE'|'SCAN'|'RETURN';
export type HorizonSample={heading:number;count:number;at:number;actual:number};
export type HorizonController={now:number;phase:HorizonPhase;heading:number;retained:number;bestHeading:number;bestValue:number;phaseAt:number;lastScanAt:number;changedAt:number;raw:boolean;stable:boolean;samples:HorizonSample[];lines:string[];scans:number;dim:boolean;trigger:'manual'|'automatic'|null};
export const horizonControllerInitial=(pressed=false):HorizonController=>({now:0,phase:'IDLE',heading:0,retained:0,bestHeading:0,bestValue:0,phaseAt:0,lastScanAt:0,changedAt:0,raw:pressed,stable:pressed,samples:[],lines:['Heading 0. Press Scan or wait for automatic sweep.'],scans:0,dim:false,trigger:null});
const elapsed=(now:number,then:number)=>(now-then)>>>0;
const log=(s:HorizonController,text:string):HorizonController=>({...s,lines:[...s.lines.slice(-39),text]});
export function horizonControllerLoop(previous:HorizonController,now:number,pressed:boolean,adc:()=>number,actual=previous.heading):HorizonController{
 if(!Number.isInteger(now)||now<0||now>0xffffffff||!Number.isFinite(actual))throw new RangeError('Use a uint32 millis clock and finite observed heading');let s={...previous,now},scanPressed=false;
 if(pressed!==s.raw)s={...s,raw:pressed,changedAt:now};
 if(s.raw!==s.stable&&elapsed(now,s.changedAt)>=35){s={...s,stable:s.raw};scanPressed=s.stable;}
 if(s.phase==='IDLE'&&(scanPressed||elapsed(now,s.lastScanAt)>=25000))return{...s,bestValue:-1,heading:-60,phaseAt:now,phase:'SCAN',samples:[],dim:false,trigger:scanPressed?'manual':'automatic'};
 if(s.phase==='SCAN'&&elapsed(now,s.phaseAt)>=300){let sum=0;for(let i=0;i<8;i++){const n=adc();if(!Number.isInteger(n)||n<0||n>1023)throw new RangeError('ADC counts must be0…1023 integers');sum+=n;}const count=Math.floor(sum/8);s=log({...s,samples:[...s.samples,{heading:s.heading,count,at:now,actual}]},s.heading+','+count);
  if(count>s.bestValue||count===s.bestValue&&Math.abs(s.heading-s.retained)<Math.abs(s.bestHeading-s.retained))s={...s,bestHeading:s.heading,bestValue:count};
  if(s.heading<60)s={...s,heading:s.heading+10};else{if(s.bestValue>=180)s={...s,retained:s.bestHeading};else s=log({...s,dim:true},'Dim sweep: preserving last retained heading.');s={...s,heading:s.retained,phase:'RETURN'};}return{...s,phaseAt:now};
 }
 if(s.phase==='RETURN'&&elapsed(now,s.phaseAt)>=300)return log({...s,lastScanAt:now,phase:'IDLE',scans:s.scans+1},'Retained heading: '+s.retained);
 return s;
}
export function horizonServoAdvance(current:number,target:number,ms:number,tracking:boolean){if(![current,target,ms].every(Number.isFinite)||ms<0||ms>100||target< -60||target>60)throw new RangeError('Bound servo pose, command and0…100ms frame');if(!tracking)return current;const delta=target-current,travel=ms*.4;return Math.abs(delta)<=travel+1e-10?target:current+Math.sign(delta)*travel;}
