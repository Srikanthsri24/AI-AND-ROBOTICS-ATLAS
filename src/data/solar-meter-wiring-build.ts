import{solarMeterWires,type SolarWireId}from'./solar-meter-wiring';
import type{SolarWireMotions}from'./solar-meter-wire-routes';
import type{SolarInaClampKey}from'./solar-meter-board';
export type SolarWiringStep={id:string;title:string;what:string;why:string;check:string;part:string;duration:number;action:{wire:SolarWireId;end:'from'|'to'}|{clamp:SolarInaClampKey;target:0|1}|{panel:true}};
function end(wire:SolarWireId,side:'from'|'to',title:string):SolarWiringStep{const spec=solarMeterWires().find(w=>w.id===wire)!;return{id:wire+'-'+side,title,what:spec[side].kind==='bare'?'With the matching plate fully open, slide the short stripped core horizontally into this terminal. Keep all seven strands together.':'Move only this jumper end onto the named contact. The opposite end stays visibly loose or seated; do not use an adjacent hole.',why:spec.why,check:spec[side].kind==='bare'?'The copper bundle rests on the lower contact block with more than 3 mm retained engagement; no strand bridges to the other terminal.':'The actual pin or sleeve seats on its named contact and the jacket remains attached to both ends.',part:`solar-wire-${wire}-${side}`,duration:1500,action:{wire,end:side}};}
function clamp(key:SolarInaClampKey,target:0|1):SolarWiringStep{return{id:(target?'open-':'close-')+key,title:(target?'Release ':'Retain ')+key+' terminal',what:target?'Turn this terminal screw to lift its own clamping plate before inserting the stripped lead.':'Turn this terminal screw back down until its own plate bears on the inserted copper bundle.',why:'Each measured-current terminal has a separate plate. Opening one must not release the other connection. The panel stays covered and USB disconnected.',check:target?'This plate is visibly raised; the opposite terminal stays in its previous state.':'The plate touches the copper bundle; the lead stays seated on the lower contact block.',part:'solar-ina-screw-'+key,duration:1200,action:{clamp:key,target}};}
export const solarWiringSteps:readonly SolarWiringStep[]=[
 end('logic-reference','from','Fit common reference · Uno GND-P1'),end('logic-reference','to','Complete common reference · 17A'),
 end('sensor-reference','from','Fit INA219 GND sleeve'),end('sensor-reference','to','Complete sensor reference · 17E'),
 end('panel-return','to','Route prepared adapter return · 17B'),
 clamp('VIN-',1),end('load-feed','from','Insert load-feed copper · VIN−'),clamp('VIN-',0),end('load-feed','to','Complete measured load feed · 3E'),
 end('load-return','from','Fit 440 Ω return · 11A'),end('load-return','to','Complete load return · 17D'),
 end('logic-vcc','from','Fit USB-derived logic supply · Uno 5 V'),end('logic-vcc','to','Complete logic supply · INA219 logic VIN'),
 end('sda','from','Fit I²C data · Uno A4'),end('sda','to','Complete data · INA219 SDA'),
 end('scl','from','Fit I²C clock · Uno A5'),end('scl','to','Complete clock · INA219 SCL'),
 clamp('VIN+',1),end('panel-positive','to','Insert prepared positive pigtail · VIN+'),clamp('VIN+',0),
 {id:'panel-plug',title:'Seat the covered panel connector',what:'Keep the opaque shade closed. Align the matching 3.5 × 1.1 mm plug and socket, then slide the plug straight in.',why:'The illustrated adapter is centre-positive; verify real hardware polarity before wiring. Solar positive goes through the shunt and resistor load, never to Uno 5 V.',check:'The plug is fully seated, both terminal plates are closed and the USB cable remains disconnected.',part:'solar-panel-male-body',duration:1600,action:{panel:true}},
];
export type SolarWiringState={step:number;progress:number;playing:boolean};
export type SolarWiringPose={returnContact?:number;motions:SolarWireMotions;clamps:Partial<Record<SolarInaClampKey,number>>;panelWithdrawal:number;visibleWires:readonly SolarWireId[]};
export const solarWiringInitial=():SolarWiringState=>({step:0,progress:0,playing:false});
export function solarWiringAdvance(s:SolarWiringState,ms:number):SolarWiringState{if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use 0–100 ms wiring frames');if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/solarWiringSteps[s.step].duration);return{...s,progress,playing:progress<1};}
export function solarWiringNext(s:SolarWiringState){return!s.playing&&s.progress===1&&s.step<solarWiringSteps.length-1?{step:s.step+1,progress:0,playing:false}:s;}
export function solarWiringPrevious(s:SolarWiringState){return!s.playing&&s.step>0?{step:s.step-1,progress:1,playing:false}:s;}
export function solarWiringPose(s:SolarWiringState):SolarWiringPose{
 if(!Number.isInteger(s.step)||s.step<0||s.step>=solarWiringSteps.length||!Number.isFinite(s.progress)||s.progress<0||s.progress>1)throw new RangeError('Use a valid wiring step/progress');
 const motions:SolarWireMotions=Object.fromEntries(solarMeterWires().map(w=>[w.id,{from:w.from.kind==='fixed'?0:12,to:12}])),clamps:SolarWiringPose['clamps']={'VIN+':0,'VIN-':0},visibleWires:SolarWireId[]=[];let panelWithdrawal=24;
 for(let i=0;i<=s.step;i++){const action=solarWiringSteps[i].action,p=i<s.step?1:s.progress;if('wire'in action){if(!visibleWires.includes(action.wire))visibleWires.push(action.wire);motions[action.wire]![action.end]=12*(1-p);}else if('clamp'in action){const old=clamps[action.clamp]??0;clamps[action.clamp]=old+(action.target-old)*p;}else panelWithdrawal=24*(1-p);}
 return{motions,clamps,panelWithdrawal,visibleWires};
}
