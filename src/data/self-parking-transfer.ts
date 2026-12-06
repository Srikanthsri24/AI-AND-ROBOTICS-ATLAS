import {CatmullRomCurve3,Vector3} from 'three';
import {parkingUsbPorts,parkingUsbPreparedLength} from './self-parking-usb';
export type ParkingTransfer={step:number;progress:number;running:boolean;paused:boolean;loaded:boolean};
export const parkingTransferSteps=[
 {title:'Unplug the bank end',why:'Hold the USB-A housing and pull straight out. The bank must be disconnected before a computer is connected.',action:'Unplug USB-A',from:0,to:1,seconds:1.2,part:'parking-usb-a'},
 {title:'Clear the jumper leads',why:'Move the free housing sideways, then forward through the low clear space beside the driver. Clear the board and fixture screw before lifting past the jumper arches.',action:'Clear the jumper leads',from:1,to:2,seconds:1.5,part:'parking-usb-a'},
 {title:'Lift the free plug',why:'Lift the housing above the boards from this clear position. The USB-B end stays seated on the Uno; do not pull the wire or strain relief.',action:'Lift the plug',from:2,to:3,seconds:1.5,part:'parking-usb-a'},
 {title:'Move to the computer',why:'Carry the free USB-A plug across the clear space above the kit and turn its metal shell toward the computer socket.',action:'Move to computer',from:3,to:4,seconds:2,part:'parking-usb-a'},
 {title:'Connect computer USB',why:'Align the flat shell with the computer socket, then push straight in. The AA motor switch remains off.',action:'Connect USB-A',from:4,to:5,seconds:1.2,part:'parking-computer-port'},
 {title:'Transfer the reviewed sketch',why:'The highlighted route is computer → USB data pair → USB serial interface → Uno. This rehearses a virtual load; physical hardware still requires Arduino IDE.',action:'Transfer virtual sketch',from:5,to:5,seconds:2.5,part:'parking-uno-bridge'},
 {title:'Disconnect the computer',why:'The virtual transfer is complete. Unplug the computer before reconnecting the bank. Never join the two USB sources.',action:'Unplug computer',from:5,to:4,seconds:1.2,part:'parking-usb-a'},
 {title:'Return above the kit',why:'Carry the housing back above the clear space beside the driver. The Uno end remains seated and the AA source stays off.',action:'Return to bank',from:4,to:3,seconds:2,part:'parking-usb-a'},
 {title:'Lower through the clear space',why:'Lower the plug beside the driver, keeping the free loop away from the jumper leads. Do not lower it straight through the harness.',action:'Lower the plug',from:3,to:2,seconds:1.5,part:'parking-usb-a'},
 {title:'Align with the bank',why:'Move the housing back towards the bank, then sideways into its original alignment. The jacket stays below the jumper arches.',action:'Align with bank',from:2,to:1,seconds:1.5,part:'parking-usb-a'},
 {title:'Reconnect bank USB',why:'Push the USB-A shell fully into the bank. The computer is disconnected; the kit can now use its original logic supply for sensor checks.',action:'Reconnect bank',from:1,to:0,seconds:1.2,part:'usb-bank'},
] as const;
export const parkingTransferUploadStep=5;
export const parkingTransferComputerPort:[number,number,number]=[130,110,-90];
export function parkingTransferInitial():ParkingTransfer{return{step:0,progress:0,running:false,paused:false,loaded:false};}
export function parkingTransferStart(s:ParkingTransfer):ParkingTransfer{if(s.running||s.progress!==0||s.step<0||s.step>=parkingTransferSteps.length||(s.step>parkingTransferUploadStep&&!s.loaded))throw Error('Finish the current USB action first');return{...s,running:true,paused:false};}
export function parkingTransferAdvance(s:ParkingTransfer,seconds:number):ParkingTransfer{if(!Number.isFinite(seconds)||seconds<0||seconds>.1)throw Error('Invalid animation interval');if(!s.running||s.paused)return s;const progress=Math.min(1,s.progress+seconds/parkingTransferSteps[s.step].seconds);return{...s,progress,running:progress<1,loaded:s.loaded||(s.step===parkingTransferUploadStep&&progress===1)};}
export function parkingTransferNext(s:ParkingTransfer):ParkingTransfer{if(s.running||s.progress!==1||s.step>=parkingTransferSteps.length-1)throw Error('Finish this USB action first');return{...s,step:s.step+1,progress:0,paused:false};}
export function parkingTransferDone(s:ParkingTransfer){return s.step===parkingTransferSteps.length-1&&s.progress===1&&!s.running&&s.loaded;}
const poses=[{at:new Vector3(...parkingUsbPorts.a),yaw:0},{at:new Vector3(...parkingUsbPorts.a).add(new Vector3(0,0,-6)),yaw:0},{at:new Vector3(64,48.5,-15),yaw:0},{at:new Vector3(64,115,-15),yaw:0},{at:new Vector3(124,110,-90),yaw:Math.PI/2},{at:new Vector3(...parkingTransferComputerPort),yaw:Math.PI/2}];
export function parkingTransferPose(s:ParkingTransfer){const step=parkingTransferSteps[s.step];if(!step||s.progress<0||s.progress>1)throw Error('Invalid transfer pose');const t=s.progress*s.progress*(3-2*s.progress),a=poses[step.from],b=poses[step.to],at=a.at.clone().lerp(b.at,t);if((step.from===1&&step.to===2)||(step.from===2&&step.to===1)){const u=step.from===1?s.progress:1-s.progress,ease=(n:number)=>{const k=Math.max(0,Math.min(1,n));return k*k*(3-2*k);};at.copy(poses[1].at);at.x+=(poses[2].at.x-poses[1].at.x)*ease(u*2);at.z+=(poses[2].at.z-poses[1].at.z)*ease(u*2-1);}return{at,yaw:a.yaw+(b.yaw-a.yaw)*t,computer:step.from===5&&step.to===5||s.step===4&&s.progress===1||s.step===6&&s.progress===0,bank:s.step===0&&s.progress===0||s.step===parkingTransferSteps.length-1&&s.progress===1};}
const a=parkingUsbPorts.a,b=parkingUsbPorts.b;
const base=[new Vector3(a[0],a[1],a[2]-17.5),new Vector3(a[0],a[1],a[2]-21),new Vector3(62,57,-5),new Vector3(68,65,-45),new Vector3(60,70,-85),new Vector3(17,70,-108),new Vector3(-30,67,-108),new Vector3(-30,61,-118),new Vector3(b[0],b[1],b[2]-20.5),new Vector3(b[0],b[1],b[2]-17)];
/** Authored whole-cable handoff. One source end moves; the board end is fixed.
 * A scalar free-loop bow retains the prepared centreline length. This is a
 * visual deformation envelope, not a cable-material or minimum-bend guarantee. */
export function parkingTransferCurve(s:ParkingTransfer){const pose=parkingTransferPose(s),axis=new Vector3(Math.sin(pose.yaw),0,Math.cos(pose.yaw)),exit=pose.at.clone().addScaledVector(axis,-17.5),end=base[9],lift=Math.max(0,Math.min(1,(pose.at.y-a[1])/(115-a[1]))),m=base.map(p=>p.clone());const clear=Math.max(0,Math.min(1,(pose.at.x-a[0])/22.5));m[2].x+=10*clear;m[2].z-=14*clear;m[0]=exit;m[1]=exit.clone().addScaledVector(axis,-3.5);
 for(let i=2;i<8;i++){const t=(i-1)/7,target=exit.clone().lerp(end,t);target.y+=45*Math.sin(Math.PI*t);m[i].lerp(target,lift);}
 const curve=new CatmullRomCurve3(m,false,'centripetal');curve.arcLengthDivisions=1024;const initial=m.map(p=>p.y),error=(bow:number)=>{for(let i=3;i<7;i++)m[i].y=initial[i]+bow*Math.sin(Math.PI*(i-2)/5);curve.updateArcLengths();return curve.getLength()-parkingUsbPreparedLength;};
 const zero=error(0);if(Math.abs(zero)<1e-7)return curve;
 let best:{lo:number;hi:number;dist:number}|null=null,lo=-100,fl=error(lo);for(let hi=-98;hi<=180;hi+=2){const fh=error(hi);if(fl*fh<=0){const dist=Math.min(Math.abs(lo),Math.abs(hi));if(!best||dist<best.dist)best={lo,hi,dist};}lo=hi;fl=fh;}
 if(!best)throw Error('Cable handoff exceeds its prepared length');lo=best.lo;let hi=best.hi;fl=error(lo);for(let n=0;n<32;n++){const mid=(lo+hi)/2,f=error(mid);if(fl*f<=0)hi=mid;else{lo=mid;fl=f;}}error((lo+hi)/2);return curve;
}
