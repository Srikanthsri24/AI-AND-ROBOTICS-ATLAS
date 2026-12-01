import {CatmullRomCurve3,Curve,Vector3} from 'three';
import {snakeLinkPoses,snakePlanOffset} from './android-snake-mechanism';
export const snakeHarnessChannels=[
 {id:'ground',label:'common ground',color:'#67442e',role:'Returns servo current to the external supply negative. The Uno shares this reference.'},
 {id:'power',label:'external 5 V',color:'#ce3c49',role:'Carries regulated external servo power. It must not connect to the Uno 5 V output.'},
 {id:'signal',label:'position signal',color:'#ed9b32',role:'Carries the Uno position pulses; it does not supply motor current.'},
] as const;
export const snakeHarnessLengths=[210,290,380] as const;
const wireCurve=(points:Vector3[])=>new CatmullRomCurve3(points,false,'centripetal');
export function snakeLocalPoint(offsets:readonly number[],joint:number,point:readonly[number,number,number]){
 const pose=snakeLinkPoses(offsets)[joint];
 if(!pose||joint>2)throw new RangeError('Servo joint must be 0, 1 or 2.');
 const xz=snakePlanOffset(pose.center,pose.heading,point[0],point[2]);return new Vector3(xz[0],point[1],xz[1]);
}
export function snakeFactoryLead(offsets:readonly number[],joint:number,channel:number){
 if(!Number.isInteger(channel)||channel<0||channel>2)throw new RangeError('Wire channel must be 0, 1 or 2.');
 const pose=snakeLinkPoses(offsets)[joint];if(!pose||joint>2)throw new RangeError('Servo joint must be 0, 1 or 2.');
 const center=wireCurve([[21.5,22,0],[16,22,0],[0,21,-3],[-17,20,-9],[-17,20,-18]].map(p=>new Vector3(...p)));
 class FactoryConductor extends Curve<Vector3>{constructor(){super();}getPoint(t:number,target=new Vector3()){
  const point=center.getPoint(t),tangent=center.getTangent(t),normal=t===0?new Vector3(0,0,-1):t===1?new Vector3(1,0,0):new Vector3(-tangent.z,0,tangent.x).normalize();
  point.addScaledVector(normal,(channel-1)*(1.25+(2.54-1.25)*t));
  const xz=snakePlanOffset(pose.center,pose.heading,point.x,point.z);return target.set(xz[0],point.y,xz[1]);
 }}
 return new FactoryConductor();
}
export function snakeHarnessBenchEnd(joint:number,channel:number){return new Vector3(20+joint*96+(channel-1)*2.54,30,-110);}
function extension(offsets:readonly number[],joint:number,channel:number,slack:number){
 const shift=(channel-1)*2.54,start=snakeLocalPoint(offsets,joint,[-17+shift,20,-30]);
 const leave=snakeLocalPoint(offsets,joint,[-17+shift,23,-38]),end=snakeHarnessBenchEnd(joint,channel);
 return wireCurve([start,leave,new Vector3(leave.x,40+channel*3,-62-slack),new Vector3(end.x,40+channel*3,-86-slack),end.clone().add(new Vector3(0,12,0)),end]);
}
/** Fixed nominal length; only the free service-loop depth changes with the supported links. */
export function snakeExtensionLead(offsets:readonly number[],joint:number,channel:number){
 if(!Number.isInteger(joint)||joint<0||joint>2||!Number.isInteger(channel)||channel<0||channel>2)throw new RangeError('Three joints and three channels are available.');
 const length=snakeHarnessLengths[joint];
 let low=0,high=300;
 if(extension(offsets,joint,channel,0).getLength()>length)throw new RangeError('Service lead is too short for this pose.');
 for(let i=0;i<26;i++){const mid=(low+high)/2;if(extension(offsets,joint,channel,mid).getLength()>length)high=mid;else low=mid;}
 return extension(offsets,joint,channel,(low+high)/2);
}
