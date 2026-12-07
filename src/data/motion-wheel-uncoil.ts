import {Curve,Quaternion,Vector3} from 'three';
import {motionPreparedWheelLead} from './motion-prepared-wheel-leads';
import {motionWheelFeedPose} from './motion-pick-wheel-feed';

const divisions=2048,up=new Vector3(0,1,0),escape=new Vector3(1,8,1).normalize();
const ease=(t:number)=>t*t*(3-2*t);
/** Integrate the same material-coordinate tangents through an elevated payout.
 * Never linearly interpolate the coil positions: that collapses its turns.
 * The first two millimetres stay on the prepared source joint. */
const endpoints=[0,1].map(index=>{
 const stored=motionPreparedWheelLead(index),parked=motionWheelFeedPose(index,0);
 const sample=(curve:Curve<Vector3>)=>{
  const p=Array.from({length:divisions+1},(_,n)=>curve.getPointAt(n/divisions));
  return p.slice(1).map((v,i)=>i===divisions-1?curve.getTangentAt(1):v.clone().sub(p[i]).normalize());
 };
 const tangents=[sample(stored.curve),sample(parked.curve)];
 const residuals=[stored.curve,parked.curve].map((curve,half)=>{const original=Array.from({length:divisions+1},(_,n)=>curve.getPointAt(n/divisions)),walk=original[0].clone();return original.map((p,n)=>{if(n)walk.addScaledVector(tangents[half][n-1],stored.length/divisions);return p.clone().sub(walk);});});
 return {stored,parked,tangents,residuals};
});
class MaterialCurve extends Curve<Vector3>{
 readonly length:number;
 constructor(readonly points:Vector3[]){super();let sum=0;for(let n=1;n<points.length;n++)sum+=points[n].distanceTo(points[n-1]);this.length=sum;}
 getPoint(t:number,target=new Vector3()){
  const v=Math.max(0,Math.min(1,t))*divisions,i=Math.min(divisions-1,Math.floor(v));
  return target.copy(this.points[i]).lerp(this.points[i+1],v-i);
 }
 getPointAt(t:number,target=new Vector3()){return this.getPoint(t,target);}
 getTangentAt(t:number,target=new Vector3()){return this.getTangent(t,target);}
 getLength(){return this.length;}
 getLengths(n=this.arcLengthDivisions){return Array.from({length:n+1},(_,i)=>this.length*i/n);}
}
export function motionWheelUncoilPose(index:number,progress:number){
 if(!endpoints[index]||!Number.isFinite(progress)||progress<0||progress>1)throw RangeError('Use a known wheel lead and 0…1 payout progress');
 const data=endpoints[index];
 if(progress===0)return {...data.stored,phase:'Lift and unwind the stored lead with the AA source OFF'};
 if(progress===1)return {...data.parked,phase:'Prepared connector ready above the rear fitting corridor'};
 const half=progress<.5?0:1,amount=ease(progress<.5?progress*2:(1-progress)*2),length=data.stored.length,step=length/divisions,points=[data.stored.curve.getPoint(0)],hold=Math.ceil(2/step),rotation=new Quaternion(),identity=new Quaternion();
 for(let n=0;n<divisions;n++){
  const direction=data.tangents[half][n].clone();
  if(n>=hold){rotation.setFromUnitVectors(direction,escape);direction.applyQuaternion(identity.clone().slerp(rotation,amount));}
  points.push(points[n].clone().addScaledVector(direction,step));
 }
 for(let n=0;n<=divisions;n++)points[n].addScaledVector(data.residuals[half][n],1-amount);
 const tangent=data.tangents[half][divisions-1].clone();rotation.setFromUnitVectors(tangent,escape);tangent.applyQuaternion(identity.clone().slerp(rotation,amount));
 points[divisions-1].copy(points[divisions]).addScaledVector(tangent,-step);
 const curve=new MaterialCurve(points),plug=points[divisions].clone().addScaledVector(tangent,8.05);
 return {curve,length,plug,rotation:new Quaternion().setFromUnitVectors(up,tangent.negate()),phase:progress<.5?'Unwind the storage turns into the clear space above the rear edge':'Lower the retained slack into the rear fitting corridor'};
}
/** First pay out the stored lead; only then lift/carry/seat the real connector. */
export function motionWheelWorkshopPose(index:number,progress:number){
 if(!Number.isFinite(progress)||progress<0||progress>1)throw RangeError('Use 0…1 workshop fitting progress');
 return progress<=.45?motionWheelUncoilPose(index,progress/.45):motionWheelFeedPose(index,(progress-.45)/.55);
}
export const motionWheelWorkshopSamples=[0,.045,.09,.135,.18,.225,.27,.315,.36,.405,.45,.5,.6,.7,.8,.9,1];
