export type GreenhouseWall='back'|'left'|'right';
type Point=[number,number,number];
/** Authored clip-on kit hardware, in millimetres. The 9.5 mm channel spans
 * one 8 mm frame member plus a 1.5 mm clear wall. Back retainers use separate
 * heights so their jaws do not cross the perpendicular side-wall retainers. */
export const greenhouseWallClip={insideWidth:9.5,wall:.8,height:6,length:12,withdrawal:32} as const;
export const greenhouseWallRetainers=[
 ...(['left','right'] as const).flatMap(wall=>[-84,124].flatMap((z,end)=>[40,220].map((y,level)=>({id:`greenhouse-${wall}-wall-clip-${end*2+level}`,wall,position:[wall==='left'?23.25:226.75,y,z] as Point,rotationY:end?Math.PI:0,label:`${wall==='left'?'Left':'Right'} wall retainer · ${end?'front':'rear'} ${level?'upper':'lower'}`})))),
 ...[26,224].flatMap((x,end)=>[70,200].map((y,level)=>({id:`greenhouse-back-wall-clip-${end*2+level}`,wall:'back' as const,position:[x,y,-86.75] as Point,rotationY:end?-Math.PI/2:Math.PI/2,label:`Back wall retainer · ${end?'right':'left'} ${level?'upper':'lower'}`}))),
] as const;
export function greenhouseWallRetainerPose(id:string,fit:number){
 const part=greenhouseWallRetainers.find(p=>p.id===id);if(!part||!Number.isFinite(fit)||fit<0||fit>1)throw new RangeError('Invalid wall retainer fit');
 const d=-greenhouseWallClip.withdrawal*(1-fit)*(1-fit)*(1+2*fit);
 return{position:[part.position[0]+Math.sin(part.rotationY)*d,part.position[1],part.position[2]+Math.cos(part.rotationY)*d] as Point,rotationY:part.rotationY};
}
export const greenhouseWallRetainerParts=greenhouseWallRetainers.map(p=>({id:p.id,label:p.label,description:'The open channel wraps the 8 mm frame member and the 1.5 mm clear wall together. Its two jaws hold the panel against the frame without covering the ventilation or cable entries. The matching panel-edge notches clear perpendicular clips at the corners. Fit the back-wall retainers before the side walls so their inner jaws can pass the corner.'}));
