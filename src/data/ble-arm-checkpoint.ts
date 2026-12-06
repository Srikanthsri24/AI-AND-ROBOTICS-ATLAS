import {bleArmAssemblyInitial,bleArmAssemblyAct,type BleArmAssemblyFlow,type BleArmAssemblyAction} from './ble-arm-assembly-flow';
import {bleArmCalibrationChecks} from './ble-arm-calibration';
import {raArmMechanicalFits} from './rover-arm-assembly';
import {bleArmBoardFits} from './ble-arm-board-assembly';
import {bleArmWireFits} from './ble-arm-wiring';
import {bleArmOperatingChecks} from './ble-arm-operation';
export const bleArmCheckpointKey='atlas-ble-arm-workshop-v1';
const phases=['unloaded-checks','mechanics','boards','wiring','operation','transfer'] as const;
type Flags={logic:boolean;servo:boolean;connected:boolean};
type Fit={count:number;active:boolean;progress:number};
type Checkpoint={version:1;phase:BleArmAssemblyFlow['phase'];channels:number[];service:Flags&{channel:number;count:number;pending:boolean};mechanics:Fit;boards:Fit;wiring:Fit;operating:(Flags&{count:number;pending:boolean})|null;transfer:{step:number;mode:string}|null;selected:string;review:string};
const flags=(b:BleArmAssemblyFlow['service']['bench']):Flags=>({logic:b.host,servo:b.servo,connected:b.connected});
const fit=(s:{completed:readonly string[];active:string|null;progress:number}):Fit=>({count:s.completed.length,active:!!s.active,progress:s.progress});
/** Store semantic milestones, not mutable controllers or user-supplied geometry.
 * Replaying guarded actions keeps a checkpoint compact and model-versioned. */
export function bleArmCheckpointEncode(s:BleArmAssemblyFlow,selected='',review=''){
 const c:Checkpoint={version:1,phase:s.phase,channels:s.assembly.calibrated.map(c=>c.channel),service:{...flags(s.service.bench),channel:s.service.channel,count:s.service.observed.length,pending:s.service.requested===bleArmCalibrationChecks[s.service.observed.length]},mechanics:fit(s.assembly),boards:fit(s.boards),wiring:fit(s.wiring),operating:s.operation?{...flags(s.operation.bench),count:s.operation.observed.length,pending:!!s.operation.requested}:null,transfer:s.transfer?{step:s.transfer.step,mode:s.transfer.mode}:null,selected,review};
 return JSON.stringify(c);
}
const integer=(n:unknown,max:number)=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=max;
const object=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const power=(v:any)=>object(v)&&['logic','servo','connected'].every(k=>typeof v[k]==='boolean')&&(!v.servo||v.logic)&&(!v.connected||v.logic);
const fitting=(v:any,max:number)=>object(v)&&integer(v.count,max)&&typeof v.active==='boolean'&&typeof v.progress==='number'&&Number.isFinite(v.progress)&&v.progress>=0&&v.progress<1&&(!v.active?v.progress===0:v.count<max);
export type BleArmRestored={flow:BleArmAssemblyFlow;selected:string;review:string};
export function bleArmCheckpointDecode(raw:string|null):BleArmRestored|null{
 if(!raw||raw.length>8000)return null;
 try{
  const c=JSON.parse(raw) as Checkpoint,index=phases.indexOf(c.phase);
  if(!object(c)||c.version!==1||index<0||!Array.isArray(c.channels)||c.channels.length>6||new Set(c.channels).size!==c.channels.length||c.channels.some(ch=>!integer(ch,5))||!power(c.service)||!integer(c.service.channel,5)||!integer(c.service.count,3)||typeof c.service.pending!=='boolean'||!fitting(c.mechanics,raArmMechanicalFits.length)||!fitting(c.boards,bleArmBoardFits.length)||!fitting(c.wiring,bleArmWireFits.length)||typeof c.selected!=='string'||c.selected.length>120||typeof c.review!=='string'||c.review.length>120)return null;
  if(index<1&&(c.mechanics.count||c.mechanics.active)||index<2&&(c.boards.count||c.boards.active)||index<3&&(c.wiring.count||c.wiring.active)||index<4&&c.operating!==null||index<5&&c.transfer!==null)return null;
  if(index>=1&&c.channels.length!==6)return null;
  if(c.operating!==null&&(!power(c.operating)||!integer(c.operating.count,13)||typeof c.operating.pending!=='boolean'||c.operating.pending&&c.operating.count===13||(c.operating.count>0||c.operating.pending)&&(!c.operating.logic||!c.operating.servo)))return null;
  if(c.transfer!==null&&(!object(c.transfer)||!integer(c.transfer.step,6)||!['ready','playing','paused','complete','error'].includes(c.transfer.mode)||c.transfer.mode==='complete'&&c.transfer.step!==6||c.transfer.mode==='ready'&&c.transfer.step!==0))return null;
  let s=bleArmAssemblyInitial();const act=(a:BleArmAssemblyAction)=>{s=bleArmAssemblyAct(s,a);};
  const servicePower=(f:Flags)=>{
   if(s.service.bench.servo&&!f.servo)act({type:'power',source:'servo',on:false});
   if(s.service.bench.host!==f.logic)act({type:'power',source:'logic',on:f.logic});
   if(s.service.bench.servo!==f.servo)act({type:'power',source:'servo',on:f.servo});
   if(s.service.bench.connected!==f.connected)act({type:'connect',connected:f.connected});
  };
  const allOn:Flags={logic:true,servo:true,connected:true},off:Flags={logic:false,servo:false,connected:false};
  for(const channel of c.channels){act({type:'select',channel});servicePower(allOn);for(const check of bleArmCalibrationChecks){act({type:'request',check});act({type:'advance',ms:1500});act({type:'observe',check});}servicePower(off);act({type:'record'});}
  const recorded=c.channels.includes(c.service.channel);
  if(recorded){if(c.channels.at(-1)!==c.service.channel||c.service.count!==3||c.service.pending||c.service.logic||c.service.servo||c.service.connected)return null;}
  else{
   act({type:'select',channel:c.service.channel});
   if(c.service.count||c.service.pending){servicePower(allOn);for(const check of bleArmCalibrationChecks.slice(0,c.service.count)){act({type:'request',check});act({type:'advance',ms:1500});act({type:'observe',check});}if(c.service.pending){const check=bleArmCalibrationChecks[c.service.count];if(!check)return null;act({type:'request',check});}}
   servicePower(c.service);
  }
  const replay=(value:Fit,list:readonly {id:string}[],duration:number)=>{for(const f of list.slice(0,value.count)){act({type:'fit',id:f.id});act({type:'advance',ms:duration});}if(value.active){act({type:'fit',id:list[value.count].id});if(value.progress)act({type:'advance',ms:value.progress*duration});}};
  if(index>=1){act({type:'begin-mechanics'});replay(c.mechanics,raArmMechanicalFits,1000);}
  if(index>=2){act({type:'begin-boards'});replay(c.boards,bleArmBoardFits,1000);}
  if(index>=3){act({type:'begin-wiring'});replay(c.wiring,bleArmWireFits,1200);}
  if(index>=4){
   const op=c.operating;if(!op)return null;act({type:'begin-operation'});
   const operatingPower=(f:Flags)=>{const b=()=>s.operation!.bench;if(b().servo&&!f.servo)act({type:'operating-power',source:'servo',on:false});if(b().host!==f.logic)act({type:'operating-power',source:'logic',on:f.logic});if(b().servo!==f.servo)act({type:'operating-power',source:'servo',on:f.servo});if(b().connected!==f.connected)act({type:'operating-connect',connected:f.connected});};
   if(op.count||op.pending){operatingPower(allOn);for(const check of bleArmOperatingChecks.slice(0,op.count)){act({type:'operating-request',id:check.id});act({type:'advance',ms:1500});act({type:'operating-observe',id:check.id});}if(op.pending)act({type:'operating-request',id:bleArmOperatingChecks[op.count].id});}
   operatingPower(op);
  }
  if(index>=5){
   const trial=c.transfer;if(!trial)return null;act({type:'begin-transfer'});
   if(trial.mode!=='ready'){
    act({type:'transfer-play'});let elapsed=0;
    while(s.transfer!.step<trial.step||trial.mode==='complete'&&s.transfer!.mode!=='complete'){if(elapsed>=60000||s.transfer!.mode==='error')return null;act({type:'advance',ms:5});elapsed+=5;}
    if(trial.mode==='error')s={...s,transfer:{...s.transfer!,mode:'error',message:'The saved trial stopped before completion. Reset this trial to try again.'}};
    else if(trial.mode!=='complete')act({type:'transfer-pause'});
   }
  }
  const list=c.phase==='mechanics'?raArmMechanicalFits:c.phase==='boards'?bleArmBoardFits:c.phase==='wiring'?bleArmWireFits:[],completed=c.phase==='mechanics'?c.mechanics.count:c.phase==='boards'?c.boards.count:c.phase==='wiring'?c.wiring.count:0;
  const review=list.slice(0,completed).some(f=>f.id===c.review)?c.review:'';
  return{flow:s,selected:c.selected,review};
 }catch{return null;}
}
export function bleArmCheckpointFocus(s:BleArmAssemblyFlow){
 if(s.phase==='unloaded-checks')return'ble-service-unloaded-servo';
 if(s.phase==='mechanics')return s.assembly.active?raArmMechanicalFits.find(f=>f.id===s.assembly.active)!.part:'ble-assembly-mechanism';
 if(s.phase==='boards')return s.boards.active?bleArmBoardFits.find(f=>f.id===s.boards.active)!.part:'ble-assembly-scene';
 if(s.phase==='wiring')return s.wiring.active?bleArmWireFits.find(f=>f.id===s.wiring.active)!.part:'ble-assembly-scene';
 return s.phase==='transfer'?'ble-arm-transfer-view':'ra-arm-mechanics';
}
export function bleArmCheckpointPaused(s:BleArmAssemblyFlow){return s.phase==='unloaded-checks'?s.service.bench.host||s.service.bench.servo:s.phase==='mechanics'?!!s.assembly.active:s.phase==='boards'?!!s.boards.active:s.phase==='wiring'?!!s.wiring.active:s.phase==='operation'?s.operation!.bench.host||s.operation!.bench.servo:false;}
