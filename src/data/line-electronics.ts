import {lineDriverMounts,lineDriverParts} from './line-driver-layout';
import {lineBreadboardParts} from './line-breadboard-layout';
import type {LineQtrPart} from './line-qtr-parts';
export const lineElectronicsParts=new Map<string,LineQtrPart>([
 ...lineDriverParts,...lineBreadboardParts,
 ...lineDriverMounts.flatMap((m,i)=>[
  {id:m.id+'-post',label:`Driver insulating post ${i+1}`,description:'The bored 8 mm hex post aligns with the carrier’s actual mounting hole and the prepared chassis bore. It keeps the driver solder joints clear of the deck.'},
  {id:m.id+'-base-screw',label:`Driver post base screw ${i+1}`,description:'This nominal M2×6 screw enters the post from below the deck. Its head bears on the deck underside, securing the support before the carrier is lowered.'},
  {id:m.id+'-screw',label:`Driver retaining screw ${i+1}`,description:'The separate M2×6 screw enters the post through the actual plated carrier hole. Its head bears on the PCB rim. It stops 0.65 mm before the opposing base screw; fine threads and tightening torque are omitted.'},
 ].map(p=>[p.id,p]as[string,LineQtrPart])),
]);
export type LineElectronicsStep={id:string;part:string;label:string;instruction:string;offset:number;turn?:boolean};
export const lineElectronicsSteps:LineElectronicsStep[]=[
 ...lineDriverMounts.map((m,i)=>({id:m.id+'-post',part:m.id+'-post',label:`Position driver support ${i+1}`,instruction:'Place the bored insulating support over its prepared chassis hole. Its upper face will support the driver PCB, clear of the solder joints.',offset:14})),
 ...lineDriverMounts.map((m,i)=>({id:m.id+'-base-screw',part:m.id+'-base-screw',label:`Secure driver support ${i+1}`,instruction:'Fit the separate base screw from below the deck into the support. The screw head bears on the plate underside; keep the post aligned.',offset:-10,turn:true})),
 {id:'lf-driver-kit',part:'lf-driver-pcb',label:'Lower the prepared motor driver',instruction:'Align both carrier bores with the supports and lower the prepared TB6612 board. Its headers and solder joints are supplied fitted; keep USB and the AA pack disconnected.',offset:35},
 ...lineDriverMounts.map((m,i)=>({id:m.id+'-screw',part:m.id+'-screw',label:`Retain the driver at bore ${i+1}`,instruction:'Fit the top screw through the actual plated bore into its support. It seats on the PCB rim, while the lower screw remains clear of its tip.',offset:12,turn:true})),
 {id:'lf-bb-foam',part:'lf-bb-foam',label:'Fit the breadboard mounting pad',instruction:'Place the insulating adhesive pad on the front deck. It supports the mini board across its whole footprint without covering the forward sensor cable window.',offset:16},
 {id:'lf-bb-kit',part:'lf-bb-shell',label:'Seat the mini breadboard',instruction:'Lower the prepared 170-contact board onto its pad. Each column has one A–E tie and a separate F–J tie; this mini board has no continuous power rail.',offset:24},
 {id:'lf-start-kit',part:'lf-start-case',label:'Fit Start across the centre gap',instruction:'Align the four matched switch legs with E11, E13, F11 and F13. Press straight down on the body. The two same-side pairs remain separate until the plunger is pressed.',offset:18},
];
export type LineElectronicsState={current:number;completed:number;progress:number;playing:boolean};
export const lineElectronicsInitial=():LineElectronicsState=>({current:0,completed:0,progress:0,playing:false});
export function lineElectronicsTick(s:LineElectronicsState,ms:number):LineElectronicsState{if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid electronics fitting time.');if(!s.playing||s.completed>s.current)return s;const progress=Math.min(1,s.progress+ms/2400);return{...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};}
export function lineElectronicsNext(s:LineElectronicsState):LineElectronicsState{return s.completed===s.current+1&&s.current<lineElectronicsSteps.length-1?{current:s.current+1,completed:s.completed,progress:0,playing:false}:s;}
export function lineElectronicsPose(s:LineElectronicsState,id:string){const i=lineElectronicsSteps.findIndex(p=>p.id===id);if(i<0)throw new RangeError('Unknown electronics fitting '+id);const p=i<s.completed?1:i===s.current?s.progress:0,e=p*p*(3-2*p),step=lineElectronicsSteps[i];return{visible:i<=s.current||i<s.completed,withdrawal:step.offset*(1-e),turn:step.turn?Math.max(0,Math.min(1,(p-.7)/.3))*Math.PI*4:0};}
