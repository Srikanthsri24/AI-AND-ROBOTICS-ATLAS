import {CatmullRomCurve3,Curve,Vector3} from 'three';
import {snakeLinkPoses,snakePlanOffset} from './android-snake-mechanism';
export const snakeHarnessChannels=[
 {id:'ground',label:'common ground',color:'#67442e',role:'Returns servo current to the external supply negative. The Uno shares this reference.'},
 {id:'power',label:'external 5 V',color:'#ce3c49',role:'Carries regulated external servo power. It must not connect to the Uno 5 V output.'},
 {id:'signal',label:'position signal',color:'#ed9b32',role:'Carries the Uno position pulses; it does not supply motor current.'},
] as const;
export const snakeHarnessLengths=[210,290,380] as const;
export type SnakeHarnessInsertion={servoWithdrawal:number;benchWithdrawal:number};
export const snakeHarnessSeated:Readonly<SnakeHarnessInsertion>={servoWithdrawal:0,benchWithdrawal:0};
export const snakeHarnessFittedMotion=():SnakeHarnessInsertion[]=>[0,1,2].map(()=>({...snakeHarnessSeated}));
export function snakeValidateHarnessInsertion(motion:SnakeHarnessInsertion){for(const value of [motion.servoWithdrawal,motion.benchWithdrawal])if(!Number.isFinite(value)||value<0||value>12)throw new RangeError('Connector withdrawal must be between 0 and 12 mm.');}
export function snakeHarnessReady(motion:SnakeHarnessInsertion){snakeValidateHarnessInsertion(motion);return motion.servoWithdrawal===0&&motion.benchWithdrawal===0;}
export function snakeHarnessAdvance(current:SnakeHarnessInsertion,target:SnakeHarnessInsertion,elapsed:number):SnakeHarnessInsertion{
 snakeValidateHarnessInsertion(current);snakeValidateHarnessInsertion(target);if(!Number.isFinite(elapsed)||elapsed<0||elapsed>100)throw new RangeError('Connector animation needs a bounded 0–100 ms frame.');
 if(elapsed===0)return current;
 const move=(from:number,to:number)=>Math.abs(to-from)<=elapsed/75+Number.EPSILON*Math.max(1,Math.abs(from),Math.abs(to))*8?to:from+Math.sign(to-from)*elapsed/75;
 const servoWithdrawal=move(current.servoWithdrawal,target.servoWithdrawal),benchWithdrawal=move(current.benchWithdrawal,target.benchWithdrawal);
 return servoWithdrawal===current.servoWithdrawal&&benchWithdrawal===current.benchWithdrawal?current:{servoWithdrawal,benchWithdrawal};
}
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
export function snakeHarnessBenchEnd(joint:number,channel:number,motion:SnakeHarnessInsertion=snakeHarnessSeated){snakeValidateHarnessInsertion(motion);return new Vector3(20+joint*96+(channel-1)*2.54,30+motion.benchWithdrawal,-110);}
function extension(offsets:readonly number[],joint:number,channel:number,slack:number,motion:SnakeHarnessInsertion){
 const shift=(channel-1)*2.54,start=snakeLocalPoint(offsets,joint,[-17+shift,20,-30-motion.servoWithdrawal]);
 const leave=snakeLocalPoint(offsets,joint,[-17+shift,23,-38-motion.servoWithdrawal]),end=snakeHarnessBenchEnd(joint,channel,motion);
 return wireCurve([start,leave,new Vector3(leave.x,40+channel*3,-62-slack),new Vector3(end.x,40+channel*3,-86-slack),end.clone().add(new Vector3(0,12,0)),end]);
}
/** Fixed nominal length; only the free service-loop depth changes with the supported links. */
export function snakeExtensionLead(offsets:readonly number[],joint:number,channel:number,motion:SnakeHarnessInsertion=snakeHarnessSeated){
 snakeValidateHarnessInsertion(motion);
 if(!Number.isInteger(joint)||joint<0||joint>2||!Number.isInteger(channel)||channel<0||channel>2)throw new RangeError('Three joints and three channels are available.');
 const length=snakeHarnessLengths[joint];
 let low=0,high=300;
 if(extension(offsets,joint,channel,0,motion).getLength()>length)throw new RangeError('Service lead is too short for this pose.');
 for(let i=0;i<26;i++){const mid=(low+high)/2;if(extension(offsets,joint,channel,mid,motion).getLength()>length)high=mid;else low=mid;}
 return extension(offsets,joint,channel,(low+high)/2,motion);
}
