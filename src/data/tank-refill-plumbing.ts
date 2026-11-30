import {CurvePath,LineCurve3,QuadraticBezierCurve3,Vector3} from 'three';
import {refillPump} from './tank-refill-pump';
export type RefillPoint=readonly[number,number,number];
export const refillTube={outer:2.5,inner:1.75,bendCutback:12};
export const refillIntake:RefillPoint=[-70,16,0],refillOutlet:RefillPoint=[70,90,0];
export function refillTubePort(side:-1|1):RefillPoint{return[refillPump[0]+side*17,refillPump[1]-42,refillPump[2]];}
export function refillHosePath(side:-1|1,endLift=0){
 if((side!==-1&&side!==1)||!Number.isFinite(endLift)||endLift<0||endLift>(side<0?100:30))throw new RangeError('Invalid hose placement');
 const make=(height:number)=>{const start=refillTubePort(side),end=side<0?refillIntake:refillOutlet,tip:RefillPoint=[end[0],end[1]+endLift,end[2]],points:RefillPoint[]=[start,[side*17,14,refillPump[2]],[side*32,14,30],[side*32,height,30],[side*70,height,30],[side*70,height,0],tip],p=points.map(x=>new Vector3(...x)),path=new CurvePath<Vector3>();let last=p[0];for(let i=1;i<p.length-1;i++){const corner=p[i],before=p[i-1],after=p[i+1],cut=Math.min(refillTube.bendCutback,corner.distanceTo(before)/2,corner.distanceTo(after)/2),a=corner.clone().add(before.clone().sub(corner).normalize().multiplyScalar(cut)),b=corner.clone().add(after.clone().sub(corner).normalize().multiplyScalar(cut));path.add(new LineCurve3(last,a));path.add(new QuadraticBezierCurve3(a,corner,b));last=b;}path.add(new LineCurve3(last,p.at(-1)!));return path;};
 if(endLift===0)return make(120);
 const nominal=refillHosePath(side).getLength();let low=120,high=240;for(let i=0;i<28;i++){const middle=(low+high)/2;if(make(middle).getLength()<nominal)low=middle;else high=middle;}return make((low+high)/2);
}

export const refillHosePaths=[refillHosePath(-1),refillHosePath(1)];
export const refillPlumbingParts=[
 {id:'refill-intake-hose',label:'Continuous supply intake hose',description:'The 5 mm outer / 3.5 mm inner tube continues from the pump, bends over the rim and ends below the reserve mark.',connection:'The open intake is above the tank floor and remains submerged when the reserve sensor first goes dry.'},
 {id:'refill-outlet-hose',label:'Continuous receiving outlet hose',description:'The same silicone bore continues from the pump outlet and ends above the receiving tank.',connection:'The outlet points down with a 17.6 mm air gap above the highest illustrated water surface, and 5 mm above the rim.'},
 ...(['source','target'] as const).map(role=>({id:'refill-'+role+'-tube-guide',label:(role==='source'?'Supply':'Receiving')+' rim saddle and tube guide',description:'The prepared saddle rests on the rim and its bored guide keeps the tube centred. It guides the hose without closing its bore.',connection:'The vertical tube passes through a 5.3 mm guide bore; the nominal hose OD is 5 mm.'})),
];
