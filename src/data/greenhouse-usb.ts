import {greenhouseRoundedPath} from './greenhouse-plumbing';
import uno from './uno-r3-board-layout.json';
import {greenhouseBench as bench} from './greenhouse-bench-layout';
import type {GreenhousePoint as P} from './greenhouse-plumbing';
const socket=uno.elements.find(e=>e.name==='X2')!;
/** Same millimetre coordinates as the detailed Uno R3 USB-B receptacle. */
export const greenhouseUsbUnoFace:P=[bench.uno[0]+Number(socket.x)-34.29-8,bench.uno[1]+6.3,bench.uno[2]+26.67-Number(socket.y)];
export const greenhouseUsbHostFace:P=[-325,21,-110];
export const greenhouseUsbCableLength=210;
export const greenhouseUsbCurve=(points:readonly P[])=>greenhouseRoundedPath(points,6);
export function greenhouseUsbEndpoints(withdrawal:number,hostWithdrawal=0){
 if(![withdrawal,hostWithdrawal].every(n=>Number.isFinite(n)&&n>=0&&n<=12))throw new RangeError('USB withdrawal must be 0–12 mm.');
 const liftFraction=Math.max(0,Math.min(1,(hostWithdrawal-6)/6)),lift=20*liftFraction*liftFraction*(3-2*liftFraction);
 const uno:P=[greenhouseUsbUnoFace[0]-withdrawal,greenhouseUsbUnoFace[1],greenhouseUsbUnoFace[2]],host:P=[greenhouseUsbHostFace[0]+hostWithdrawal,greenhouseUsbHostFace[1]+lift,greenhouseUsbHostFace[2]+lift];
 return {uno,host};
}
export function greenhouseUsbPose(withdrawal:number,hostWithdrawal=0){
 const {uno,host}=greenhouseUsbEndpoints(withdrawal,hostWithdrawal);
 const path=(height:number):readonly P[]=>[[uno[0]-24,uno[1],uno[2]],[uno[0]-36,uno[1],uno[2]],[uno[0]-42,34,-135],[-295,height,-135],[-295,height,-70],[-285,height-8,-70],[-285,35,-80],[host[0]+36,host[1],host[2]],[host[0]+24,host[1],host[2]]];
 const length=(height:number)=>greenhouseUsbCurve(path(height)).getLength();
 let lo=35,hi=150;if(length(lo)>greenhouseUsbCableLength||length(hi)<greenhouseUsbCableLength)throw new RangeError('USB service loop cannot retain its cut length');
 for(let i=0;i<35;i++){const mid=(lo+hi)/2;if(length(mid)<greenhouseUsbCableLength)lo=mid;else hi=mid;}
 return{uno,host,points:path((lo+hi)/2)};
}
export const greenhouseUsbParts=[
 ['greenhouse-host-platform','Computer worktop extension','Supports the computer beside the model without covering the keyboard.','The worktop meets the main base at its left edge. It has no electrical connection.'],
 ['greenhouse-host-body','Workshop computer chassis','An authored laptop represents the host used to upload the Arduino sketch and inspect serial readings.','The open Type-A port supplies USB power and data. This browser model does not connect to real hardware.'],
 ['greenhouse-host-input','Keyboard and touchpad','Represent the computer controls used to edit the program and open Serial Monitor.','Download the actual Arduino C++ sketch from the program section; the frontend does not pretend to upload it to a real Uno.'],
 ['greenhouse-host-display','Greenhouse program and serial display','Shows the model host connection and the sketch’s original serial text.','Use 115200 baud on real hardware. The rows are simulated greenhouse serial readings, not a live hardware measurement.'],
 ['greenhouse-host-port','Open USB Type-A host port','A hollow shield and supported contact tongue receive the host-side plug.','Normally the Type-A end stays seated. With USB disconnected, the inspection control withdraws the host plug clear of the port, then lifts and carries it forward for viewing, clear of the opposite plug. Reseating lowers it before final insertion; power stays off.'],
 ['greenhouse-usb-cable','USB power and data cable','A continuous insulated cable joins the two supported plugs.','Carries power, return and serial data through the Uno USB bridge. It stays separate from the analog sensor, MOSFET command and independent pump/fan load-power circuits.'],
 ['greenhouse-usb-b-shield','USB-B plug metal shield','A hollow shell with bevelled upper corners fits the actual authored Uno socket.','Its tip enters the socket; its grip stays outside. These authored contact shapes are not a USB pinout reference.'],
 ['greenhouse-usb-b-grip','USB-B grip and strain relief','Supports the cable where it leaves the Uno-side plug.','Disconnect by the housing along the socket axis. The open pose withdraws the plug by 12 mm.'],
 ['greenhouse-usb-b-contacts','USB-B contact insert','Insulation supports the four mating metal fingers inside the plug shield.','Transfers power and data to the Uno receptacle. Keep all contacts disconnected while assembling the circuit.'],
 ['greenhouse-usb-a-shield','USB-A plug metal shield','An open rectangular shell mates with the computer’s actual open port.','The shell enters the port while the larger grip remains outside.'],
 ['greenhouse-usb-a-grip','USB-A grip and strain relief','Transfers handling force to the insulated cable jacket.','The host-side grip stays outside its port and joins the continuous cable.'],
 ['greenhouse-usb-a-contacts','USB-A contact insert','Four metal fingers sit on a supported insulating insert.','Mates with the host tongue. This represents a data cable, rather than a power-only cable.'],
] as const;

export type GreenhouseUsbMotion={unoWithdrawal:number;hostWithdrawal:number};
/** Authored 24 mm/s connector animation; this is not a measured insertion speed. */
export function greenhouseUsbAdvance(pose:GreenhouseUsbMotion,elapsedMs:number,unoTarget:number,hostTarget:number):GreenhouseUsbMotion{
 greenhouseUsbPose(pose.unoWithdrawal,pose.hostWithdrawal);greenhouseUsbPose(unoTarget,hostTarget);
 if(!Number.isFinite(elapsedMs)||elapsedMs<0)throw new RangeError('USB elapsed time must be finite and nonnegative.');
 const step=elapsedMs*.024,move=(value:number,target:number)=>Math.abs(target-value)<=step+1e-10?target:Math.round((value+Math.sign(target-value)*step)*1e10)/1e10;
 return {unoWithdrawal:move(pose.unoWithdrawal,unoTarget),hostWithdrawal:move(pose.hostWithdrawal,hostTarget)};
}
export function greenhouseUsbMated(requested:boolean,pose:GreenhouseUsbMotion){return requested&&pose.unoWithdrawal===0&&pose.hostWithdrawal===0;}
