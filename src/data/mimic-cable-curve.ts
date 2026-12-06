import {CurvePath,LineCurve3,QuadraticBezierCurve3,Vector3} from 'three';
import type {MimicPoint} from './mimic-hand-mechanics';

/** Fillet only inside each route's corner triangle: no spline overshoot. */
export function mimicCableCurve(points:readonly MimicPoint[],radius=3){
 if(points.length<2||!Number.isFinite(radius)||radius<=0||points.some(p=>p.some(v=>!Number.isFinite(v))))throw new RangeError('A cable needs finite points and a positive bend radius');
 const path=new CurvePath<Vector3>(),p=points.map(v=>new Vector3(...v));let cursor=p[0];
 for(let i=1;i<p.length-1;i++){
  const before=p[i-1],corner=p[i],after=p[i+1],incoming=corner.distanceTo(before),outgoing=corner.distanceTo(after);
  if(incoming<1e-7||outgoing<1e-7)throw new RangeError('Repeated cable vertex');
  const cut=Math.min(radius,incoming*.35,outgoing*.35),entry=corner.clone().add(before.clone().sub(corner).normalize().multiplyScalar(cut)),exit=corner.clone().add(after.clone().sub(corner).normalize().multiplyScalar(cut));
  if(cursor.distanceTo(entry)>1e-8)path.add(new LineCurve3(cursor,entry));
  path.add(new QuadraticBezierCurve3(entry,corner,exit));cursor=exit;
 }
 if(cursor.distanceTo(p.at(-1)!)<1e-7)throw new RangeError('Cable has no final segment');
 path.add(new LineCurve3(cursor,p.at(-1)!));return path;
}
