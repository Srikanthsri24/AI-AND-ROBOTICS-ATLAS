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
export const refillExtensionParts=refillSensorExtensions.map(e=>({id:e.id,label:e.role+' sensor · '+e.channel.toUpperCase()+' extension',description:'A removable male-to-male jumper plugs into the original factory socket. The exposed pin, insulated boot and wire remain distinct from the factory conductor.',connection:e.channel==='out'?'Green OUT → Uno '+e.pin+'. Wet is LOW; the sketch uses INPUT_PULLUP.':e.channel==='vcc'?'Red VCC → its own socket on the sensor 5 V strip.':'Black GND → its own socket on the sensor reference strip.'}));
