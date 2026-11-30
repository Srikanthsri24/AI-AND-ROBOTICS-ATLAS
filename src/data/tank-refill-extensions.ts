import {CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import uno from './uno-r3-board-layout.json';
import {refillUno} from './tank-refill-electronics';
import {refillSensors} from './tank-refill-layout';
import {refillFactoryPlugs,refillFactoryY,refillLeadChannels} from './tank-refill-sensor-leads';
import {refillDistributionPoint} from './tank-refill-distribution';
/** Separate removable extensions; factory conductors remain intact. Millimetres. */
export const refillSensorExtensions=refillFactoryPlugs.flatMap((plug,index)=>refillLeadChannels.map((channel,lane)=>{
 const sensor=refillSensors.find(s=>s.id===plug.role)!,header=uno.headers.find(h=>h.name===sensor.pin)!;
 const socket:[number,number,number]=[plug.x+(lane-1)*2.54,refillFactoryY,plug.z+4];
 const destination:[number,number,number]=channel.id==='out'?[refillUno[0]+header.x-34.29,refillUno[1]+9.3,refillUno[2]+26.67-header.y]:refillDistributionPoint(channel.id==='vcc'?'5v':'gnd',index+1);
 const start=new Vector3(socket[0],socket[1],socket[2]+7),end=new Vector3(destination[0],destination[1]+7,destination[2]),peak=new Vector3(start.x+(index===0&&lane===1?8:index===1&&lane===2?-8:0),160+index*40-lane*12+(index===2?20:0),index===0&&lane===1?-160:index===1&&lane===2?-150:start.z+12+lane*10),curve=new CurvePath<Vector3>();
 curve.add(new CubicBezierCurve3(start,start.clone().add(new Vector3(0,0,8)),peak.clone().add(new Vector3(0,-15,0)),peak));
 curve.add(new CubicBezierCurve3(peak,peak.clone().add(new Vector3(0,15,0)),new Vector3(end.x,peak.y+15,end.z),end.clone().add(new Vector3(0,40,0))));
 curve.add(new LineCurve3(end.clone().add(new Vector3(0,40,0)),end));
 return{id:'refill-extension-'+plug.role+'-'+channel.id,role:plug.role,channel:channel.id,color:channel.color,socket,destination,curve,pin:sensor.pin};
}));
export const refillExtensionParts=refillSensorExtensions.map(e=>({id:e.id,label:e.role+' · '+e.channel.toUpperCase()+' → '+(e.channel==='out'?e.pin:e.channel==='vcc'?'5 V':'GND'),description:'A removable male-to-male jumper plugs into the original factory socket. The exposed pin, insulated boot and wire remain distinct from the factory conductor.',connection:e.channel==='out'?'Green OUT → Uno '+e.pin+'. Wet is LOW; the sketch uses INPUT_PULLUP.':e.channel==='vcc'?'Red VCC → its own socket on the sensor 5 V strip.':'Black GND → its own socket on the sensor reference strip.'}));
/** Constant wire length with a horizontal sensor-socket pin and vertical board pin. */
export function refillExtensionRoute(extension:typeof refillSensorExtensions[number],socketLift=0,boardLift=0){
 if(!Number.isFinite(socketLift)||!Number.isFinite(boardLift)||socketLift<0||socketLift>12||boardLift<0||boardLift>12)throw new RangeError('Invalid extension placement');
 if(socketLift===0&&boardLift===0)return extension.curve;
 const first=extension.curve.curves[0] as CubicBezierCurve3,peak=first.v3,start=first.v0.clone().add(new Vector3(0,0,socketLift)),end=extension.curve.getPoint(1).add(new Vector3(0,boardLift,0)),stub=40-2*boardLift,make=(height:number)=>{const top=new Vector3(peak.x,height,peak.z),path=new CurvePath<Vector3>();path.add(new CubicBezierCurve3(start,start.clone().add(new Vector3(0,0,8)),top.clone().add(new Vector3(0,-15,0)),top));path.add(new CubicBezierCurve3(top,top.clone().add(new Vector3(0,15,0)),new Vector3(end.x,height+15,end.z),end.clone().add(new Vector3(0,stub,0))));path.add(new LineCurve3(end.clone().add(new Vector3(0,stub,0)),end));return path;},length=extension.curve.getLength();
 let low=Math.min(start.y,end.y)-50,high=peak.y+100;for(let i=0;i<24;i++){const a=(2*low+high)/3,b=(low+2*high)/3;if(make(a).getLength()<make(b).getLength())high=b;else low=a;}low=(low+high)/2;high=peak.y+100;if(make(low).getLength()>length)throw new Error('Extension cannot span staged contacts');for(let i=0;i<28;i++){const middle=(low+high)/2;if(make(middle).getLength()<length)low=middle;else high=middle;}return make((low+high)/2);
}
