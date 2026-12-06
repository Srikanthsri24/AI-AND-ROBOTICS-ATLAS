import {CatmullRomCurve3,Curve,Vector3} from 'three';
export type SlackCapsule={a:Vector3;b:Vector3;clearance:number};
export type SlackClearanceResult={curve:Curve<Vector3>;active:boolean;maximumShift:number};
const smooth=(t:number)=>{const v=Math.max(0,Math.min(1,t));return v*v*(3-2*v);};
/** Quasi-static authored slack routing, not a material/force simulation. The
 * end approaches remain untouched. A consistent side preference avoids choosing
 * opposite sides of a loom as a joint crosses a near-contact pose. */
export function clearSlackCurve(base:Curve<Vector3>,capsules:readonly SlackCapsule[]):SlackClearanceResult{
 const length=base.getLength(),steps=Math.max(64,Math.min(256,Math.ceil(length/3))),rest=base.getSpacedPoints(steps),points=rest.map(p=>p.clone()),grid=new Map<string,number[]>(),cell=16,preference=new Vector3(1,-.4,.2).normalize();
 for(let i=0;i<capsules.length;i++){const c=capsules[i],r=2*c.clearance,lo=c.a.clone().min(c.b).addScalar(-r),hi=c.a.clone().max(c.b).addScalar(r);for(let x=Math.floor(lo.x/cell);x<=Math.floor(hi.x/cell);x++)for(let y=Math.floor(lo.y/cell);y<=Math.floor(hi.y/cell);y++)for(let z=Math.floor(lo.z/cell);z<=Math.floor(hi.z/cell);z++){const key=x+','+y+','+z,list=grid.get(key)??[];list.push(i);grid.set(key,list);}}
 const candidates=(p:Vector3)=>grid.get(Math.floor(p.x/cell)+','+Math.floor(p.y/cell)+','+Math.floor(p.z/cell))??[];
 let influenced=false;for(let i=1;i<steps;i++){const p=points[i];for(const j of candidates(p)){const c=capsules[j],v=c.b.clone().sub(c.a),n=v.lengthSq(),t=n?Math.max(0,Math.min(1,p.clone().sub(c.a).dot(v)/n)):0;if(p.distanceToSquared(c.a.clone().addScaledVector(v,t))<4*c.clearance*c.clearance){influenced=true;break;}}if(influenced)break;}
 if(!influenced)return{curve:base,active:false,maximumShift:0};
 const weights=points.map((_,i)=>smooth((length*i/steps-20)/18)*smooth((length*(1-i/steps)-14)/18));
 const v=new Vector3(),closest=new Vector3(),delta=new Vector3(),side=new Vector3(),d=new Vector3();
 for(let iteration=0;iteration<24;iteration++){
  const previous=points.map(p=>p.clone());
  for(let i=1;i<steps;i++){const weight=weights[i];if(!weight)continue;d.copy(previous[i-1]).sub(rest[i-1]).add(previous[i+1]).sub(rest[i+1]).multiplyScalar(.5);const goal=rest[i].clone().add(d);points[i].lerp(goal,.28*weight);if(iteration<16)points[i].lerp(rest[i],.015*weight);}
  for(let i=1;i<steps;i++){const p=points[i],weight=weights[i];if(!weight)continue;
   for(const j of candidates(p)){const c=capsules[j];v.copy(c.b).sub(c.a);const vv=v.lengthSq(),t=vv?Math.max(0,Math.min(1,delta.copy(p).sub(c.a).dot(v)/vv)):0;closest.copy(c.a).addScaledVector(v,t);delta.copy(p).sub(closest);const distance=delta.length(),r=c.clearance;if(distance>=2*r)continue;
    if(iteration<16){side.copy(preference);if(vv)side.addScaledVector(v,-side.dot(v)/vv);if(side.lengthSq()<1e-8){side.set(0,1,0);if(vv)side.addScaledVector(v,-side.dot(v)/vv);}side.normalize();const signed=delta.dot(side),other=Math.max(0,delta.lengthSq()-signed*signed);if(other<r*r){const needed=Math.sqrt(r*r-other)-signed;if(needed>0)p.addScaledVector(side,Math.min(needed,2*r)*smooth((2*r-distance)/r)*weight);}}
    else if(distance<r){if(distance>1e-8)delta.multiplyScalar(1/distance);else delta.copy(preference);p.addScaledVector(delta,(r-distance)*weight);}
   }
   // The free loom stays above the fixture surface; this does not model gravity.
   p.y=Math.max(p.y,3.2);
  }
 }
 // Correct the rendered interpolation as well as its nodes. Apply each
 // correction to a short neighborhood so a single point cannot form a kink.
 for(let pass=0;pass<32;pass++){
  const fitted=new CatmullRomCurve3(points,false,'centripetal'),corrections=points.map(()=>new Vector3());let penetrated=false;
  for(let i=0;i<steps;i++){
   const samples=Math.max(4,Math.min(128,Math.ceil(Math.max(points[i].distanceTo(points[i+1]),i?points[i-1].distanceTo(points[i]):0,i+2<points.length?points[i+1].distanceTo(points[i+2]):0))));
   for(let sample=1;sample<samples;sample++){const fraction=sample/samples;
   const at=(i+fraction)/steps,p=fitted.getPoint(at),push=new Vector3();
   for(const j of candidates(p)){const c=capsules[j];v.copy(c.b).sub(c.a);const vv=v.lengthSq(),t=vv?Math.max(0,Math.min(1,delta.copy(p).sub(c.a).dot(v)/vv)):0;closest.copy(c.a).addScaledVector(v,t);delta.copy(p).sub(closest);const distance=delta.length(),radius=c.clearance+.6;if(distance>=radius)continue;
    // All interpolation corrections use one world direction. Per-obstacle
    // perpendicular directions can push adjacent samples back into one another.
    const distanceAlong=(travel:number)=>{const q=p.clone().addScaledVector(preference,travel),u=vv?Math.max(0,Math.min(1,q.clone().sub(c.a).dot(v)/vv)):0;return q.distanceTo(c.a.clone().addScaledVector(v,u));};
    let low=0,high=radius*2;for(let n=0;n<12&&distanceAlong(high)<radius;n++)high*=2;
    for(let n=0;n<20;n++){const mid=(low+high)/2;if(distanceAlong(mid)<radius)low=mid;else high=mid;}
    const candidate=preference.clone().multiplyScalar(high);if(candidate.lengthSq()>push.lengthSq())push.copy(candidate);
   }
   if(push.lengthSq()<1e-8)continue;penetrated=true;
   for(let k=Math.max(1,i-4);k<=Math.min(steps-1,i+5);k++){const influence=Math.max(0,1-Math.abs(k-i-fraction)/6),correction=push.clone().multiplyScalar(influence*weights[k]);if(correction.lengthSq()>corrections[k].lengthSq())corrections[k].copy(correction);}
  }
  }
  if(!penetrated)break;
  for(let i=1;i<steps;i++)points[i].add(corrections[i]);
 }
 const maximumShift=Math.max(...points.map((p,i)=>p.distanceTo(rest[i])));if(maximumShift<1e-7)return{curve:base,active:false,maximumShift:0};
 const curve=new CatmullRomCurve3(points,false,'centripetal');curve.arcLengthDivisions=1024;const tangent=curve.getTangent.bind(curve);curve.getTangent=(t:number,target=new Vector3())=>t<=0?base.getTangentAt(0,target):t>=1?base.getTangentAt(1,target):tangent(t,target);
 return{curve,active:true,maximumShift};
}
export function slackCapsules(curve:Curve<Vector3>,clearance:number,spacing=1.5):SlackCapsule[]{const points=curve.getSpacedPoints(Math.max(2,Math.ceil(curve.getLength()/spacing)));return points.slice(1).map((b,i)=>({a:points[i],b,clearance}));}
