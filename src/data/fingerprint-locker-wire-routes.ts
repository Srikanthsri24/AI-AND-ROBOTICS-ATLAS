import {CurvePath,LineCurve3,QuadraticBezierCurve3,CubicBezierCurve3,Vector3} from 'three';
import {lockerWires,lockerAllWireIds,lockerPortAt,type LockerWireId,type LockerWireMotion} from './fingerprint-locker-wiring';
import type {LockerPoint as P} from './fingerprint-locker-mechanics';
function rounded(ps:Vector3[]){const c=new CurvePath<Vector3>();let cursor=ps[0];for(let i=1;i<ps.length-1;i++){const p=ps[i],a=ps[i-1],b=ps[i+1],trim=Math.min(7,p.distanceTo(a)*.3,p.distanceTo(b)*.3),entry=p.clone().addScaledVector(a.clone().sub(p).normalize(),trim),exit=p.clone().addScaledVector(b.clone().sub(p).normalize(),trim);if(cursor.distanceTo(entry)>1e-8)c.add(new LineCurve3(cursor,entry));c.add(new QuadraticBezierCurve3(entry,p,exit));cursor=exit;}if(cursor.distanceTo(ps.at(-1)!)>1e-8)c.add(new LineCurve3(cursor,ps.at(-1)!));return c;}
function route(id:LockerWireId,m:LockerWireMotion,slack:number){const w=lockerWires.find(w=>w.id===id);if(!w)throw new RangeError('Locker route is not authored for '+id);const a=lockerPortAt(w.from,m.from),b=lockerPortAt(w.to,m.to);if(id==='common-reference'){const mid=new Vector3((a.x+b.x)/2+10,Math.max(a.y,b.y)+slack+12,(a.z+b.z)/2),c=new CurvePath<Vector3>();c.add(new CubicBezierCurve3(a,a.clone().add(new Vector3(0,slack+12,0)),mid.clone().add(new Vector3(0,0,-6)),mid));c.add(new CubicBezierCurve3(mid,mid.clone().add(new Vector3(0,0,6)),b.clone().add(new Vector3(0,slack+12,0)),b));return c;}const f=a.clone().addScaledVector(new Vector3(...w.from.axis),8),t=b.clone().addScaledVector(new Vector3(...w.to.axis),8);if(id==='supply-return')f.add(new Vector3(0,0,4));const h=Math.max(id==='logic-feed'?44:id==='ground-feed'?32:id==='supply-positive'?65:27,a.y+16,b.y+16);let middle:P[];
 switch(id){
 case'logic-feed':middle=[[a.x,h,a.z],[172-slack,h,a.z],[172-slack,h,b.z],[b.x,h,b.z]];break;
 case'ground-feed':middle=[[a.x,h,a.z],[250+slack,h,a.z],[250+slack,h,b.z],[b.x,h,b.z]];break;
 case'supply-positive':middle=[[a.x,h,f.z],[330,h,f.z],[330,h,220+slack],[175,h,220+slack],[175,h,b.z],[b.x,h,b.z]];break;
 case'supply-return':middle=[[a.x,h,f.z],[320,h,f.z],[320,h,210+slack],[250,h,210+slack],[250,h,b.z],[b.x,h,b.z]];break;
 default:{
 const reader=['reader-vcc','reader-ground','reader-tx','reader-rx'].indexOf(id),servo=['servo-ground','servo-vcc','servo-signal'].indexOf(id),contact=['contact-signal','contact-ground'].indexOf(id);let low:number,lift:number,z:number,high:number,front:number,approach:number;
 if(reader>=0){low=3+reader*2.5;lift=113+reader*2.54;z=110;high=75+reader*4;front=160+reader*8;approach=reader<2?170:260;}
 else if(servo>=0){low=[6,4.5,3][servo];lift=180+servo*2.54;z=40;high=95+servo*4;front=145+servo*8;approach=servo===2?180:250;}
 else if(contact>=0){low=4-contact*1.5;lift=126+contact*2.54;z=100;high=111+contact*4;front=140+contact*8;approach=contact?165:275;}
 else throw new RangeError('Unknown locker route');
 if(contact>=0){middle=[[a.x,high,a.z],[a.x,high,front+slack],[approach,high,front+slack],[approach,high,b.z],[b.x,high,b.z]];break;}
 middle=[[a.x,low,f.z],[lift,low,z],[lift,high,z],[lift,high,front+slack],[approach,high,front+slack],[approach,high,b.z],[b.x,high,b.z]];break;}

 }return rounded([a,f,...middle.map(p=>new Vector3(...p)),t,b].filter((p,i,all)=>!i||p.distanceTo(all[i-1])>1e-8));}
export const lockerWireLengths=Object.fromEntries(lockerAllWireIds.map(id=>{let max=0;for(const from of[0,12])for(const to of[0,12])max=Math.max(max,route(id,{from,to},id==='common-reference'?30:0).getLength());return[id,Math.ceil((max+18)/5)*5];})) as Partial<Record<LockerWireId,number>>;
export function lockerWireCurve(id:LockerWireId,m:LockerWireMotion={from:0,to:0}){const length=lockerWireLengths[id];if(!length)throw new RangeError('No physical route for '+id);let lo=0,hi=250;if(route(id,m,lo).getLength()>length||route(id,m,hi).getLength()<length)throw new RangeError('Locker service length cannot reach');for(let n=0;n<28;n++){const mid=(lo+hi)/2;if(route(id,m,mid).getLength()<length)lo=mid;else hi=mid;}return route(id,m,(lo+hi)/2);}
