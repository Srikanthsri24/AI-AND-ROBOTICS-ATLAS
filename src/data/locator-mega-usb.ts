/** PN61729 package reference. Envelope/island dimensions follow the retained FCI
 * drawing61729 RevT; mating fingers and male plug are authored teaching shapes.
 * Primary current drawing: https://cdn.amphenol-cs.com/media/wysiwyg/files/drawing/61729.pdf
 * Inspected manufacturer-authored RevT mirror is recorded in GPS/GSM QA. */
import{Shape,Path}from'three';import{locatorMegaAt,locatorMegaAngle,locatorMegaLayout,type LocatorPoint as P}from'./locator-mega-board';
export const locatorMegaUsb={bodyWidth:12.2,bodyHeight:10.3,bodyLength:16,openingWidth:8.45,openingHeight:7.78,islandWidth:5.6,islandHeight:3.18,centre:6.49,front:10.4,back:-5.6};
const source=locatorMegaLayout.elements.find(e=>e.name==='X2')!,base=locatorMegaAt(+source.x,+source.y),angle=locatorMegaAngle(source.rot);
export function locatorMegaUsbPoint(p:P):P{return[base[0]+p[0]*Math.cos(angle)+p[2]*Math.sin(angle),p[1],base[2]-p[0]*Math.sin(angle)+p[2]*Math.cos(angle)];}
export const locatorMegaUsbFace=locatorMegaUsbPoint([0,locatorMegaUsb.centre,locatorMegaUsb.front]);
export function locatorBProfile(width:number,height:number,chamfer=0,offsetY=0){const s=new Shape(),p=[[-width/2,-height/2],[width/2,-height/2],[width/2,height/2-chamfer],[width/2-chamfer,height/2],[-width/2+chamfer,height/2],[-width/2,height/2-chamfer]];p.forEach(([x,y],i)=>i?s.lineTo(x,y+offsetY):s.moveTo(x,y+offsetY));s.closePath();return s;}
export function locatorProfileHole(s:Shape,width:number,height:number,chamfer=0,offsetY=0){const h=new Path(),p=[[-width/2,-height/2],[-width/2,height/2-chamfer],[-width/2+chamfer,height/2],[width/2-chamfer,height/2],[width/2,height/2-chamfer],[width/2,-height/2]];p.forEach(([x,y],i)=>i?h.lineTo(x,y+offsetY):h.moveTo(x,y+offsetY));h.closePath();s.holes.push(h);return s;}
export const locatorUsbContactRows=[-1.72,1.72]as const;
