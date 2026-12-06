import {RaArmRibbonFrame} from './rover-arm-ribbon';
import {Matrix4,Vector3,CatmullRomCurve3,Curve,CurvePath,LineCurve3,CubicBezierCurve3,QuadraticBezierCurve3} from 'three';
import {raArmDimensions as D,raArmJoints} from './rover-arm-mechanics';
import {raArmPcaAt} from './rover-arm-electronics';
import {bleArmServoTerminal,bleArmPowerLever,type BleArmPower,type BleArmPowerTerminal} from './ble-arm-power';
export type HarnessRow='ground'|'power'|'signal';
export const bleArmHarnessRows=[{id:'ground',label:'Brown return',colour:'#745244',row:-1},{id:'power',label:'Red motor supply',colour:'#c45e61',row:0},{id:'signal',label:'Orange pulse command',colour:'#c59b58',row:1}] as const;
export const bleArmFactoryLength=320,bleArmExtensionLength=2500;
export const bleArmHarnessRadius=.45;
export type BleArmHarness={female:number[];male:number[];ends:Record<HarnessRow,number[]>};
export const bleArmHarnessInitial=():BleArmHarness=>({female:Array(6).fill(0),male:Array(6).fill(0),ends:{ground:Array(6).fill(0),power:Array(6).fill(0),signal:Array(6).fill(0)}});
const T=(x:number,y:number,z:number)=>new Matrix4().makeTranslation(x,y,z),RY=(a:number)=>new Matrix4().makeRotationY(a),RZ=(a:number)=>new Matrix4().makeRotationZ(a),RX=()=>new Matrix4().makeRotationX(Math.PI/2);
/** The exact assembled hierarchy used by RoverArmMechanics. Case frames exclude
 * their own output rotation: only upstream joints move a fixed servo case. */
export function bleArmServoFrames(a:readonly number[]){
 if(a.length!==6||a.some(v=>!Number.isFinite(v)))throw new RangeError('Six finite arm angles required');
 const base=T(0,48,0),shoulder=base.clone().multiply(RY(a[0])).multiply(T(0,D.shoulderHeight-48,0)),elbow=shoulder.clone().multiply(RZ(a[1])).multiply(T(0,D.upperLink,D.jointStack)),pitch=elbow.clone().multiply(RZ(a[2])).multiply(T(0,D.forearm,D.jointStack)),roll=pitch.clone().multiply(RZ(a[3])).multiply(T(0,D.wrist,D.rollOffset)),grip=roll.clone().multiply(RY(a[4])).multiply(T(0,D.palm,0));
 return[base,shoulder.clone().multiply(RX()),elbow.clone().multiply(RX()),pitch.clone().multiply(RX()),roll,grip];
}
export const bleArmCouplers=raArmJoints.map((j,ch)=>({channel:ch,label:j.label,rearX:100,z:ch===3?60:ch>=4?-60:8,y:ch===5?-125:ch===4?-60:-35.4,sign:ch===0?1:-1}));
const rowIndex=(row:HarnessRow)=>{const i=bleArmHarnessRows.findIndex(r=>r.id===row);if(i<0)throw new RangeError('Unknown servo conductor');return i;};
const checkTravel=(value:number)=>{if(!Number.isFinite(value)||value<0||value>12)throw new RangeError('Use 0–12 mm connector travel');};
const checkChannel=(ch:number)=>{if(!Number.isInteger(ch)||ch<0||ch>5)throw new RangeError('Unknown servo channel');};
export type BleArmHarnessTerminal=Omit<BleArmPowerTerminal,'kind'>&{kind:'clamp'|'socket'};
export function bleArmHarnessTerminal(ch:number,row:HarnessRow):BleArmHarnessTerminal{
 checkChannel(ch);rowIndex(row);if(row!=='signal')return{...bleArmServoTerminal(ch,row==='power'),kind:'clamp'};return{label:'PCA channel '+ch+' signal',kind:'socket',at:[raArmPcaAt[0]-23+ch*2.54,raArmPcaAt[1]+6,raArmPcaAt[2]+3],out:[0,1,0]};
}
export function bleArmHarnessMove(s:BleArmHarness,power:BleArmPower,ch:number,part:'female'|'male'|HarnessRow,value:number,powered=false):BleArmHarness{
 checkChannel(ch);if(powered)throw new Error('Switch the USB host and servo source off before changing a servo lead');if(!Number.isFinite(value)||value<0||value>12)throw new RangeError('Use 0–12 mm connector travel');
 if(part==='female'||part==='male'){const fit=[...s[part]];fit[ch]=value;return{...s,[part]:fit};}rowIndex(part);
 if(part!=='signal'){const t=bleArmHarnessTerminal(ch,part);if(power.levers[t.bank!][t.port!]!==1)throw new Error('Open the matching servo power/return lever fully first');}
 const fit=[...s.ends[part]];fit[ch]=value;return{...s,ends:{...s.ends,[part]:fit}};
}
export function bleArmHarnessLeads(s:BleArmHarness,power:BleArmPower){return raArmJoints.map((_,ch)=>{const joined=s.female[ch]===0&&s.male[ch]===0;return{signal:joined&&s.ends.signal[ch]===0,power:joined&&s.ends.power[ch]===0&&(()=>{const t=bleArmServoTerminal(ch,true);return power.levers[t.bank!][t.port!]===0;})(),ground:joined&&s.ends.ground[ch]===0&&(()=>{const t=bleArmServoTerminal(ch,false);return power.levers[t.bank!][t.port!]===0;})()};});}
/** A reserved servo port must not clamp a partially withdrawn conductor. The
 * shared power guard still checks feeders, bridges and the logic reference. */
export function bleArmHarnessLever(s:BleArmHarness,power:BleArmPower,bank:number,port:number,value:number,powered=false):BleArmPower{
 const next=bleArmPowerLever(power,bank,port,value,powered);
 if(value<power.levers[bank][port])for(let ch=0;ch<6;ch++)for(const row of ['ground','power'] as const){const t=bleArmHarnessTerminal(ch,row);if(t.bank===bank&&t.port===port&&s.ends[row][ch]!==0)throw new Error('Seat the servo conductor fully before closing its lever');}
 return next;
}
function factoryCentre(ch:number,withdrawal:number,height:number,divisions=256){const c=bleArmCouplers[ch],offset=0,points=[new Vector3(32.8,-35.4,offset),new Vector3(45,-35.4,offset)];
 for(let n=0;n<=32;n++){const t=n/32,a=t*Math.PI*2;points.push(new Vector3(70+25*Math.sin(a),c.y+c.sign*height*(1-Math.cos(a)),c.z*t+offset));}
 points.push(new Vector3(80,c.y,c.z));
 points.push(new Vector3(c.rearX-15,c.y,c.z));points.push(new Vector3(c.rearX-withdrawal,c.y,c.z+offset*2.54));
 const curve=new CatmullRomCurve3(points,false,'centripetal');curve.arcLengthDivisions=divisions;const tangent=curve.getTangent.bind(curve);curve.getTangent=(t:number,target=new Vector3())=>t<=0||t>=1?target.set(1,0,0):tangent(t,target);return curve;
}
class FactoryConductor extends Curve<Vector3>{
 readonly ribbon:RaArmRibbonFrame|null;
 constructor(readonly centre:CatmullRomCurve3,readonly row:number,divisions:number){super();this.arcLengthDivisions=divisions;this.ribbon=row===0?null:new RaArmRibbonFrame(centre,new Vector3(0,0,1),new Vector3(0,0,1),[{t:.005,normal:new Vector3(0,0,1)},{t:.995,normal:new Vector3(0,0,1)}]);}
 getPoint(t:number,target=new Vector3()){this.centre.getPointAt(t,target);const f=Math.max(0,Math.min(1,(t-.9)/.095)),spread=1.05+(2.54-1.05)*f*f*(3-2*f);return this.ribbon?target.addScaledVector(this.ribbon.normal(t),this.row*spread):target;}
 getTangent(t:number,target=new Vector3()){return t<=0||t>=1?target.set(1,0,0):super.getTangent(t,target);}
}
function factoryPath(ch:number,row:number,u:number,height:number,divisions=256){return new FactoryConductor(factoryCentre(ch,u,height,Math.max(256,divisions)),bleArmHarnessRows[row].row,divisions);}
function solve(make:(value:number,divisions:number)=>Curve<Vector3>,length:number,low:number,high:number){
 if(make(low,256).getLength()>length)throw new RangeError('Prepared cable cannot reach this pose');if(make(high,256).getLength()<length)throw new RangeError('Service loop cannot store this cable');
 for(let n=0;n<20;n++){const mid=(low+high)/2;if(make(mid,128).getLength()<length)low=mid;else high=mid;}let value=(low+high)/2;
 for(let n=0;n<3;n++){const measured=make(value,1024).getLength(),slope=(make(value+.02,256).getLength()-make(value-.02,256).getLength())/.04;if(Math.abs(slope)<1e-8)throw new Error('Degenerate cable service loop');value-=(measured-length)/slope;}
 return make(value,1024);
}
export const bleArmFactoryHeights=bleArmCouplers.map((_,ch)=>{const c=solve((h,d)=>factoryCentre(ch,0,h,d),bleArmFactoryLength,5,150) as CatmullRomCurve3;return Math.abs(c.points[18].y-bleArmCouplers[ch].y)/2;});
export const bleArmFactoryWireLengths=bleArmCouplers.map((_,ch)=>bleArmHarnessRows.map((_,row)=>factoryPath(ch,row,0,bleArmFactoryHeights[ch],1024).getLength()));
export function bleArmFactoryCurve(ch:number,row:HarnessRow,withdrawal=0){checkChannel(ch);const r=rowIndex(row);if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12)throw new RangeError('Invalid factory-plug travel');return solve((h,d)=>factoryPath(ch,r,withdrawal,h,d),bleArmFactoryWireLengths[ch][r],5,150);}
export function bleArmCouplerPoint(ch:number,part:'female'|'male',withdrawal:number,row:HarnessRow,a:readonly number[]){checkChannel(ch);checkTravel(withdrawal);const c=bleArmCouplers[ch],r=bleArmHarnessRows[rowIndex(row)].row,frame=bleArmServoFrames(a)[ch],x=c.rearX+(part==='female'?-withdrawal:24+withdrawal);return new Vector3(x,c.y,c.z+r*2.54).applyMatrix4(frame);}
export function bleArmHarnessEndPose(ch:number,row:HarnessRow,withdrawal:number){checkTravel(withdrawal);const t=bleArmHarnessTerminal(ch,row),at=new Vector3(...t.at).addScaledVector(new Vector3(...t.out),withdrawal);return{terminal:t,at,exit:row==='signal'?at.clone().add(new Vector3(0,8.9,0)):at.clone()};}
export function bleArmHarnessEntry(ch:number,row:HarnessRow){checkChannel(ch);return new Vector3(160,-12,80+ch*10+rowIndex(row)*2);}
export function bleArmHarnessExit(ch:number,row:HarnessRow){const t=bleArmHarnessTerminal(ch,row);return new Vector3(t.at[0],-12,row==='signal'?-30:t.at[2]+t.out[2]*18);}
export function bleArmHarnessGuide(ch:number,row:HarnessRow){const entry=bleArmHarnessEntry(ch,row),centre=new Vector3(280,80+ch*30,entry.z),direction=new Vector3(160-centre.x,10-centre.y,0).normalize();return{centre,direction};}
export function bleArmHarnessLayer(ch:number,row:HarnessRow){return-38-ch*22-rowIndex(row)*2;}
class Quintic extends Curve<Vector3>{constructor(readonly points:Vector3[]){super();this.arcLengthDivisions=256;}getPoint(t:number,target=new Vector3()){const u=1-t,w=[u**5,5*u**4*t,10*u**3*t*t,10*u*u*t**3,5*u*t**4,t**5];target.set(0,0,0);this.points.forEach((p,i)=>target.addScaledVector(p,w[i]));return target;}}
class MovingRibbonWire extends Curve<Vector3>{
 readonly frame:RaArmRibbonFrame;
 constructor(readonly centre:Curve<Vector3>,readonly row:number,startNormal:Vector3){super();this.arcLengthDivisions=512;this.frame=new RaArmRibbonFrame(centre,startNormal,new Vector3(0,0,1),[{t:.005,normal:startNormal},{t:.995,normal:new Vector3(0,0,1)}]);}
 getPoint(t:number,target=new Vector3()){const blend=t*t*(3-2*t);return this.centre.getPointAt(t,target).addScaledVector(this.frame.normal(t),this.row*(2.54-.54*blend));}
}
function rounded(points:Vector3[],radius=4){const c=new CurvePath<Vector3>();let previous=points[0];for(let i=1;i<points.length-1;i++){const point=points[i],incoming=previous.clone().sub(point),outgoing=points[i+1].clone().sub(point),r=Math.min(radius,incoming.length()*.35,outgoing.length()*.35),a=point.clone().add(incoming.normalize().multiplyScalar(r)),b=point.clone().add(outgoing.normalize().multiplyScalar(r));c.add(new LineCurve3(previous,a));c.add(new QuadraticBezierCurve3(a,point,b));previous=b;}c.add(new LineCurve3(previous,points.at(-1)!));return c;}
class StoredHelix extends Curve<Vector3>{constructor(readonly radius:number,readonly level:number){super();}getPoint(t:number,target=new Vector3()){const a=4*Math.PI*t;return target.set(this.radius*Math.cos(a),this.level-12*t,-126+this.radius*Math.sin(a));}getPointAt(t:number,target=new Vector3()){return this.getPoint(t,target);}getTangent(t:number,target=new Vector3()){const a=4*Math.PI*t;return target.set(-4*Math.PI*this.radius*Math.sin(a),-12,4*Math.PI*this.radius*Math.cos(a)).normalize();}getTangentAt(t:number,target=new Vector3()){return this.getTangent(t,target);}getLength(){return Math.hypot(4*Math.PI*this.radius,12);}}
export function bleArmExtensionBuilder(ch:number,row:HarnessRow,a:readonly number[],male:number,end:number){
 checkChannel(ch);rowIndex(row);checkTravel(male);checkTravel(end);
 const axis=new Vector3(1,0,0).transformDirection(bleArmServoFrames(a)[ch]),g=bleArmHarnessGuide(ch,row),rear=g.centre.clone().addScaledVector(g.direction,-6),after=g.centre.clone().addScaledVector(g.direction,6),input=bleArmHarnessEntry(ch,row),output=bleArmHarnessExit(ch,row),level=bleArmHarnessLayer(ch,row),target=bleArmHarnessEndPose(ch,row,end).exit,prefix:Curve<Vector3>[]=[],suffix:Curve<Vector3>[]=[];
 const middle=bleArmCouplerPoint(ch,'male',male,'power',a),guideMiddle=bleArmHarnessGuide(ch,'power'),rearMiddle=guideMiddle.centre.clone().addScaledVector(g.direction,-6),centre=new CurvePath<Vector3>(),normal=new Vector3(0,0,1).transformDirection(bleArmServoFrames(a)[ch]);
 centre.add(new LineCurve3(middle,middle.clone().addScaledVector(axis,20)));centre.add(new Quintic([middle.clone().addScaledVector(axis,20),middle.clone().addScaledVector(axis,40),middle.clone().addScaledVector(axis,60).add(new Vector3(0,120,0)),rearMiddle.clone().addScaledVector(g.direction,-40),rearMiddle.clone().addScaledVector(g.direction,-12),rearMiddle]));
 prefix.push(new MovingRibbonWire(centre,bleArmHarnessRows[rowIndex(row)].row,normal),new LineCurve3(rear,after));
 const above=input.clone().setY(10);prefix.push(new CubicBezierCurve3(after,after.clone().addScaledVector(g.direction,15),above.clone().add(new Vector3(0,30,0)),above),new LineCurve3(above,input.clone().setY(-24)));
 prefix.push(...rounded([input.clone().setY(-24),input.clone().setY(level),new Vector3(150,level,input.z),new Vector3(150,level,-130),new Vector3(140,level,-130)]).curves);
 const lane=output.x+(row==='ground'?-1.3:row==='power'?1.3:0),A=new Vector3(lane,-35,output.z),B=output.clone().setY(-24),exit=output.clone().setY(1);
 suffix.push(...rounded([new Vector3(140,level-12,-122),new Vector3(150,level-12,-122),new Vector3(150,level-12,40),new Vector3(lane,level-12,40),new Vector3(lane,level-12,output.z),A]).curves,new CubicBezierCurve3(A,A.clone().add(new Vector3(0,4,0)),B.clone().add(new Vector3(0,-4,0)),B),new LineCurve3(B,exit));
 if(row==='signal')suffix.push(new Quintic([exit,exit.clone().add(new Vector3(0,12,0)),new Vector3(exit.x,45,-24),new Vector3(exit.x,45,-5),target.clone().add(new Vector3(0,12,0)),target]));else{const out=new Vector3(...bleArmHarnessTerminal(ch,row).out);suffix.push(new CubicBezierCurve3(exit,exit.clone().add(new Vector3(0,8,0)),target.clone().addScaledVector(out,8),target));}
 return(radius:number,divisions=256)=>{const c=new CurvePath<Vector3>(),k=.5522847498*4,slope=12/(4*Math.PI*radius),inlet=new Vector3(radius+4,level,-130),first=new Vector3(radius,level,-126),last=new Vector3(radius,level-12,-126),outlet=new Vector3(radius+4,level-12,-122),enter=new CubicBezierCurve3(inlet,inlet.clone().add(new Vector3(-k,0,0)),first.clone().add(new Vector3(0,k*slope,-k)),first),leave=new CubicBezierCurve3(last,last.clone().add(new Vector3(0,-k*slope,k)),outlet.clone().add(new Vector3(-k,0,0)),outlet);enter.arcLengthDivisions=leave.arcLengthDivisions=divisions;for(const part of[...prefix,new LineCurve3(new Vector3(140,level,-130),inlet),enter,new StoredHelix(radius,level),leave,new LineCurve3(outlet,new Vector3(140,level-12,-122)),...suffix])c.add(part);return c;};
}
export function bleArmExtensionPath(ch:number,row:HarnessRow,a:readonly number[],male:number,end:number,radius:number,divisions=256){return bleArmExtensionBuilder(ch,row,a,male,end)(radius,divisions);}
export function bleArmExtensionCurve(ch:number,row:HarnessRow,a:readonly number[],male=0,end=0){checkChannel(ch);rowIndex(row);for(const v of[male,end])if(!Number.isFinite(v)||v<0||v>12)throw new RangeError('Invalid extension connector travel');return solve(bleArmExtensionBuilder(ch,row,a,male,end),bleArmExtensionLength,8,120) as CurvePath<Vector3>;}
export const bleArmHarnessHoles=raArmJoints.flatMap((_,ch)=>bleArmHarnessRows.flatMap(r=>[bleArmHarnessEntry(ch,r.id),bleArmHarnessExit(ch,r.id)]));
