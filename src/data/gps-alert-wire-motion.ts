import {CurvePath,LineCurve3,QuadraticBezierCurve3,Vector3} from 'three';
import {gpsWires} from './gps-alert-bench';
function path(index:number,lift:number,height:number){
 const w=gpsWires[index],a=new Vector3(w.from[0],w.from[1]+9,w.from[2]),b=new Vector3(w.to[0],w.to[1]+(w.femaleEnd?6:9)+lift,w.to[2]),lane=index<4?-140-index*6:index%2===0?-24-(index-4)*4:24+(index-5)*4;
 const p=index<4?[a,new Vector3(a.x,height,a.z),new Vector3(a.x,height,-65),new Vector3(-170+index*6,height,-65),new Vector3(-170+index*6,height,lane),new Vector3(b.x,height,lane),new Vector3(b.x,height,b.z),b]:[a,new Vector3(a.x,height,a.z),new Vector3(a.x,height,lane),new Vector3(b.x,height,lane),new Vector3(b.x,height,b.z),b],curve=new CurvePath<Vector3>();let last=p[0];
 for(let i=1;i<p.length-1;i++){const before=p[i-1],corner=p[i],after=p[i+1],radius=Math.min(8,corner.distanceTo(before)/3,corner.distanceTo(after)/3),start=corner.clone().add(before.clone().sub(corner).normalize().multiplyScalar(radius)),end=corner.clone().add(after.clone().sub(corner).normalize().multiplyScalar(radius));curve.add(new LineCurve3(last,start));curve.add(new QuadraticBezierCurve3(start,corner,end));last=end;}
 curve.add(new LineCurve3(last,p.at(-1)!));return curve;
}
export const gpsWireLengths=gpsWires.map((_,index)=>path(index,0,(index<4?70:110)+(index%4)*8).getLength());
/** The prepared Uno end stays fixed. A slack arch preserves each authored cut length. */
export function gpsWireCurve(index:number,lift:number){
 if(!Number.isInteger(index)||index<0||index>=gpsWires.length||!Number.isFinite(lift)||lift<0||lift>12)throw new RangeError('Unknown GPS wire or withdrawal');
 const w=gpsWires[index],target=gpsWireLengths[index];let lo=Math.max(w.from[1]+9,w.to[1]+(w.femaleEnd?6:9)+lift)+1,hi=lo+160;
 if(path(index,lift,lo).getLength()>target)throw new RangeError('Insufficient GPS wire slack');
 for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(path(index,lift,mid).getLength()<target)lo=mid;else hi=mid;}
 return path(index,lift,(lo+hi)/2);
}
