import type{ClassBench}from'./classroom-circuit';
import type{ClassroomWorkshop}from'./classroom-workshop-runtime';
export type ClassAssemblyStep={id:string;station:ClassBench;kind:'board'|'component'|'wire';partId:string;label:string;instruction:string;why:string};
// Route the free leads in this order so they clear the already seated wires.
const rangeWiringOrder=['vcc-source','ground-source','trigger-source','vcc-sensor','trigger-sensor','echo-source','echo-sensor','ground-sensor'].map(id=>'range-'+id);
export const classAssemblySteps:ClassAssemblyStep[]=[
 {id:'switch-board',station:'switch',kind:'board',partId:'class-switch-bb-shell',label:'Switch breadboard',instruction:'Lower the 400-contact board onto the switch table with the numbered columns visible.',why:'The centre trench keeps the two five-contact banks separate. All component and jumper locations use these printed names.'},
 {id:'switch-button',station:'switch',kind:'component',partId:'class-button',label:'Tactile switch across the trench',instruction:'Align the signal legs with E24 and E26, and the opposite return legs with F24 and F26. Lower the switch straight into those holes.',why:'Each same-side pair is internally joined. Pressing joins the opposite pairs, allowing the D2 input to reach ground.'},
 {id:'switch-resistor',station:'switch',kind:'component',partId:'class-resistor',label:'220 ohm resistor in A11 and A15',instruction:'Place the two bent leads in A11 and A15. Keep the body above the plastic.',why:'The different numbered strips keep the resistor in series. Putting both ends in one strip would bypass it.'},
 {id:'switch-led',station:'switch',kind:'component',partId:'class-led',label:'LED anode E15 and cathode E16',instruction:'Align the anode lead with E15 and the cathode with E16, then seat both leads.',why:'E15 shares a strip with the resistor output at A15. E16 will return to ground through a separate jumper.'},
 {id:'switch-d9',station:'switch',kind:'wire',partId:'class-switch-d9',label:'D9 to B11 output jumper',instruction:'Seat the Uno D9 end first, then the B11 end. Only the metal pins enter the sockets.',why:'D9 now reaches the resistor input through the shared A11/B11 contact strip.'},
 {id:'switch-d2',station:'switch',kind:'wire',partId:'class-switch-d2',label:'D2 to B24 input jumper',instruction:'Seat the Uno D2 end first, then the B24 end beside the switch signal leg.',why:'B24 and E24 share one strip, so the sketch can observe the switch with INPUT_PULLUP.'},
 {id:'switch-ground',station:'switch',kind:'wire',partId:'class-uno-ground',label:'Uno GND to front ground bus',instruction:'Connect the Uno GND socket to the first socket of the front blue bus.',why:'The blue stripe alone does not ground the bus. This jumper supplies its electrical reference.'},
 {id:'switch-led-return',station:'switch',kind:'wire',partId:'class-led-ground',label:'B16 to front ground bus',instruction:'Connect B16 to socket 19 of the front ground bus, seating one end at a time.',why:'B16 shares the LED cathode strip E16 and completes the output return path.'},
 {id:'switch-button-return',station:'switch',kind:'wire',partId:'class-button-ground',label:'J24 to front ground bus',instruction:'Connect J24 to socket 24 of the same front ground bus.',why:'J24 shares the opposite switch pair at F24. Pressing can now pull D2 LOW.'},
 {id:'range-board',station:'range',kind:'board',partId:'class-range-bb-shell',label:'Range breadboard',instruction:'Lower the second board onto the range table. Keep its numbered columns visible.',why:'The four signals use separate main strips. None of this board’s long supply rails is used.'},
 ...([{id:'vcc',column:5,uno:'5 V',sensor:'VCC'},{id:'ground',column:23,uno:'GND',sensor:'GND'},{id:'trigger',column:11,uno:'D5',sensor:'TRIG'},{id:'echo',column:17,uno:'D6',sensor:'ECHO'}]as const).flatMap(n=>[
 {id:'range-'+n.id+'-source',station:'range' as const,kind:'wire' as const,partId:'class-range-'+n.id+'-source',label:n.uno+' to B'+n.column+' range jumper',instruction:'Seat the second Uno '+n.uno+' end, then B'+n.column+' on the range board.',why:'This numbered strip carries only '+n.sensor+'. Other numbered strips remain separate.'},
 {id:'range-'+n.id+'-sensor',station:'range' as const,kind:'wire' as const,partId:'class-range-'+n.id+'-sensor',label:'D'+n.column+' to sensor '+n.sensor+' jumper',instruction:'Raise the female connector onto the labelled '+n.sensor+' pin first. Then lower the male end into D'+n.column+'.',why:'B'+n.column+' and D'+n.column+' share a strip, completing the '+n.uno+' to '+n.sensor+' connection without joining neighbouring signals.'}
 ]).sort((a,b)=>rangeWiringOrder.indexOf(a.id)-rangeWiringOrder.indexOf(b.id))
];
export const classAssemblyNext=(s:ClassroomWorkshop,station:ClassBench)=>classAssemblySteps.find(p=>p.station===station&&!s.assembled.includes(p.id))??null;
export const classAssemblyReady=(s:ClassroomWorkshop,station:ClassBench)=>classAssemblySteps.filter(p=>p.station===station).every(p=>s.assembled.includes(p.id));
export type ClassAssemblyPose={visible:boolean;lift:number;from:number;to:number};
export type ClassAssemblyPoses=Record<string,ClassAssemblyPose>;
const clamp=(p:number)=>Math.max(0,Math.min(1,p)),smooth=(p:number)=>{const t=clamp(p);return t*t*(3-2*t);};
/** Exploded staging is a teaching presentation; fitted coordinates are the measured circuit coordinates. */
export function classAssemblyPoses(s:ClassroomWorkshop):ClassAssemblyPoses{
 const op=s.motion,p=op?.kind==='assemble'?clamp((s.clockUs-op.startUs)/op.durationUs):0;
 return Object.fromEntries(classAssemblySteps.map(step=>{
 const done=s.assembled.includes(step.id),active=op?.kind==='assemble'&&op.id===step.id,next=classAssemblyNext(s,step.station)?.id===step.id;
 const height=step.kind==='board'?35:45;
 return[step.id,{visible:done||active||next,lift:done?0:height*(1-smooth(active?p:0)),from:done?0:70*(1-smooth(active?p*2:0)),to:done?0:70*(1-smooth(active?(p-.5)*2:0))}];
 }));
}
