import{CubicBezierCurve3,CurvePath,Vector3}from'three';
export type CablePoint=readonly[number,number,number];
const vector=(p:CablePoint)=>new Vector3(...p);
/** Prepared jumper reference: fixed centreline length, with slack taken up by the free arch.
 * This is geometric assembly guidance, not a cable dynamics or gravity simulation. */
export function classroomCable(a:CablePoint,b:CablePoint,lengthMm:number,sensor=false){
 const start=vector(a),end=vector(b),path=new CurvePath<Vector3>();
 let archStart=start;
 if(sensor){
  archStart=start.clone().add(new Vector3(0,-4.5,20));
  path.add(new CubicBezierCurve3(start,start.clone().add(new Vector3(0,-8,0)),archStart.clone().add(new Vector3(0,-8,0)),archStart));
 }
 const leadLength=sensor?path.getLength():0,ceiling=Math.max(archStart.y,end.y);
 const arch=(height:number)=>new CubicBezierCurve3(archStart,new Vector3(archStart.x,ceiling+height,archStart.z),new Vector3(end.x,ceiling+height,end.z),end);
 let low=2,high=Math.max(20,lengthMm);
 if(arch(low).getLength()+leadLength>lengthMm)throw new RangeError('Jumper is too short for these endpoints');
 for(let i=0;i<26;i++){const mid=(low+high)/2;if(arch(mid).getLength()+leadLength<lengthMm)low=mid;else high=mid;}
 path.add(arch((low+high)/2));return path;
}
/** One authored physical jumper length for every stage, with an optional routing allowance. */
export function classroomCableLength(a:CablePoint,b:CablePoint,sensor=false,extraSlackMm=0){
 // A generous prepared length clears the staged 70 mm male lift and 8 mm female travel.
 // These are authored kit leads, not a stock manufacturer's length claim.
 return Math.ceil((vector(a).distanceTo(vector(b))+(sensor?120:130)+extraSlackMm)/10)*10;
}
