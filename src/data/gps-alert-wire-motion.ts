import {CatmullRomCurve3,Vector3} from 'three';
import {gpsWires} from './gps-alert-bench';
function path(index:number,lift:number,height:number){
 const w=gpsWires[index],a=new Vector3(w.from[0],w.from[1]+9,w.from[2]),b=new Vector3(w.to[0],w.to[1]+(w.femaleEnd?6:9)+lift,w.to[2]);
 const curve=new CatmullRomCurve3([a,new Vector3(a.x,height,a.z),new Vector3((a.x+b.x)/2,height+5,(a.z+b.z)/2),new Vector3(b.x,height,b.z),b],false,'centripetal');curve.arcLengthDivisions=120;return curve;
}
export const gpsWireLengths=gpsWires.map((w,index)=>path(index,0,Math.max(w.from[1]+9,w.to[1]+(w.femaleEnd?6:9)+24)+12+index*2).getLength());
/** The prepared Uno end stays fixed. A slack arch preserves each authored cut length. */
export function gpsWireCurve(index:number,lift:number){
 if(!Number.isInteger(index)||index<0||index>=gpsWires.length||!Number.isFinite(lift)||lift<0||lift>24)throw new RangeError('Unknown GPS wire or withdrawal');
 const w=gpsWires[index],target=gpsWireLengths[index];let lo=Math.max(w.from[1]+9,w.to[1]+(w.femaleEnd?6:9)+lift)+1,hi=lo+160;
 if(path(index,lift,lo).getLength()>target)throw new RangeError('Insufficient GPS wire slack');
 for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(path(index,lift,mid).getLength()<target)lo=mid;else hi=mid;}
 return path(index,lift,(lo+hi)/2);
}
