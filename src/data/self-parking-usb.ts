import {CatmullRomCurve3,Vector3} from 'three';
import {carUsbCable} from './bluetooth-car-usb';
import type {CarPoint} from './bluetooth-car-layout';

// Same real socket datums as the detailed kit, expressed in parking millimetres.
const mm=(p:CarPoint):CarPoint=>[p[0]*50,p[1]*50-7,p[2]*50];
export const parkingUsbPorts={a:mm(carUsbCable.bank),b:mm(carUsbCable.uno)};
export type ParkingUsbPose={a:number;b:number};
export const parkingUsbSeated:ParkingUsbPose={a:0,b:0};
export const parkingUsbRadius=1.25;
export function parkingUsbAt(end:'a'|'b',withdrawal=0):CarPoint{
  if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>15)throw new RangeError('USB withdrawal must be between 0 and 15 mm');
  const p=parkingUsbPorts[end];return[p[0],p[1],p[2]-withdrawal];
}
export function parkingUsbCurve(pose:ParkingUsbPose=parkingUsbSeated){
  const a=parkingUsbAt('a',pose.a),b=parkingUsbAt('b',pose.b);
  const points:CarPoint[]=[
    [a[0],a[1],a[2]-17.5],[a[0],a[1],a[2]-21],
    [62,57,-5],[68,65,-45],[60,70,-85],[17,70,-108],
    [-30,67,-108],[-30,61,-118],
    [b[0],b[1],b[2]-20.5],[b[0],b[1],b[2]-17],
  ];
  const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,'centripetal');
  curve.arcLengthDivisions=1024;return curve;
}
export const parkingUsbParts=[
  {id:'parking-usb',label:'USB power and upload cable',why:'This shielded USB-A to USB-B cable carries regulated 5 V and its return from the power bank to the Uno. The Uno then supplies the three sensors and driver logic through the distribution board. The separate AA pack supplies the motors. For programming, unplug the A end from the bank and connect it to a computer; never connect two USB sources at once.'},
  {id:'parking-usb-a',label:'USB-A plug · power bank',why:'The flat USB-A plug seats in the power-bank socket. Its four contacts carry 5 V, two data lines and ground. The bank provides power only; it does not upload the sketch. During upload move this end to a computer and keep the AA motor switch off.'},
  {id:'parking-usb-b',label:'USB-B plug · Uno',why:'The square USB-B plug seats in the Uno socket. Power reaches the board through its USB input; data reaches the separate USB serial interface during computer upload. Hold the moulded housing when unplugging, and keep the strain relief clear of the front sonar fixture.'},
];
