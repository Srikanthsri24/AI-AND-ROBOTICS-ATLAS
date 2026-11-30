import {CatmullRomCurve3,Vector3,CurvePath,CubicBezierCurve3,LineCurve3} from 'three';
import {unoR3HeaderPoint} from './bluetooth-car-layout';
import {bluetoothHeaderPoint} from './bluetooth-board-geometry';
import {mpuPin,type mpuPrimaryNames} from './mpu6050-board';
import {carMiniHole} from './bluetooth-mini-breadboard';
import {gesturePadOrientation} from './gesture-rover-pad-pose';
export type GP=[number,number,number];
export const gestureRig={car:[95,20,0] as GP,pad:[-190,78,0] as GP,uno:[-36,52,0] as GP,driver:[38,52,15] as GP,imu:[0,14.2,-20] as GP,mini:[0,10,24] as GP,distribution:[-42,42.5,72] as GP,aa:[44,43,-62] as GP,bank:[25,43,80] as GP};
export const gestureAaSwitchPoint:GP=[gestureRig.aa[0]+30,gestureRig.aa[1]+11,gestureRig.aa[2]-1];
export const gestureAaPositivePoint:GP=[gestureAaSwitchPoint[0]+5.2,gestureAaSwitchPoint[1]-2,gestureAaSwitchPoint[2]];
export const gestureAaNegativePoint:GP=[gestureRig.aa[0]-32.7,gestureRig.aa[1]+7,gestureRig.aa[2]-23];
export const gestureMotorNeck={outerRadius:5.5,boreRadius:2.15,length:8.5};
export const gesturePadJoint={ballRadius:5,socketInner:5.1,socketOuter:6,postTop:72,neckBottom:68,neckTop:73.2,neckRadius:1.2};
const v=(p:readonly number[])=>new Vector3(p[0],p[1],p[2]),tuple=(p:Vector3)=>p.toArray() as GP;
export const gestureRoverPoint=(p:GP,origin:GP=gestureRig.car,yaw=0):GP=>tuple(v(p).applyAxisAngle(new Vector3(0,1,0),yaw).add(v(origin)));
export const gestureUnoPoint=(pin:string):GP=>tuple(v(unoR3HeaderPoint(pin)).multiplyScalar(50).add(v(gestureRig.uno)));
export const gestureDriverPoint=(pin:string):GP=>tuple(v(bluetoothHeaderPoint('tb6612',pin)).multiplyScalar(1/.03).add(v(gestureRig.driver)));
export const gestureImuPoint=(pin:typeof mpuPrimaryNames[number]):GP=>tuple(v(mpuPin(pin)).add(v(gestureRig.imu)));
export const gestureMiniPoint=(column:number,bank:-1|1,row:number):GP=>tuple(v(carMiniHole(column,bank,row)).multiplyScalar(50).add(v(gestureRig.mini)));
export const gestureDistributionPoint=(row:number):GP=>tuple(v(carMiniHole(0,-1,row)).multiplyScalar(50).add(v(gestureRig.distribution)));
export const gesturePadPoint=(p:GP,pitch:number,roll:number):GP=>tuple(v(p).applyQuaternion(gesturePadOrientation(pitch,roll)).add(v(gestureRig.pad)));
export const gesturePadNormal=(pitch:number,roll:number)=>new Vector3(0,1,0).applyQuaternion(gesturePadOrientation(pitch,roll));
export interface GestureLead {id:string;label:string;color:string;from:GP;to:GP;space:'rover'|'pad';height:number;why:string}
export const gestureLocalLeads:GestureLead[]=[
 {id:'logic-feed',label:'Uno 5 V to distribution strip',color:'#cb6575',from:gestureUnoPoint('5V'),to:gestureDistributionPoint(0),space:'rover',height:88,why:'One plug occupies the Uno 5 V socket. A separate five-contact strip distributes logic power to driver VCC and IMU VIN. Motor VM never connects to this strip.'},
 ...[['vcc','5V','VCC','#c75f70'],['gnd','GND-P1','GND','#3b4355'],['pwma','D5','PWMA','#cda553'],['pwmb','D6','PWMB','#cc9f65'],['ain1','D4','AIN1','#6397c6'],['ain2','D7','AIN2','#7fabc8'],['bin1','D8','BIN1','#7aa48c'],['bin2','D11','BIN2','#96bda4'],['stby','D12','STBY','#ad82ca']].map(([id,u,d,color],i)=>({id,label:(id==='vcc'?'5 V distribution strip':u)+' to '+d,color,from:id==='vcc'?gestureDistributionPoint(1):gestureUnoPoint(u),to:gestureDriverPoint(d),space:'rover' as const,height:72+i*2,why:id==='stby'?'D12 LOW disables both H bridges. The sketch raises it only for a drive command.':id==='gnd'?'Uno and driver share a signal reference. Motor return bypasses the small breadboard.':id==='vcc'?'Uno 5 V supplies driver logic VCC; it is separate from VM.':'The published sketch sets this driver input; PWM pins use value 105 while driving.'})),
 ...[['a01','A01',-1,-3.5,'#b15d64'],['a02','A02',-1,3.5,'#4b5061'],['b01','B01',1,-3.5,'#bf7865'],['b02','B02',1,3.5,'#4b5061']].map(([id,pin,side,offset],i)=>({id:String(id),label:String(pin)+' to '+(Number(side)<0?'left':'right')+' motor',color:i%2?'#4b5061':'#bc7568',from:gestureDriverPoint(String(pin)),to:[Number(side)*65+Number(offset),29,-13.25] as GP,space:'rover' as const,height:76+i*3,why:'Each motor has two independent output leads. Route the prepared tails around the rear side edge of the plate, behind the tyres, rather than through the solid chassis. Check wheel direction with the wheels raised; isolate both supplies before swapping a pair.'})),
 {id:'vm',label:'Switched AA positive to VM',color:'#cf626e',from:gestureAaPositivePoint,to:gestureDriverPoint('VM'),space:'rover',height:68,why:'The switched nominal 6 V feed powers motors only. Never join it to Uno 5 V.'},
 {id:'aa-return',label:'AA negative to driver GND2',color:'#3b4355',from:gestureAaNegativePoint,to:gestureDriverPoint('GND2'),space:'rover',height:65,why:'A direct return keeps motor current out of the pad breadboard; driver grounds share the Uno reference.'},
 {id:'pad-gnd',label:'Pad ground strip to IMU GND',color:'#4c5260',from:gestureMiniPoint(16,1,3),to:gestureImuPoint('GND'),space:'pad',height:36,why:'IMU and the Enable return share one grounded strip, not all breadboard holes.'},
 {id:'pad-enable',label:'D2 strip to switch signal pair',color:'#b79757',from:gestureMiniPoint(0,-1,2),to:gestureMiniPoint(7,-1,1),space:'pad',height:31,why:'The Uno internal pull-up reads HIGH until the button bridges this pair to GND.'},
 {id:'switch-return',label:'Ground strip to switch return pair',color:'#475064',from:gestureMiniPoint(16,1,2),to:gestureMiniPoint(7,1,3),space:'pad',height:34,why:'The opposite switch contact pair returns to ground. Holding the cap pulls D2 LOW.'}
];
export interface GestureTether {id:string;label:string;color:string;pad:GP;uno:GP;why:string}
export const gestureTethers:GestureTether[]=[
 {id:'t-vin',label:'5 V distribution strip to IMU VIN',color:'#c65f6d',pad:gestureImuPoint('VIN'),uno:gestureDistributionPoint(2),why:'The matched Adafruit breakout regulates VIN for the sensor.'},
 {id:'t-gnd',label:'Uno GND-D to pad ground strip',color:'#3d4357',pad:gestureMiniPoint(16,1,0),uno:gestureUnoPoint('GND-D'),why:'Common low-current reference for the IMU and Enable button.'},
 {id:'t-sda',label:'Uno A4 to IMU SDA',color:'#679ec2',pad:gestureImuPoint('SDA'),uno:gestureUnoPoint('A4'),why:'I2C data carries the six accelerometer register bytes; the gyro is not read.'},
 {id:'t-scl',label:'Uno A5 to IMU SCL',color:'#b6a05e',pad:gestureImuPoint('SCL'),uno:gestureUnoPoint('A5'),why:'I2C clock for address 0x68 and the explicit +/-2 g configuration.'},
 {id:'t-enable',label:'Uno D2 to pad signal strip',color:'#ac8ac3',pad:gestureMiniPoint(0,-1,0),uno:gestureUnoPoint('D2'),why:'A fifth tether conductor carries the active-low hold-to-run input.'}
];
function localPoints(lead:GestureLead,a=v(lead.from),b=v(lead.to),height=lead.height){
 if(['a01','a02','b01','b02'].includes(lead.id)){
  const side=lead.id.startsWith('a')?-1:1,z=lead.id.endsWith('1')?-21:-26;
  // Rise outside the unperforated plate, behind the tyre envelope. Each
  // prepared solder tail approaches its own tab from a separate rear lane.
  return[a,new Vector3(a.x,height,a.z),new Vector3(side*90,height,z),new Vector3(side*90,b.y,z),new Vector3(b.x,b.y,z),b];
 }
 return[a,new Vector3(a.x,height,a.z),new Vector3((a.x+b.x)/2,height,(a.z+b.z)/2-12),new Vector3(b.x,height,b.z),b];
}
const localSpline=(points:Vector3[])=>new CatmullRomCurve3(points,false,'centripetal');
export function gestureLocalCurve(lead:GestureLead){return localSpline(localPoints(lead));}
/** Preserve the prepared centreline length while removable plugs seat.
 * Controls adjust the authored slack, not material stretch or gravity. */
export function gestureLocalInsertionCurve(lead:GestureLead,fromLift=0,toLift=0){
 if(!Number.isFinite(fromLift)||!Number.isFinite(toLift)||fromLift<0||toLift<0)throw new RangeError('Plug lifts must be finite and non-negative');
 const reference=gestureLocalCurve(lead);if(fromLift===0&&toLift===0)return reference;
 const target=reference.getLength(),a=v(lead.from).add(new Vector3(0,fromLift,0)),b=v(lead.to).add(new Vector3(0,toLift,0)),points=localPoints(lead,a,b),initial=localSpline(points),length=initial.getLength();
 if(a.distanceTo(b)>target)throw new RangeError('Lead cannot span the requested endpoints');
 // Prepared motor tails have a routed edge-clearance requirement: solve only
 // their upper slack arch, preserving the outside vertical/drop waypoints.
 if(['a01','a02','b01','b02'].includes(lead.id)){
  let low=Math.max(a.y,b.y)+1,high=lead.height+80;
  const route=(h:number)=>localSpline(localPoints(lead,a,b,h));
  if(route(low).getLength()>target)throw new RangeError('Motor lead cannot retain its edge route');
  while(route(high).getLength()<target)high+=80;
  for(let n=0;n<24;n++){const mid=(low+high)/2;if(route(mid).getLength()<target)low=mid;else high=mid;}return route((low+high)/2);
 }
 if(length>target){
  const straight=points.map((_,i)=>a.clone().lerp(b,i/(points.length-1))),route=(t:number)=>localSpline(points.map((p,i)=>p.clone().lerp(straight[i],t)));
  let low=0,high=1;for(let n=0;n<24;n++){const mid=(low+high)/2;if(route(mid).getLength()>target)low=mid;else high=mid;}return route((low+high)/2);
 }
 let low=lead.height,high=lead.height+80;const route=(h:number)=>localSpline(localPoints(lead,a,b,h));while(route(high).getLength()<target)high+=80;
 for(let n=0;n<24;n++){const mid=(low+high)/2;if(route(mid).getLength()<target)low=mid;else high=mid;}return route((low+high)/2);
}
/** Prepared loose conductors: each has its own fixed reference length. These
 * are geometric routes, not gravity, friction or flexible-body dynamics. */
export function gestureTetherCurve(lead:GestureTether,pitch:number,roll:number,lifts={fromLift:0,toLift:0,guideLift:0},carOrigin:GP=gestureRig.car,carYaw=0){
 const i=gestureTethers.findIndex(t=>t.id===lead.id),offset=(i-2)*1.6,q=gesturePadOrientation(pitch,roll),pad=(p:GP)=>v(p).applyQuaternion(q).add(v(gestureRig.pad)),car=(p:GP)=>v(gestureRoverPoint(p,carOrigin,carYaw)),direction=(p:GP)=>v(p).applyAxisAngle(new Vector3(0,1,0),carYaw);
 const start=pad([lead.pad[0],lead.pad[1]+lifts.fromLift,lead.pad[2]]),pre=pad([-35+offset,13+lifts.guideLift,-41]),post=pad([-35+offset,13+lifts.guideLift,-49]),rear=car([-60+offset,45.5+lifts.guideLift,-100]),inside=car([-60+offset,45.5+lifts.guideLift,-92]),end=car([lead.uno[0],lead.uno[1]+lifts.toLift,lead.uno[2]]);
 function route(z:number){const path=new CurvePath<Vector3>(),mid=new Vector3((post.x+rear.x)/2,.5,z);path.add(new CubicBezierCurve3(start,start.clone().add(new Vector3(0,8,0).applyQuaternion(q)),pad([-35+offset,13+lifts.guideLift,-32]),pre));path.add(new LineCurve3(pre,post));path.add(new CubicBezierCurve3(post,post.clone().add(new Vector3(0,0,-30).applyQuaternion(q)),mid.clone().add(new Vector3(-50,0,0)),mid));path.add(new CubicBezierCurve3(mid,mid.clone().add(new Vector3(50,0,0)),rear.clone().add(direction([0,0,-30])),rear));path.add(new LineCurve3(rear,inside));path.add(new CubicBezierCurve3(inside,inside.clone().add(direction([0,0,22])),end.clone().add(new Vector3(0,14,0)),end));return path;}
 const length=600+i*6;let low=Math.min(post.z,rear.z)-10,high=-420;if(route(low).getLength()>length)throw new RangeError('Tether route exceeds its prepared length');for(let n=0;n<24;n++){const mid=(low+high)/2;if(route(mid).getLength()<length)low=mid;else high=mid;}return route((low+high)/2);
}
export const gesturePadQuaternion=(pitch:number,roll:number)=>gesturePadOrientation(pitch,roll).toArray() as [number,number,number,number];

