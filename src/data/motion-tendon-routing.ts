import {CurvePath,LineCurve3,Vector3} from 'three';
import {motionJawPose,motionJawEyelet,motionJawGuide,type MotionPoint} from './motion-pick-mechanism';
export const motionReelAnchorX=5.2;
export function motionTendonRoute(side:-1|1,jaw=70):MotionPoint[]{
 const j=motionJawPose(jaw),eye=motionJawEyelet(side,j.theta),g=motionJawGuide(side),stop:MotionPoint=[eye[0]+side*.3*Math.cos(j.theta),eye[1],eye[2]-.3*Math.sin(j.theta)],points:MotionPoint[]=[stop,eye,g,...(side>0?[[-6,g[1],-32] as MotionPoint]:[]),[-6,g[1],-8]];
 for(let n=1;n<=100;n++){const a=Math.PI-(Math.PI+j.turn)*n/100;points.push([6*Math.cos(a),g[1],-8+6*Math.sin(a)]);}
 points.push([motionReelAnchorX*Math.cos(j.turn),g[1],-8-motionReelAnchorX*Math.sin(j.turn)]);return points;
}
export function motionPolylineLength(points:readonly MotionPoint[]){return points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(...p.map((v,k)=>v-points[i][k])),0);}
export function motionPolylineCurve(points:readonly MotionPoint[]){const curve=new CurvePath<Vector3>();for(let n=1;n<points.length;n++)if(new Vector3(...points[n]).distanceToSquared(new Vector3(...points[n-1]))>1e-14)curve.add(new LineCurve3(new Vector3(...points[n-1]),new Vector3(...points[n])));return curve;}
/** Guided laying preview: released cord + visible reserve retain the same cut length.
 * The instructor feeds and handles the free end; this is not a contact/rope solver. */
export function motionTendonFeed(side:-1|1,progress:number){
 if(!Number.isFinite(progress)||progress<0||progress>1)throw RangeError('Cord feed must be 0–1');const full=motionTendonRoute(side),length=motionPolylineLength(full),target=length*progress,prefix:MotionPoint[]=[full[0]];let used=0;
 for(let i=1;i<full.length;i++){const a=full[i-1],b=full[i],span=Math.hypot(...b.map((v,k)=>v-a[k]));if(used+span<=target+1e-12){prefix.push(b);used+=span;}else{const t=(target-used)/span;prefix.push(a.map((v,k)=>v+(b[k]-v)*t) as unknown as MotionPoint);break;}}
 const remaining=length-target,start=full[0],unit:MotionPoint[]=Array.from({length:65},(_,n)=>{const a=n*Math.PI/64;return[side*Math.sin(a),1-Math.cos(a),0];}),scale=remaining/motionPolylineLength(unit),reserve=remaining>1e-8?unit.map(p=>p.map((v,k)=>start[k]+v*scale) as unknown as MotionPoint).reverse():[start];
 const points=[...reserve,...prefix.slice(1)];return{points,curve:motionPolylineCurve(points),tip:prefix[prefix.length-1],length,released:target,reserve:remaining};
}
export function motionReturnPose(side:-1|1,jaw=70,progress=1){
 if(!Number.isFinite(progress)||progress<0||progress>1)throw RangeError('Band fitting must be 0–1');const theta=motionJawPose(jaw).theta,fixed:MotionPoint=[side*40,9.3,-12],moving:MotionPoint=[side*36-5*Math.sin(side*theta),9.3,-20-5*Math.cos(theta)],p=progress*progress*(3-2*progress),height=p<.6?16-(16-9.4)*p/.6:9.4-.1*(p-.6)/.4,radius=p<.6?1.2:1.2-.45*(p-.6)/.4,dx=moving[0]-fixed[0],dz=moving[2]-fixed[2],angle=Math.atan2(dz,dx),points:MotionPoint[]=[];
 for(let n=0;n<=40;n++){const a=angle+Math.PI/2+n*Math.PI/40;points.push([fixed[0]+radius*Math.cos(a),height,fixed[2]+radius*Math.sin(a)]);}for(let n=0;n<=40;n++){const a=angle-Math.PI/2+n*Math.PI/40;points.push([moving[0]+radius*Math.cos(a),height,moving[2]+radius*Math.sin(a)]);}points.push(points[0]);return{fixed,moving,height,radius,points,curve:motionPolylineCurve(points)};
}
