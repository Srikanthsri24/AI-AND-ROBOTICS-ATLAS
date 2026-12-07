import {Curve,CurvePath,CubicBezierCurve3,LineCurve3,Quaternion,Vector3} from 'three';
import {motionDriverPin,motionMotorFeedHoles,motionRover as C} from './motion-pick-rover-layout';

const K=.5522847498307936,ease=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
export const motionMotorLinks=([-1,1] as const).flatMap(side=>[-3.5,3.5].map((offset,terminal)=>{
 const x=side*C.motorX+offset,hole=motionMotorFeedHoles.find(h=>h.side===side&&Math.abs(h.x-x)<4)!;
 const index=side<0?terminal:terminal+2,rank=[3,2,0,1][index];
 return {id:(side<0?'left':'right')+'-'+terminal,index,side,terminal,pin:(side<0?'A0':'B0')+(terminal+1),motor:'motion-'+(side<0?'left':'right')+'-terminal-'+terminal,color:['#cf6355','#4d5767','#d6a342','#4d94b6'][index],hole,terminalPoint:new Vector3(x,C.motorY,C.axleZ+49.875),lowY:11+index*4,height:64+rank*4,laneX:54+rank*4};
}));
/** Frontmost driver outputs fit first, with ascending bridge heights. This
 * keeps later seating arcs behind earlier routes and above their bridge. */
export const motionMotorFitOrder=[2,3,1,0] as const;
export const motionMotorFeedSamples=[0,.08,.16,.24,.30,.36,.42,.48,.54,.60,.67,.75,.78,.82,.85,.88,.92,.96,1] as const;
type V=Vector3;
function line(path:CurvePath<V>,a:V,b:V){if(a.distanceToSquared(b)>1e-16)path.add(new LineCurve3(a.clone(),b.clone()));}
function cubic(path:CurvePath<V>,a:V,b:V,c:V,d:V){const curve=new CubicBezierCurve3(a.clone(),b.clone(),c.clone(),d.clone());curve.arcLengthDivisions=256;path.add(curve);}
/** Lateral shift with a bounded4mm turn when space permits. Small offsets use
 * an8mm-long smooth S, rather than shrinking a quarter-circle to a cusp. */
function lateral(path:CurvePath<V>,x0:number,x1:number,y:number,z0:number,zDirection:1|-1){
 const delta=x1-x0,side=Math.sign(delta),z1=z0+zDirection*8;
 if(Math.abs(delta)<8){
  const small=new CurvePath<V>();cubic(small,new Vector3(x0,y,z0),new Vector3(x0,y,z0+zDirection*4),new Vector3(x1,y,z1-zDirection*4),new Vector3(x1,y,z1));
  if(Math.abs(delta)<=4){for(const c of small.curves)path.add(c);return;}
  const round=new CurvePath<V>(),rx=Math.abs(delta)/2,a=new Vector3(x0,y,z0),b=new Vector3(x0+side*rx,y,z0+zDirection*4),d=new Vector3(x1,y,z1);
  cubic(round,a,new Vector3(x0,y,z0+zDirection*K*4),new Vector3(b.x-side*K*rx,y,b.z),b);cubic(round,b,new Vector3(b.x+side*K*rx,y,b.z),new Vector3(x1,y,z1-zDirection*K*4),d);
  path.add(new Blend(small,round,ease((Math.abs(delta)-4)/4)));return;
 }
 const a=new Vector3(x0,y,z0),b=new Vector3(x0+side*4,y,z0+zDirection*4),c=new Vector3(x1-side*4,y,z0+zDirection*4),d=new Vector3(x1,y,z1);
 cubic(path,a,new Vector3(x0,y,z0+zDirection*K*4),new Vector3(b.x-side*K*4,y,b.z),b);line(path,b,c);cubic(path,c,new Vector3(c.x+side*K*4,y,c.z),new Vector3(x1,y,z1-zDirection*K*4),d);
}
function skeleton(index:number,rear:number){
 const l=motionMotorLinks[index],start=l.terminalPoint.clone().add(new Vector3(0,0,1.8)),path=new CurvePath<V>(),x=l.terminalPoint.x,low=l.lowY,upper=low+8,loopX=x+l.side*Math.min(50,Math.max(0,rear-110)*2),z=start.z;
 const a=new Vector3(x,26,z+5),b=new Vector3(x,low+3,z+5),c=new Vector3(x,low,z+8);
 cubic(path,start,new Vector3(x,29,z+K*5),new Vector3(x,26+K*3,z+5),a);line(path,a,b);cubic(path,b,new Vector3(x,low+3-K*3,z+5),new Vector3(x,low,z+8-K*3),c);line(path,c,new Vector3(x,low,48));
 lateral(path,x,loopX,low,48,1);line(path,new Vector3(loopX,low,56),new Vector3(loopX,low,rear));
 const turn=new Vector3(loopX,low+4,rear+4),back=new Vector3(loopX,upper,rear);
 cubic(path,new Vector3(loopX,low,rear),new Vector3(loopX,low,rear+K*4),new Vector3(loopX,low+4-K*4,rear+4),turn);cubic(path,turn,new Vector3(loopX,low+4+K*4,rear+4),new Vector3(loopX,upper,rear+K*4),back);
 line(path,back,new Vector3(loopX,upper,60));lateral(path,loopX,l.hole.x,upper,60,-1);
 return path;
}
function lowerTail(index:number,end?:V){
 const l=motionMotorLinks[index],x=l.hole.x,z=l.hole.z,path=new CurvePath<V>(),target=end?end.clone().add(new Vector3(0,-6,0)):new Vector3(x,31,z),near=target.clone().add(new Vector3(0,-5,0));
 cubic(path,new Vector3(x,l.lowY+8,52),new Vector3(x,l.lowY+8,44),near,target);if(end)line(path,target,end);return path;
}
function fittedUpper(index:number,end:V,direction=new Vector3(0,1,0)){
 const l=motionMotorLinks[index],path=new CurvePath<V>(),h=Math.max(l.height,end.y+8),x=l.hole.x,z=l.hole.z,dir=l.side<0?1:-1;
 const a=new Vector3(x,h-4,z),b=new Vector3(x,h,z+4),c=new Vector3(x+dir*4,h,z+8),d=new Vector3(l.laneX-dir*4,h,z+8),e=new Vector3(l.laneX,h,z+12),f=new Vector3(l.laneX,h,end.z);
 line(path,new Vector3(x,31,z),a);cubic(path,a,new Vector3(x,h-4+K*4,z),new Vector3(x,h,z+4-K*4),b);cubic(path,b,new Vector3(x,h,z+4+K*4),new Vector3(c.x-dir*K*4,h,c.z),c);line(path,c,d);cubic(path,d,new Vector3(d.x+dir*K*4,h,d.z),new Vector3(e.x,h,e.z-K*4),e);
 const near=end.clone().addScaledVector(direction,6),g=new Vector3(l.laneX,near.y,near.z),incoming=g.clone().sub(f).normalize();cubic(path,e,e.clone().add(new Vector3(0,0,8)),g.clone().addScaledVector(incoming,-4),g);cubic(path,g,g.clone().addScaledVector(incoming,4),near.clone().addScaledVector(direction,4),near);line(path,near,end);return path;
}
class Blend extends Curve<V>{
 constructor(readonly from:Curve<V>,readonly to:Curve<V>,readonly amount:number){super();this.arcLengthDivisions=512;}
 getPoint(t:number,target=new Vector3()){return target.copy(this.from.getPointAt(t)).lerp(this.to.getPointAt(t),this.amount);}
}
function tail(index:number,plug:V,rotation:Quaternion,progress:number){
 const l=motionMotorLinks[index],direction=new Vector3(0,1,0).applyQuaternion(rotation),end=new Vector3(0,8.05,0).applyQuaternion(rotation).add(plug);
 if(progress<=.42){if(end.y<=37)return lowerTail(index,end);const p=lowerTail(index);line(p,new Vector3(l.hole.x,31,l.hole.z),end);return p;}
 const lower=lowerTail(index),upper=fittedUpper(index,end,direction);
 if(progress>=.85){lower.add(new Blend(upper,upper,1));return lower;}
 const from=new CurvePath<V>(),anchor=new Vector3(l.hole.x,43,l.hole.z),separation=Math.hypot(end.x-anchor.x,end.z-anchor.z),height=(end.y-12)+(130-(end.y-12))*ease(separation/16);
 const approach=end.clone().addScaledVector(direction,6);line(from,new Vector3(l.hole.x,31,l.hole.z),anchor);cubic(from,anchor,new Vector3(l.hole.x,Math.max(43,height),l.hole.z),approach.clone().addScaledVector(direction,4),approach);line(from,approach,end);
 lower.add(new Blend(from,upper,ease((progress-.75)/.10)));return lower;
}
const cache=motionMotorLinks.map((l,index)=>{
 const pin=new Vector3(...motionDriverPin(l.pin)),plug=pin.clone().add(new Vector3(0,-2.75,0)),rotation=new Quaternion(),ending=tail(index,plug,rotation,1),base=skeleton(index,110),curve=new CurvePath<V>();for(const c of base.curves)curve.add(c);curve.add(ending);
 return{pin,plug,rotation,length:curve.getLength(),curve,lengths:[64,110,118,135].map(r=>skeleton(index,r).getLength())};
});
export function motionMotorFitted(index:number){const r=cache[index];if(!r)throw new RangeError('Unknown motor lead');return r;}
export function motionMotorFeedPose(index:number,progress:number){
 const l=motionMotorLinks[index],r=cache[index];if(!l||!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Use a known lead and0…1 fitting progress');
 if(progress===1)return{...r,slackRear:110,phase:'Seated on '+l.pin};
 const pin=r.pin,plug=new Vector3(l.hole.x,24,l.hole.z);
 if(progress<=.42)plug.y=24+68*ease(progress/.42);
 else if(progress<=.60)plug.set(l.hole.x+(pin.x-l.hole.x)*ease((progress-.42)/.18),92,l.hole.z);
 else if(progress<=.75)plug.set(pin.x,92,l.hole.z+(pin.z-l.hole.z)*ease((progress-.60)/.15));
 else plug.set(pin.x,progress<.85?92:92+(r.plug.y-92)*ease((progress-.85)/.15),pin.z);
 const rotation=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),Math.PI*(1-ease((progress-.75)/.10))),ending=tail(index,plug,rotation,progress),target=r.length-ending.getLength(),[a,b,c,d]=r.lengths;
 let rear:number;
 if(target<=b)rear=64+(target-a)/2;
 else if(target>=d)rear=135+(target-d)/2;
 else if(target>=c)rear=118+(target-c)/6;
 else{let lo=110,hi=118;for(let n=0;n<20;n++){const mid=(lo+hi)/2;if(skeleton(index,mid).getLength()<target)lo=mid;else hi=mid;}rear=(lo+hi)/2;}
 if(rear<64-1e-4||rear>260)throw new RangeError(`Lead${index} at${progress}: prepared length exceeds the slack workspace (${rear})`);
 const curve=skeleton(index,rear);curve.add(ending);
 return{pin,plug,rotation,length:r.length,curve,slackRear:rear,phase:progress<.42?'Feed the inverted plug through its bore':progress<.75?'Carry the connector above the boards':progress<.85?'Turn the open mouth toward the header':'Seat the plug on '+l.pin};
}
export const motionMotorWireParts=motionMotorLinks.flatMap(l=>[
 {id:`motion-motor-wire-${l.id}-wire`,label:`${l.pin} → ${l.side<0?'left':'right'} motor ${l.terminal+1} · insulated lead`,description:`A dedicated prepared lead joins this motor terminal to driver ${l.pin}. Its colour identifies this conductor, not permanent positive/ground polarity: the H-bridge reverses the pair. The fixed solder end, individual chassis bore and slack loop remain visible during fitting.`},
 {id:`motion-motor-wire-${l.id}-joint`,label:`${l.side<0?'Left':'Right'} motor ${l.terminal+1} · prepared joint`,description:'The supplied soldered joint remains fixed on the actual rear metal terminal. The short exposed core ends where the insulation starts. Students fit the prepared connector with all three sources off; they do not solder a live motor.'},
 {id:`motion-motor-wire-${l.id}-plug`,label:`TB6612 ${l.pin} · female connector`,description:`The open 2.45 mm housing feeds through its own 4.2 mm chassis bore. Its two spring contacts seat around the actual ${l.pin} output pin. The housing turns above the boards before descending; the wire pays out from below without changing its prepared length.`},
]);
