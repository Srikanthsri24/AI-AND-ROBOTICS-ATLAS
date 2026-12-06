import {Curve,CurvePath,LineCurve3,Vector3} from 'three';
import {bluetoothHeaderPoint} from './bluetooth-board-geometry';
import {carMiniHole} from './bluetooth-mini-breadboard';
import {raArmUnoSocket,raArmPcaLogic} from './rover-arm-electronics';
export type BleArmPoint=[number,number,number];
export const bleArmRadioAt=[-185,3,0] as const,bleArmTieAt=[-185,0,45] as const;
export type BleArmTerminal={label:string;at:BleArmPoint;kind:'male'|'female';pinWidth:number};
const uno=(name:string):BleArmTerminal=>({label:'Uno '+name,at:raArmUnoSocket(name),kind:'male',pinWidth:.64});
const pca=(name:string,index:number):BleArmTerminal=>({label:'PCA9685 '+name,at:raArmPcaLogic(index),kind:'female',pinWidth:.64});
const radio=(name:string):BleArmTerminal=>({label:'Bluefruit '+name,at:bluetoothHeaderPoint('bluefruit',name).map((v,i)=>v/.03+bleArmRadioAt[i]) as BleArmPoint,kind:'female',pinWidth:.014/.03});
export const bleArmTiePoint=(positive:boolean,row:number)=>carMiniHole(positive?0:16,positive?-1:1,row).map((v,i)=>v*50+bleArmTieAt[i]) as BleArmPoint;
const tie=(positive:boolean,row:number):BleArmTerminal=>({label:(positive?'5 V':'GND')+' tie · hole '+(row+1),at:bleArmTiePoint(positive,row),kind:'male',pinWidth:.64});
export const bleArmLogicWires=[
 {id:'five-feed',label:'Uno 5 V → logic tie',colour:'#c76066',why:'Feeds the isolated five-hole logic supply strip. It powers the radio and PWM controller logic; it never carries servo motor current.',ends:[uno('5V'),tie(true,0)]},
 {id:'ground-feed',label:'Uno GND → logic return tie',colour:'#536074',why:'Gives the radio and I²C logic a shared Uno reference. Only this five-hole strip is connected; it is not a full-length breadboard rail.',ends:[uno('GND-P1'),tie(false,0)]},
 {id:'pca-vcc',label:'Logic tie → PCA VCC',colour:'#c27a69',why:'Powers the PCA9685 logic through VCC. This is separate from its V+ actuator row and the independent servo supply.',ends:[tie(true,1),pca('VCC',3)]},
 {id:'pca-ground',label:'Return tie → PCA GND',colour:'#667684',why:'Provides the reference for the Uno-to-PCA I²C control path. Connect it with both supplies off.',ends:[tie(false,1),pca('GND',5)]},
 {id:'radio-vin',label:'Logic tie → Bluefruit VIN',colour:'#c86f70',why:'Supplies the radio’s onboard regulator from the USB logic domain. Do not connect the separate servo positive supply here.',ends:[tie(true,2),radio('VIN')]},
 {id:'radio-ground',label:'Return tie → Bluefruit GND',colour:'#596477',why:'Completes the radio logic supply and the UART reference shared with Uno D2.',ends:[tie(false,2),radio('GND')]},
 {id:'radio-cts',label:'Return tie → Bluefruit CTS',colour:'#a188bd',why:'CTS is active low. Grounding this input permits the radio to transmit its pending UART bytes at TXO. A BLE connection alone does not deliver H to the Uno.',ends:[tie(false,3),radio('CTS')]},
 {id:'radio-txo',label:'Bluefruit TXO → Uno D2',colour:'#c9a566',why:'Carries phone bytes to SoftwareSerial RX at 9600 baud. Uno D3 and Bluefruit RXI remain unused. An open TXO lead loses transmitted bytes rather than replaying them when fitted later.',ends:[radio('TXO'),uno('D2')]},
 {id:'sda',label:'Uno A4 → PCA SDA',colour:'#6997be',why:'Carries I²C channel settings to address 0x40. Missing data or clock at boot prevents the actual sketch from initializing the driver.',ends:[uno('A4'),pca('SDA',2)]},
 {id:'scl',label:'Uno A5 → PCA SCL',colour:'#78a58b',why:'Clocks the I²C transactions. The sketch initializes its driver during setup, so a failed boot needs a USB restart after restoring the connections.',ends:[uno('A5'),pca('SCL',1)]},
] satisfies {id:string;label:string;colour:string;why:string;ends:[BleArmTerminal,BleArmTerminal]}[];
export type BleArmLogicFit=Record<string,[number,number]>;
export const bleArmLogicFitInitial=():BleArmLogicFit=>Object.fromEntries(bleArmLogicWires.map(w=>[w.id,[0,0]]));
export function bleArmLogicConnected(fit:BleArmLogicFit,id:string){const ends=fit[id];if(!ends)throw new RangeError('Unknown logic lead');return ends.every(v=>v===0);}
export function bleArmLogicFitEnd(fit:BleArmLogicFit,id:string,end:0|1,withdrawal:number,powered=false):BleArmLogicFit{
 if(powered)throw new Error('Switch USB logic and servo output off before fitting a wire');
 if(!fit[id]||!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12||(end!==0&&end!==1))throw new RangeError('Use a known wire end and 0–12 mm seating travel');
 const pair=[...fit[id]] as [number,number];pair[end]=withdrawal;return{...fit,[id]:pair};
}
export function bleArmTerminalPose(t:BleArmTerminal,withdrawal:number){const at=t.at.map((v,i)=>v+(i===1?withdrawal:0)) as BleArmPoint;return{at,base:[at[0],at[1]+(t.kind==='male'?.3:-2.6),at[2]] as BleArmPoint,exit:[at[0],at[1]+(t.kind==='male'?9.3:8.9),at[2]] as BleArmPoint};}
/** Smooth lateral arch with exact vertical end tangents. The fixed lead-in
 * columns clear neighboring housings throughout independent end fitting. */
class Arch extends Curve<Vector3>{
 points:Vector3[];
 constructor(a:Vector3,b:Vector3,height:number,side:number){super();this.arcLengthDivisions=512;const normal=new Vector3(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(side);this.points=[a,a.clone().add(new Vector3(0,height*.55,0)),a.clone().lerp(b,.3).add(normal).add(new Vector3(0,height,0)),a.clone().lerp(b,.7).add(normal).add(new Vector3(0,height,0)),b.clone().add(new Vector3(0,height*.55,0)),b];}
 getPoint(t:number,target=new Vector3()){target.set(0,0,0);const u=1-t,weights=[u**5,5*u**4*t,10*u**3*t*t,10*u*u*t**3,5*u*t**4,t**5];this.points.forEach((p,i)=>target.addScaledVector(p,weights[i]));return target;}
}
export type BleArmLogicProfile={level:number;height:number;side:number};
export const bleArmLogicProfiles:BleArmLogicProfile[]=[{"level":48,"height":30,"side":50},{"level":42,"height":32.5,"side":-50},{"level":42,"height":35,"side":-20},{"level":50.4,"height":37.5,"side":-15},{"level":88,"height":40,"side":-50},{"level":72,"height":42.5,"side":-35},{"level":58.8,"height":45,"side":18},{"level":56,"height":47.5,"side":-20},{"level":64.4,"height":50,"side":20},{"level":67.2,"height":52.5,"side":-21}];
function path(index:number,fit:readonly number[],height:number,profile:BleArmLogicProfile){const w=bleArmLogicWires[index],a=new Vector3(...bleArmTerminalPose(w.ends[0],fit[0]).exit),b=new Vector3(...bleArmTerminalPose(w.ends[1],fit[1]).exit),level=profile.level,first=new Vector3(a.x,level,a.z),last=new Vector3(b.x,level,b.z),curve=new CurvePath<Vector3>();curve.add(new LineCurve3(a,first));curve.add(new Arch(first,last,height,profile.side));curve.add(new LineCurve3(last,b));return curve;}
export const bleArmLogicLengths=bleArmLogicWires.map((_,i)=>path(i,[0,0],bleArmLogicProfiles[i].height,bleArmLogicProfiles[i]).getLength());
/** Authored cut-and-crimp service lengths, not a vendor jumper specification. */
export function bleArmLogicCurveForProfile(index:number,fit:readonly number[],profile:BleArmLogicProfile){
 if(!bleArmLogicWires[index]||fit.length!==2||fit.some(v=>!Number.isFinite(v)||v<0||v>12))throw new RangeError('Invalid logic wire pose');
 const length=path(index,[0,0],profile.height,profile).getLength();
 if(fit.every(v=>v===0))return path(index,fit,profile.height,profile);
 let low=.1,high=250;for(let n=0;n<24;n++){const mid=(low+high)/2;if(path(index,fit,mid,profile).getLength()<length)low=mid;else high=mid;}return path(index,fit,(low+high)/2,profile);
}
export function bleArmLogicCurve(index:number,fit:readonly number[]){return bleArmLogicCurveForProfile(index,fit,bleArmLogicProfiles[index]);}
export const bleArmLogicParts=bleArmLogicWires.flatMap(w=>[
 {id:`ble-arm-wire-${w.id}`,label:w.label+' · jacket',description:w.why+' The prepared wire keeps its centreline length while either connector moves.'},
 ...w.ends.map((end,i)=>({id:`ble-arm-wire-${w.id}-end-${i}`,label:end.label+' · '+(end.kind==='male'?'male pin':'spring socket'),description:w.why+' This '+(end.kind==='male'?'bare pin seats in the actual board socket.':'open socket seats over the actual header pin. Its two spring leaves engage the pin.')+' The other end stays in place during fitting.'})),
]);
