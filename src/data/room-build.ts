import{roomShellSteps,type RoomShellState,type RoomShellStep}from'./room-shell-assembly';
import{roomSensorAssemblySteps}from'./room-sensor-assembly';import{roomUnoAssemblySteps}from'./room-uno-assembly';import{roomDriverAssemblySteps}from'./room-driver-assembly';import{roomPowerAssemblySteps}from'./room-power-assembly';import{roomDistributionAssemblySteps}from'./room-distribution-assembly';import{roomDialAssemblySteps}from'./room-dial-assembly';
import{roomFeedSteps}from'./room-feeds';import{roomSensorWireSteps}from'./room-sensor-wires';import{roomDialWireSteps}from'./room-dial-wires';import{roomHarnessSteps}from'./room-driver-harness';import{roomReferenceSteps}from'./room-reference';import{roomFanOutputSteps}from'./room-fan-output';
export type RoomBuildPhase='shell'|'sensor'|'uno'|'driver'|'power'|'distribution'|'dial'|'computer'|'feeds'|'sensor-wires'|'dial-wires'|'harness'|'reference'|'fan-wires';
export type RoomBuildStep={id:string;phase:RoomBuildPhase;part:string;title:string;how:string;check:string;duration:number;mechanical?:RoomShellStep};
const mechanical=(phase:RoomBuildPhase,steps:readonly RoomShellStep[]):RoomBuildStep[]=>steps.map(s=>({id:phase+':'+s.id,phase,part:s.part,title:s.title,how:s.how+(phase==='shell'&&s.id==='fan'?' The supplied fan has two complete 200 mm prepared leads; carry both leads with the frame and keep their free ends away from the rotor.':phase==='dial'&&s.id==='pot'?' This kit potentiometer arrives with three factory-attached pigtails. Bring all three intact leads with its body; do not detach the prepared joints.':phase==='driver'&&s.id==='board'?' The single GND reference header is already factory-fitted and travels with the board.':''),check:s.check,duration:2400,mechanical:s}));
const wiring=(phase:RoomBuildPhase,steps:readonly{part:string;label:string;how:string;check:string}[]):RoomBuildStep[]=>steps.map((s,i)=>({id:phase+':'+i,phase,part:s.part,title:s.label,how:s.how,check:s.check,duration:phase==='fan-wires'||phase==='harness'&&i>=2?6000:2400}));
export const roomBuildSteps:readonly RoomBuildStep[]=[
 ...mechanical('shell',roomShellSteps),...mechanical('sensor',roomSensorAssemblySteps),
 // Mount the controller before bringing the prepared dial pigtails into the room.
 ...mechanical('uno',roomUnoAssemblySteps),...mechanical('driver',roomDriverAssemblySteps),
 ...mechanical('power',roomPowerAssemblySteps),...mechanical('distribution',roomDistributionAssemblySteps),...mechanical('dial',roomDialAssemblySteps),
 ...mechanical('computer',[{id:'computer',node:'room-usb-hardware',part:'room-usb-computer',offset:[0,30,0],title:'Place the programming computer and its cable',how:'Lower the teaching computer together with its prepared USB cable onto the dry bench. Both plugs remain withdrawn. Keep the independent fan barrel withdrawn too.',check:'The computer feet meet the bench, and the factory cable stays attached to its two grips. No USB or fan power is applied during assembly.'}]),
 ...wiring('feeds',roomFeedSteps),...wiring('sensor-wires',roomSensorWireSteps),...wiring('dial-wires',roomDialWireSteps),...wiring('harness',roomHarnessSteps),...wiring('reference',roomReferenceSteps),...wiring('fan-wires',roomFanOutputSteps),
];
export const roomBuildPhases=[...new Set(roomBuildSteps.map(s=>s.phase))];
export type RoomBuildState=RoomShellState;
export function roomBuildInitial():RoomBuildState{return{current:0,completed:0,progress:0,playing:false};}
export function roomBuildDone(s:RoomBuildState){return s.completed===roomBuildSteps.length;}
export function roomBuildPlay(s:RoomBuildState):RoomBuildState{return s.completed>s.current?s:{...s,playing:true};}
export function roomBuildTick(s:RoomBuildState,dt:number):RoomBuildState{
 if(!Number.isFinite(dt)||dt<0)throw new RangeError('Build elapsed time must be finite and non-negative.');
 if(!s.playing||dt===0)return s;
 const raw=Math.min(1,s.progress+dt/roomBuildSteps[s.current].duration),progress=raw>1-1e-12?1:raw;
 return{...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};
}
export function roomBuildNext(s:RoomBuildState):RoomBuildState{return s.playing||s.completed!==s.current+1||roomBuildDone(s)?s:{current:s.current+1,completed:s.completed,progress:0,playing:false};}
export function roomBuildLocal(s:RoomBuildState,phase:RoomBuildPhase,preview:number|null=null):RoomShellState{
 const start=roomBuildSteps.findIndex(v=>v.phase===phase),count=roomBuildSteps.filter(v=>v.phase===phase).length;
 if(start<0)throw new RangeError('Unknown build phase.');
 if(preview!==null&&(!Number.isFinite(preview)||preview<0||preview>1))throw new RangeError('Preview must be 0–1.');
 if(s.current<start)return{current:0,completed:0,progress:0,playing:false};
 if(s.current>=start+count)return{current:count-1,completed:count,progress:1,playing:false};
 return{current:s.current-start,completed:s.completed-start,progress:preview??s.progress,playing:s.playing&&preview===null};
}
export function roomBuildPose(s:RoomBuildState,index:number,preview:number|null=null){
 const step=roomBuildSteps[index];if(!step?.mechanical)throw new RangeError('This is not a mechanical fitting.');
 const p=index<s.completed?1:index===s.current?preview??s.progress:0;
 if(!Number.isFinite(p)||p<0||p>1)throw new RangeError('Preview must be 0–1.');
 const eased=p*p*(3-2*p);return{visible:index<=s.current,offset:step.mechanical.offset.map(v=>v*(1-eased))as[number,number,number]};
}
export function roomBuildSerialize(s:RoomBuildState){return JSON.stringify({version:1,current:s.current,completed:s.completed,progress:s.progress});}
export function roomBuildRestore(raw:string|null):RoomBuildState{
 try{const s=JSON.parse(raw??'null');if(s?.version!==1||!Number.isInteger(s.current)||s.current<0||s.current>=roomBuildSteps.length||!Number.isInteger(s.completed)||s.completed<s.current||s.completed>s.current+1||!Number.isFinite(s.progress)||s.progress<0||s.progress>1||(s.completed>s.current)!==(s.progress===1))return roomBuildInitial();return{current:s.current,completed:s.completed,progress:s.progress,playing:false};}catch{return roomBuildInitial();}
}
