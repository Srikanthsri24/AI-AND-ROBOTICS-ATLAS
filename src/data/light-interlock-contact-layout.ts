import {Curve, CurvePath, LineCurve3, CubicBezierCurve3, Vector3} from 'three';
import {interlockContactThread, interlockContactCoil, type InterlockContactId} from './light-interlock-contact-thread';
import {interlockWireCurve, interlockWireLengths} from './light-interlock-wire-routes';

/** Arc-length window on an already authored path. Endpoints remain exact. */
class WindowCurve extends Curve<Vector3> {
  constructor(readonly source: Curve<Vector3>, readonly start: number, readonly end: number) {super(); this.arcLengthDivisions=2048;}
  getPoint(t:number,target=new Vector3()){return this.source.getPointAt(this.start+(this.end-this.start)*t,target);}
}
class BlendCurve extends Curve<Vector3> {
  constructor(readonly a:Curve<Vector3>,readonly b:Curve<Vector3>,readonly mix:number){super();this.arcLengthDivisions=2048;}
  getPoint(t:number,target=new Vector3()){return this.a.getPointAt(t,target).lerp(this.b.getPointAt(t),this.mix);}
}
const ease=(t:number)=>t*t*(3-2*t);
function coilInside(id:InterlockContactId,turns:number,hole:Vector3,settle=0){
  const pose=interlockContactCoil(id,turns),c=new CurvePath<Vector3>();c.arcLengthDivisions=2048;
  const original=pose.curve.curves[1],sign=id==='contact-signal'?1:-1,start=original.getPoint(0),end=original.getPoint(1),entry=new CurvePath<Vector3>();
  entry.add(new LineCurve3(start,new Vector3(sign*90,68,65)));
  entry.add(new LineCurve3(new Vector3(sign*90,68,65),new Vector3(sign*90,18,17)));
  entry.add(new CubicBezierCurve3(new Vector3(sign*90,18,17),new Vector3(sign*90,10.05,17),new Vector3(sign*82,10.05,17),end));
  c.add(pose.curve.curves[0]);c.add(settle===0?original:settle===1?entry:new BlendCurve(original,entry,settle));
  for(const segment of pose.curve.curves.slice(2,-1))c.add(segment);
  c.add(new LineCurve3(pose.curve.curves.at(-1)!.getPoint(0),hole));return c;
}
const cache=new Map<InterlockContactId,ReturnType<typeof prepare>>();
function prepare(id:InterlockContactId){
  const length=interlockWireLengths[id],final=interlockWireCurve(id,{from:0,to:12}),sign=id==='contact-signal'?1:-1,hole=new Vector3(sign*18,60,75);
  let before=0,split=-1;
  for(const c of final.curves){const a=c.getPoint(0),b=c.getPoint(1);if(c instanceof LineCurve3&&Math.abs(a.x-hole.x)<1e-8&&Math.abs(b.x-hole.x)<1e-8&&Math.abs(a.y-60)<1e-8&&a.z<=75&&b.z>=75){split=(before+75-a.z)/final.getLength();break;}before+=c.getLength();}
  if(split<0)throw new Error('Contact route must cross its wall passage axially');
  const inside=new WindowCurve(final,0,split),outside=new WindowCurve(final,split,1),thread=interlockContactThread(id,1,length),initialOutside=new LineCurve3(hole,thread.root);
  return{length,final,inside,outside,initialOutside,hole,thread,outsideLength:outside.getLength()};
}
/** Feed cable onto its final outside service route. The plug follows that route,
 * rather than cutting across the enclosure. The remaining interior coil relaxes
 * continuously to the final rim route while preserving the prepared length.
 * This is authored teaching geometry, not cable-stiffness simulation. */
export function interlockContactLayout(id:InterlockContactId,progress:number){
  if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Bounded cable layout progress required');
  let p=cache.get(id);if(!p){p=prepare(id);cache.set(id,p);}
  if(progress===0)return{curve:p.thread.curve,root:p.thread.root,axis:p.thread.axis,stored:1};
  if(progress===1)return{curve:p.final,root:p.final.getPoint(1),axis:new Vector3(0,1,0),stored:0};
  // First settle the 13 mm emerging tail onto the start of the outside route.
  // Thereafter the tip advances along the existing collision-checked route.
  const settle=Math.min(1,progress/.12),feed=ease(Math.max(0,(progress-.12)/.88)),prefixLength=13+(p.outsideLength-13)*feed,prefix=new WindowCurve(p.outside,0,prefixLength/p.outsideLength),outside=settle<1?new BlendCurve(p.initialOutside,prefix,ease(settle)):prefix,required=p.length-outside.getLength();
  // A continuous homotopy removes stored interior length. Search for the actual
  // curve length, rather than scaling a cable or changing its prepared length.
  const minimum=coilInside(id,.4,p.hole,ease(settle));
  const interior=(turns:number)=>turns>=.4?coilInside(id,turns,p.hole,ease(settle)):new BlendCurve(p!.inside,minimum,turns/.4);
  let low=0,high=Math.min(6,p.thread.turns+.02),loLength=interior(low).getLength(),hiLength=interior(high).getLength(),stored=high,inside:Curve<Vector3>=interior(high);
  if(required<loLength-1e-4||required>hiLength+1e-4)throw new RangeError('Stored contact cable cannot reach the layout checkpoint');
  for(let i=0;i<36;i++){
    const fraction=(required-loLength)/(hiLength-loLength),mid=low+(high-low)*Math.max(.02,Math.min(.98,fraction));
    inside=interior(mid);stored=mid;const measured=inside.getLength();if(Math.abs(measured-required)<1e-6)break;
    if(measured<required){low=mid;loLength=measured;}else{high=mid;hiLength=measured;}
  }
  const curve=new CurvePath<Vector3>();curve.arcLengthDivisions=2048;curve.add(inside);curve.add(outside);
  const root=outside.getPoint(1),axis=outside.getTangent(1).negate();
  return{curve,root,axis,stored};
}
