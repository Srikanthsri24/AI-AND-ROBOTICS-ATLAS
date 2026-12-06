import {Curve,CurvePath,LineCurve3,Vector3} from 'three';
import {raArmUsbUnoFace,raArmUsbHostFace,raArmUsbParts,raArmUsbConnected} from './rover-arm-usb';
export type BleArmUsbFit=readonly [number,number];
export const bleArmUsbTravel=12;
export function bleArmUsbFitEnd(fit:BleArmUsbFit,end:0|1,withdrawal:number,powered=false):BleArmUsbFit{
 if(powered)throw new Error('Switch the USB host and servo source off before handling the USB plugs');
 raArmUsbConnected(false,...fit);
 if((end!==0&&end!==1)||!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>bleArmUsbTravel)throw new RangeError('Use a USB end and 0–12 mm seating travel');
 const next:[number,number]=[...fit];next[end]=withdrawal;return next;
}
export function bleArmUsbPose(fit:BleArmUsbFit){
 raArmUsbConnected(false,...fit);
 const uno=new Vector3(...raArmUsbUnoFace).add(new Vector3(-fit[0],0,0)),host=new Vector3(...raArmUsbHostFace).add(new Vector3(fit[1],0,0));
 return{uno,host,start:uno.clone().add(new Vector3(-24,0,0)),end:host.clone().add(new Vector3(24,0,0))};
}
/** Authored external service loop. End tangents stay on the real socket axes;
 * fixed X/Z controls keep the jacket outside the arm's insulating fixture. */
export class BleArmUsbArch extends Curve<Vector3>{
 points:Vector3[];
 constructor(height:number){super();this.arcLengthDivisions=1024;this.points=[new Vector3(-260,9.3,78.57),new Vector3(-280,9.3,78.57),new Vector3(-310,height,0),new Vector3(-130,height,-90),new Vector3(-145,6,-165),new Vector3(-165,6,-165)];}
 getPoint(t:number,target=new Vector3()){const u=1-t,w=[u**5,5*u**4*t,10*u**3*t*t,10*u*u*t**3,5*u*t**4,t**5];target.set(0,0,0);this.points.forEach((p,i)=>target.addScaledVector(p,w[i]));return target;}
}
function path(fit:BleArmUsbFit,height:number){const p=bleArmUsbPose(fit),arch=new BleArmUsbArch(height),c=new CurvePath<Vector3>();c.add(new LineCurve3(p.start,arch.points[0]));c.add(arch);c.add(new LineCurve3(arch.points[5],p.end));return c;}
export const bleArmUsbLength=path([0,0],60).getLength();
/** Prepared teaching cable length, not a claim about a particular vendor lead. */
export function bleArmUsbCurve(fit:BleArmUsbFit){
 bleArmUsbPose(fit);if(fit[0]===0&&fit[1]===0)return path(fit,60);
 let low=60,high=300;for(let n=0;n<28;n++){const mid=(low+high)/2;if(path(fit,mid).getLength()<bleArmUsbLength)low=mid;else high=mid;}return path(fit,(low+high)/2);
}
export const bleArmUsbParts=raArmUsbParts.map(([id,label,description,connection])=>({id,label,description:id==='ra-arm-computer-input'?'The host edits and uploads bluetooth_robotic_arm.ino using Arduino C++. This static frontend does not compile or upload to real hardware.':id==='ra-arm-usb-cable'?'The prepared 3 mm USB cable joins the actual Type-A and Type-B grips. Its external service loop preserves its centreline length as either plug moves. USB carries logic power and serial data, not the servo motor current.':description+' '+connection}));
