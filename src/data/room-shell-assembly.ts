import {Path,Shape} from 'three';
import {roomSensorMounts} from './room-sensor-mount';
import {roomExhaustHoles,roomExhaustParts} from './room-exhaust';
export const roomFanCentre=[45,92,-80] as const;
export const roomShellParts:readonly(readonly[string,string,string])[]=[
 ['room-floor','Prepared room floor','This 220 × 160 mm card floor supports the cutaway room. The open front and roof let you inspect the circuit and airflow path; they are a teaching cutaway rather than a sealed real room.'],
 ['room-rear-wall','Prepared exhaust wall','This 2 mm wall has an actual 35 mm air opening and four M3 clearance holes. The fan sits against its inside face; separate washers and nuts clamp its outside face. Two smaller prepared holes are reserved for the later sensor mount.'],
 ['room-inlet-wall','Inlet wall','The separate 28 × 45 mm inlet provides replacement air on the opposite side of the room. Blocking it in the later experiment restricts useful airflow even when the fan rotates.'],
 ['room-side-wall','Cutaway side wall','This third wall gives the model its room shape. The roof and front remain open for viewing. The prepared card joints are held square while their adhesive sets.'],
 ...roomExhaustParts,
];
function outline(width:number,height:number){const s=new Shape();s.moveTo(-width/2,0);s.lineTo(width/2,0);s.lineTo(width/2,height);s.lineTo(-width/2,height);s.closePath();return s;}
export function roomRearWallShape(){const s=outline(220,140);for(const[x,y,r]of [[45,90,17.5],...roomExhaustHoles.map(([x,y])=>[45+x,90+y,1.7]),...roomSensorMounts.map(p=>[p.x,p.y-2,1.1])]){const h=new Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);}return s;}
export function roomInletWallShape(){const s=outline(160,140),h=new Path();h.moveTo(-44,32.5);h.lineTo(-16,32.5);h.lineTo(-16,77.5);h.lineTo(-44,77.5);h.closePath();s.holes.push(h);return s;}
export type RoomShellStep={id:string;node:string;part:string;offset:readonly[number,number,number];title:string;how:string;check:string;rear?:boolean};
const shell:RoomShellStep[]=[
 {id:'floor',node:'room-floor',part:'room-floor',offset:[0,25,0],title:'Lay down the prepared floor',how:'Lower the card floor flat onto the workbench. Its front and rear edges define the room footprint.',check:'The floor bottom meets the bench at y=0; keep the room front open.'},
 {id:'rear',node:'room-rear-wall',part:'room-rear-wall',offset:[0,150,0],title:'Set the exhaust wall square',how:'Lower the prepared rear wall behind the floor. The large opening and four small bolt holes are already cut by the instructor.',check:'The lower wall edge meets the floor top. Its inside face aligns with the rear edge.'},
 {id:'inlet',node:'room-inlet-wall',part:'room-inlet-wall',offset:[0,150,0],title:'Fit the separate inlet wall',how:'Lower the left wall. Leave its rectangular air inlet unobstructed and hold its joint square while the prepared adhesive sets.',check:'The inlet remains an actual open passage, separate from the exhaust opening.'},
 {id:'side',node:'room-side-wall',part:'room-side-wall',offset:[0,150,0],title:'Fit the third wall',how:'Lower the right wall onto the prepared floor joint. Keep the roof and front open for the cutaway lesson.',check:'The wall edges meet the floor and rear wall without entering their solids.'},
 {id:'fan',node:'room-fan-body',part:'room-fan-case',offset:[0,0,50],title:'Hold the fan against the vent',how:'Move the factory-assembled fan straight toward the inside of the rear wall. Keep its pigtails clear and hold it while fitting the guard and bolts.',check:'The four bores align. The moulded frame back bears against the inside wall face.'},
];
export const roomShellSteps:readonly RoomShellStep[]=[...shell,
 ...roomExhaustHoles.map((_,i)=>({id:'spacer-'+i,node:'room-fan-spacer-'+i,part:'room-fan-spacer-'+i,offset:[0,0,25] as const,title:'Fit guard spacer '+(i+1),how:'Slide this bored spacer straight toward its corner bore. Keep its centre aligned with the future screw shaft.',check:'Its rear face bears on the frame at z=10 mm; its front will support the guard.'})),
 {id:'guard',node:'room-fan-guard',part:'room-fan-guard',offset:[0,0,35],title:'Rest the guard on all four spacers',how:'Bring the metal guard straight toward the fan. Align all four corner holes and hold it against the fitted spacers.',check:'The guard bears on four solid spacers and remains clear of the rotor.'},
 ...roomExhaustHoles.map((_,i)=>({id:'screw-'+i,node:'room-fan-screw-'+i,part:'room-fan-screw-'+i,offset:[0,0,35] as const,title:'Insert retaining screw '+(i+1),how:'Insert this M3 screw from the room side through the guard, spacer, fan and prepared wall bore.',check:'Its head meets the guard and its shaft emerges behind the wall.'})),
 ...roomExhaustHoles.map((_,i)=>({id:'washer-'+i,node:'room-fan-washer-'+i,part:'room-fan-washer-'+i,offset:[0,0,-25] as const,title:'Fit rear washer '+(i+1),how:'From the outside of the rear wall, slide the open washer over this exposed screw shaft.',check:'The washer bears flat on the wall outside face; its bore clears the shaft.',rear:true})),
 ...roomExhaustHoles.map((_,i)=>({id:'nut-'+i,node:'room-fan-nut-'+i,part:'room-fan-nut-'+i,offset:[0,0,-25] as const,title:'Secure rear nut '+(i+1),how:'Move the hollow nut along the matching shaft until it meets its washer. Have the instructor hold the screw and snug the real fastener without crushing the card.',check:'The nut meets its washer and the screw extends beyond it. Fine threading and tightening forces are not animated.',rear:true})),
];
export type RoomShellState={current:number;completed:number;progress:number;playing:boolean};
export function roomShellInitial():RoomShellState{return{current:0,completed:0,progress:0,playing:false};}
export function roomShellPlay(s:RoomShellState){return s.completed>s.current?s:{...s,playing:true};}
export function roomShellTick(s:RoomShellState,dt:number):RoomShellState{if(!Number.isFinite(dt)||dt<0)throw new RangeError('Elapsed time must be finite and non-negative');if(!s.playing)return s;const progress=Math.min(1,s.progress+Math.min(dt,100)/1800);return{...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};}
export function roomShellNext(s:RoomShellState):RoomShellState{return s.playing||s.completed!==s.current+1||s.current===roomShellSteps.length-1?s:{current:s.current+1,completed:s.completed,progress:0,playing:false};}
export function roomShellPose(s:RoomShellState,i:number,preview:number|null=null){const step=roomShellSteps[i];if(!step)throw new RangeError('Unknown fitting');const p=i<s.current?1:i>s.current?0:preview??s.progress;if(!Number.isFinite(p)||p<0||p>1)throw new RangeError('Progress must be 0–1');const eased=p*p*(3-2*p);return{visible:i<=s.current,offset:step.offset.map(v=>v*(1-eased)) as[number,number,number]};}
