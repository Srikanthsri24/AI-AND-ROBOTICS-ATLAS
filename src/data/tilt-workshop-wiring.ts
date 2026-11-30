import{Vector3,Matrix4,CurvePath,LineCurve3,CubicBezierCurve3}from'three';
import{tiltRigCameraContact,tiltRigImuContact,tiltCameraMatrix,tiltImuMatrix,tiltDeckMatrix}from'./tilt-snapshot-rig';
import{tiltFtdiContact}from'./tilt-ftdi-board';
import{tiltWorkshopLeads,type TiltLeadId}from'./tilt-workshop-setup';
/** All coordinates are millimetres in the rig's world frame. Station envelopes
 * are authored teaching fixtures; moving contact positions come from the actual
 * board transforms. Route clearance must be checked in the assembled scene. */
export const tiltWiringStation={adapter:[-180,12,-60]as const,ground:[-145,12,-105]as const,supply:[-215,35,20]as const};
export type TiltEndpoint={at:Vector3;out:Vector3;kind:'female'|'male'|'terminal'};
const v=(p:readonly number[])=>new Vector3(p[0],p[1],p[2]);
export function tiltWiringEndpoint(key:string,angle:number):TiltEndpoint{
 const[owner,name]=key.split(':');
 if(owner==='camera')return{at:tiltRigCameraContact(name,angle),out:new Vector3(0,1,0).transformDirection(tiltCameraMatrix(angle)),kind:'female'};
 if(owner==='imu'){if(!['VIN','GND','SDA','SCL'].includes(name))throw new RangeError('Unused IMU wiring endpoint');return{at:tiltRigImuContact(name as 'VIN'|'GND'|'SDA'|'SCL',angle),out:new Vector3(0,1,0).transformDirection(tiltImuMatrix(angle)),kind:'female'}}
 if(owner==='adapter'){if(!['GND','TX','RX'].includes(name))throw new RangeError('Unused programmer wiring endpoint');const p=tiltFtdiContact(name as 'GND'|'TX'|'RX');return{at:v(p.mouth).add(v(tiltWiringStation.adapter)),out:v(p.direction),kind:'male'}}
 if(owner==='ground'){const i=Number(name)-1;if(!Number.isInteger(i)||i<0||i>4)throw new RangeError('Invalid ground tie contact');return{at:v(tiltWiringStation.ground).add(new Vector3((i-2)*2.54,0,0)),out:new Vector3(0,1,0),kind:'male'}}
 if(owner==='supply'&&(name==='+5V'||name==='GND'))return{at:v(tiltWiringStation.supply).add(new Vector3(name==='+5V'?-7:7,0,18)),out:new Vector3(0,0,1),kind:'terminal'};
 throw new RangeError('Unknown tilt wiring endpoint '+key);
}
export const tiltWireColors:Record<TiltLeadId,string>={'supply-5v':'#c54754','supply-ground':'#333b49','camera-ground':'#333b49','imu-ground':'#465467','adapter-ground':'#333b49','imu-power':'#d68b37','imu-sda':'#3d9d9d','imu-scl':'#d6b642','uart-tx':'#7457c5','uart-rx':'#4584bf','upload-boot':'#b1639f'};
export function tiltWireRoute(id:TiltLeadId,angle:number){const lead=tiltWorkshopLeads.find(l=>l.id===id);if(!lead)throw new RangeError('Unknown tilt lead');const moving=lead.from.startsWith('camera:')&&lead.to.startsWith('imu:');
 // Deck-to-deck leads are rigidly transformed as a complete flexible service
 // loop. They must not stretch merely because the shared deck rotates.
 const a=tiltWiringEndpoint(lead.from,moving?0:angle),b=tiltWiringEndpoint(lead.to,moving?0:angle),p=a.at.clone().addScaledVector(a.out,12),q=b.at.clone().addScaledVector(b.out,12),index=tiltWorkshopLeads.indexOf(lead),lane=-124-index*3;
 const curve=new CurvePath<Vector3>();curve.add(new LineCurve3(a.at,p));
 if(moving){const c1=p.clone().add(new Vector3(0,24,-45-index*2)),c2=q.clone().add(new Vector3(0,24,-45-index*2));curve.add(new CubicBezierCurve3(p,c1,c2,q))}else{const mid=new Vector3((p.x+q.x)/2,Math.max(40,p.y,q.y)+(id==='imu-ground'?100:20),lane);curve.add(new CubicBezierCurve3(p,p.clone().addScaledVector(a.out,22),mid.clone().add(new Vector3(-18,0,0)),mid));curve.add(new CubicBezierCurve3(mid,mid.clone().add(new Vector3(18,0,0)),q.clone().addScaledVector(b.out,22),q))}
 curve.add(new LineCurve3(q,b.at));
 const transform=moving?tiltDeckMatrix(angle).multiply(new Matrix4().copy(tiltDeckMatrix(0)).invert()):new Matrix4();
 return{curve,transform,from:tiltWiringEndpoint(lead.from,angle),to:tiltWiringEndpoint(lead.to,angle),color:tiltWireColors[id],lead};
}
