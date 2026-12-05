import type {LockerPoint} from './fingerprint-locker-mechanics';
/** Cabinet panel fitting and eight prepared folded retaining strips. */
export const lockerShellSteps=[
 {id:'locker-floor',title:'Seat the cabinet base',offset:[0,80,0],why:'A level base establishes the reference for every wall.',how:'Lower the prepared 220 × 180 mm panel flat onto the bench. Keep its long edge facing you.',check:'The bottom face touches the bench; the panel is not tilted.'},
 {id:'locker-rear-wall',title:'Align the rear wall',offset:[0,0,-90],why:'The rear panel fixes the cabinet depth and squares the side walls.',how:'Support the prepared rear panel upright and slide it to the rear edge of the base. Its bottom meets the base top.',check:'The wall sits between the future side panels, without overhanging the base.'},
 {id:'locker-left-wall',title:'Dry-fit the left wall',offset:[-90,0,0],why:'This stationary wall will support the door-frame hinge edge.',how:'Support the panel vertically and slide it inward from the left. Do not slide it through the rear panel.',check:'The bottom edge rests on the base and the rear edge meets the rear wall.'},
 {id:'locker-right-wall',title:'Dry-fit the cable-opening wall',offset:[90,0,0],why:'The prepared openings keep the servo and contact cables away from the door sweep.',how:'Keep the two protected cable openings visible. Slide the right wall inward while supporting it upright.',check:'Both openings remain unobstructed; the wall meets the base and rear panel.'},
 {id:'locker-frame',title:'Place the prepared front frame',offset:[0,0,90],why:'The fixed frame locates the moving door and the stationary contact.',how:'Use the already prepared rectangular frame. Slide it back to the front edges of the side walls, keeping its opening clear.',check:'The frame is square and its front face stays separate from the future overlay door.'},
 {id:'locker-top',title:'Dry-fit the cabinet top',offset:[0,90,0],why:'The top checks that the wall spacing matches the base.',how:'Lower the top onto the wall edges. In a physical build an adult should support the panels until the retaining seams are fitted.',check:'Its outer edges align with the base. This is a dry fit, not a retained or powered cabinet.'},
 ...(['left','right'] as const).flatMap(side=>{const x=side==='left'?24:-24;return[
 {id:'locker-seam-'+side+'-base',title:'Retain the '+side+' wall at the base',offset:[x,24,0] as LockerPoint,why:'A dry-fitted wall needs a retaining joint before it can be handled.',how:'Move the prepared folded strip into the inside base corner. Press its horizontal face onto the base and its vertical face onto the wall while supporting the panel.',check:'Both adhesive faces meet their panels; the fold stays inside the cabinet.'},
 ...(['rear','front'] as const).map(edge=>({id:'locker-seam-'+side+'-'+edge,title:'Retain the '+side+' '+edge+' corner',offset:[x,0,edge==='rear'?24:-24] as LockerPoint,why:'A corner fold holds two upright panels in alignment.',how:'Approach the inside corner diagonally with the prepared folded strip. Press one face to each panel without moving the frame.',check:'Both faces meet their panels; the strip does not cross the front opening or cable bores.'}))
 ];}),
 ...(['rear','front'] as const).map(edge=>({id:'locker-seam-'+edge+'-base',title:'Retain the '+edge+' panel at the base',offset:[0,24,edge==='rear'?24:-24] as LockerPoint,why:'The final base joint keeps the upright panel from lifting away.',how:'Fit the prepared folded strip into the inside corner, pressing one face onto the base and one against the upright panel.',check:'Both faces meet their panels. The top is still a removable dry-fit cover; this chapter does not model adhesive strength.'})),

] as const satisfies readonly {id:string;title:string;offset:LockerPoint;why:string;how:string;check:string}[];
export type LockerShellState={completed:number;progress:number;direction:-1|0|1};
export const lockerShellInitial=():LockerShellState=>({completed:0,progress:0,direction:0});
export function lockerShellCommand(s:LockerShellState,command:'fit'|'undo'|'cancel'):LockerShellState{
 if(command==='cancel')return{completed:s.completed+(s.direction===-1?1:0),progress:0,direction:0};
 if(s.direction!==0)return s;
 if(command==='fit')return s.completed<lockerShellSteps.length?{...s,direction:1}:s;
 return s.completed>0?{completed:s.completed-1,progress:1,direction:-1}:s;
}
export function lockerShellAdvance(s:LockerShellState,ms:number,paused=false):LockerShellState{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Assembly frames must be 0–100 ms');
 if(paused||s.direction===0)return s;
 const raw=s.progress+s.direction*ms/1400,progress=raw>1-1e-10?1:raw<1e-10?0:raw;
 if(progress===1&&s.direction===1)return{completed:s.completed+1,progress:0,direction:0};
 if(progress===0&&s.direction===-1)return{completed:s.completed,progress:0,direction:0};
 return{...s,progress};
}
export function lockerShellPart(s:LockerShellState,index:number){
 if(!Number.isInteger(index)||index<0||index>=lockerShellSteps.length)throw new RangeError('Unknown shell panel');
 const fitted=index<s.completed,active=index===s.completed&&s.direction!==0,p=fitted?1:active?s.progress:0,e=p*p*(3-2*p);
 return{visible:fitted||active,offset:lockerShellSteps[index].offset.map(v=>e===1?0:v*(1-e)) as [number,number,number]};
}
