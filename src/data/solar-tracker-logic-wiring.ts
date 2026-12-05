import {Vector3,CubicBezierCurve3} from 'three';
import {trackerUnoSocket} from './solar-tracker-uno';
import {trackerDividerOrigin,trackerDividerChannels,trackerDividerHole,trackerDividerRail,type TrackerDividerPose} from './solar-tracker-divider';
import {trackerTetherCircuit,type TrackerTetherMotions} from './solar-tracker-tether';
export type TrackerLogicMotion={uno:number;board:number};
export const trackerLogicWires=[
 ...trackerDividerChannels.map(c=>({key:c.key,socket:c.pin,hole:c.adcHole,railSlot:-1,length:200,color:c.color})),
 {key:'5V',socket:'5V',hole:'E1',railSlot:-1,length:200,color:'#d2635b'},
 {key:'GND',socket:'GND-P1',hole:'return rail',railSlot:24,length:150,color:'#374151'},
];
export type TrackerLogicKey=typeof trackerLogicWires[number]['key'];
export function trackerLogicPorts(key:string,m:TrackerLogicMotion){const wire=trackerLogicWires.find(w=>w.key===key);if(!wire||[m.uno,m.board].some(v=>!Number.isFinite(v)||v<0||v>6))throw new RangeError('Unknown controller wire or insertion pose');const u=trackerUnoSocket(wire.socket),b=wire.railSlot<0?trackerDividerHole(wire.hole):trackerDividerRail(wire.railSlot);return{wire,uno:new Vector3(u[0],u[1]+5+m.uno,u[2]),board:new Vector3(b[0]+trackerDividerOrigin[0],15+m.board,b[2]+trackerDividerOrigin[2])};}
/** A prepared flexible arch; fixed insulated length, not a gravity or friction simulation. */
export function trackerLogicCurve(key:string,m:TrackerLogicMotion={uno:0,board:0}){const p=trackerLogicPorts(key,m);if(p.uno.distanceTo(p.board)>p.wire.length)throw new RangeError('Controller lead is too short');const make=(height:number)=>{const c=new CubicBezierCurve3(p.uno,p.uno.clone().add(new Vector3(0,height,0)),p.board.clone().add(new Vector3(0,height,0)),p.board);c.arcLengthDivisions=512;return c;};let low=0,high=200;for(let i=0;i<28;i++){const mid=(low+high)/2;if(make(mid).getLength()<p.wire.length)low=mid;else high=mid;}return make((low+high)/2);}
export function trackerLogicContact(m:TrackerLogicMotion){return m.uno<1.7-1e-9&&m.board<2.5-1e-9;}
export function trackerLogicCircuit(motions:Record<string,TrackerLogicMotion>,tether:TrackerTetherMotions,divider:TrackerDividerPose,usbPowered:boolean){const head=trackerTetherCircuit(tether,divider),links=Object.fromEntries(trackerLogicWires.map(w=>{const m=motions[w.key];trackerLogicPorts(w.key,m);return[w.key,trackerLogicContact(m)];}));return{links,sensorSupply:usbPowered&&links['5V'],groundReference:links.GND,channels:head.channels.map(c=>({key:c.key,readyForSample:usbPowered&&links['5V']&&links.GND&&links[c.key]&&c.readyForPower})),servoPositiveConnected:false as const};}
