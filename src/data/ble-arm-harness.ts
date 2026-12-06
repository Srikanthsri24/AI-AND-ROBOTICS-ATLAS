import {clearSlackCurve,slackCapsules,type SlackCapsule} from './ble-arm-slack-clearance';
import {RaArmRibbonFrame} from './rover-arm-ribbon';
import {Matrix4,Vector3,Curve,CurvePath,LineCurve3,CubicBezierCurve3,QuadraticBezierCurve3} from 'three';
import {raArmDimensions as D,raArmJoints} from './rover-arm-mechanics';
import {raArmPcaAt} from './rover-arm-electronics';
import {bleArmServoTerminal,bleArmPowerLever,type BleArmPower,type BleArmPowerTerminal} from './ble-arm-power';
export type HarnessRow='ground'|'power'|'signal';
export const bleArmHarnessRows=[{id:'ground',label:'Brown return',colour:'#745244',row:-1},{id:'power',label:'Red motor supply',colour:'#c45e61',row:0},{id:'signal',label:'Orange pulse command',colour:'#c59b58',row:1}] as const;
export const bleArmFactoryLength=320,bleArmExtensionLength=2800;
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
/** Plug X points out of the articulated arm plane rather than along a link.
 * Row and up vectors form a right-handed local connector frame. */
export const bleArmCouplers=raArmJoints.map((j,ch)=>({channel:ch,label:j.label,
 rearX:ch===5?15:ch===4?0:35,y:ch===0?-30:ch<4?70+ch*10:ch===4?-35:-45,z:ch===0?80:ch<4?-35.4:ch===4?100:60,
 axis:new Vector3(0,ch>0&&ch<4?1:0,ch>0&&ch<4?0:1),up:new Vector3(ch>0&&ch<4?1:0,ch>0&&ch<4?0:1,0),
 rowAxis:new Vector3(ch>0&&ch<4?0:-1,0,ch>0&&ch<4?-1:0),
 coil:new Vector3(ch===5?42:65,ch===0||ch===4?-15:ch===5?-35:0,ch===0?12:ch<4?-35.4:ch===4?10:-5)
}));
export function bleArmCouplerLocalFrame(ch:number){checkChannel(ch);const c=bleArmCouplers[ch];return new Matrix4().makeBasis(c.axis,c.up,c.rowAxis).setPosition(c.rearX,c.y,c.z);}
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
class FactoryHelix extends Curve<Vector3>{
 constructor(readonly ch:number,readonly radius:number){super();}
 getPoint(t:number,target=new Vector3()){const c=bleArmCouplers[this.ch],angle=4*Math.PI*t;return target.copy(c.coil).addScaledVector(c.axis,16*t).addScaledVector(c.up,this.radius*Math.cos(angle)).addScaledVector(c.rowAxis,this.radius*Math.sin(angle));}
 getPointAt(t:number,target=new Vector3()){return this.getPoint(t,target);}
 getTangent(t:number,target=new Vector3()){const c=bleArmCouplers[this.ch],angle=4*Math.PI*t;return target.copy(c.axis).multiplyScalar(16).addScaledVector(c.up,-4*Math.PI*this.radius*Math.sin(angle)).addScaledVector(c.rowAxis,4*Math.PI*this.radius*Math.cos(angle)).normalize();}
 getTangentAt(t:number,target=new Vector3()){return this.getTangent(t,target);}
 getLength(){return Math.hypot(4*Math.PI*this.radius,16);}
}
function factoryCentre(ch:number,withdrawal:number,radius:number,divisions=256){
 const c=bleArmCouplers[ch],helix=new FactoryHelix(ch,radius),first=helix.getPoint(0),last=helix.getPoint(1),relief=new Vector3(32.8,-35.4,0),lead=relief.clone().add(new Vector3(15,0,0)),tail=new Vector3(c.rearX,c.y,c.z).addScaledVector(c.axis,-24),end=new Vector3(c.rearX,c.y,c.z).addScaledVector(c.axis,-withdrawal),curve=new CurvePath<Vector3>();
 const enter=new CubicBezierCurve3(lead,lead.clone().add(new Vector3(12,0,0)),first.clone().addScaledVector(helix.getTangent(0),-8),first),leave=new CubicBezierCurve3(last,last.clone().addScaledVector(helix.getTangent(1),8),tail.clone().addScaledVector(c.axis,-8),tail);enter.arcLengthDivisions=leave.arcLengthDivisions=divisions;
 for(const p of[new LineCurve3(relief,lead),enter,helix,leave,new LineCurve3(tail,end)])curve.add(p);curve.arcLengthDivisions=divisions;return curve;
}
class FactoryConductor extends Curve<Vector3>{
 readonly ribbon:RaArmRibbonFrame|null;
 constructor(readonly centre:Curve<Vector3>,readonly row:number,readonly channel:number,divisions:number){super();this.arcLengthDivisions=divisions;const end=bleArmCouplers[channel].rowAxis;this.ribbon=row===0?null:new RaArmRibbonFrame(centre,new Vector3(0,0,1),end,[{t:.005,normal:new Vector3(0,0,1)},{t:.995,normal:end}]);}
 getPoint(t:number,target=new Vector3()){this.centre.getPointAt(t,target);const f=Math.max(0,Math.min(1,(t-.9)/.095)),spread=1.05+(2.54-1.05)*f*f*(3-2*f);return this.ribbon?target.addScaledVector(this.ribbon.normal(t),this.row*spread):target;}
 getTangent(t:number,target=new Vector3()){return t<=0?target.set(1,0,0):t>=1?target.copy(bleArmCouplers[this.channel].axis):super.getTangent(t,target);}
}
function factoryPath(ch:number,row:number,u:number,radius:number,divisions=256){return new FactoryConductor(factoryCentre(ch,u,radius,Math.max(256,divisions)),bleArmHarnessRows[row].row,ch,divisions);}
function solve(make:(value:number,divisions:number)=>Curve<Vector3>,length:number,low:number,high:number){
 if(make(low,256).getLength()>length)throw new RangeError('Prepared cable cannot reach this pose');if(make(high,256).getLength()<length)throw new RangeError('Service loop cannot store this cable');
 for(let n=0;n<20;n++){const mid=(low+high)/2;if(make(mid,128).getLength()<length)low=mid;else high=mid;}let value=(low+high)/2;
 for(let n=0;n<3;n++){const measured=make(value,1024).getLength(),slope=(make(value+.02,256).getLength()-make(value-.02,256).getLength())/.04;if(Math.abs(slope)<1e-8)throw new Error('Degenerate cable service loop');value-=(measured-length)/slope;}
 return make(value,1024);
}
export const bleArmFactoryRadii=bleArmCouplers.map((_,ch)=>{let low=5,high=40;for(let n=0;n<40;n++){const mid=(low+high)/2;if(factoryCentre(ch,0,mid,1024).getLength()<bleArmFactoryLength)low=mid;else high=mid;}return(low+high)/2;});
export const bleArmFactoryWireLengths=bleArmCouplers.map((_,ch)=>bleArmHarnessRows.map((_,row)=>factoryPath(ch,row,0,bleArmFactoryRadii[ch],1024).getLength()));
export function bleArmFactoryCurve(ch:number,row:HarnessRow,withdrawal=0){checkChannel(ch);const r=rowIndex(row);checkTravel(withdrawal);return solve((radius,d)=>factoryPath(ch,r,withdrawal,radius,d),bleArmFactoryWireLengths[ch][r],5,40);}
export function bleArmCouplerPoint(ch:number,part:'female'|'male',withdrawal:number,row:HarnessRow,a:readonly number[]){checkChannel(ch);checkTravel(withdrawal);const r=bleArmHarnessRows[rowIndex(row)].row;return new Vector3(part==='female'?-withdrawal:24+withdrawal,0,r*2.54).applyMatrix4(bleArmCouplerLocalFrame(ch)).applyMatrix4(bleArmServoFrames(a)[ch]);}
export function bleArmHarnessEndPose(ch:number,row:HarnessRow,withdrawal:number){checkTravel(withdrawal);const t=bleArmHarnessTerminal(ch,row),at=new Vector3(...t.at).addScaledVector(new Vector3(...t.out),withdrawal);return{terminal:t,at,exit:row==='signal'?at.clone().add(new Vector3(0,8.9,0)):at.clone()};}
export function bleArmHarnessEntry(ch:number,row:HarnessRow){checkChannel(ch);return new Vector3(-100+ch*40+rowIndex(row)*2,-12,330+ch*10);}
export function bleArmHarnessExit(ch:number,row:HarnessRow){const t=bleArmHarnessTerminal(ch,row);return new Vector3(t.at[0],-12,row==='signal'?-30:t.at[2]+t.out[2]*18);}
export function bleArmHarnessGuide(ch:number,row:HarnessRow){const entry=bleArmHarnessEntry(ch,row),centre=new Vector3(entry.x,80+ch*30,300+ch*10),direction=new Vector3(0,0,1),rowAxis=new Vector3(1,0,0);return{centre,direction,rowAxis};}
export function bleArmHarnessLayer(ch:number,row:HarnessRow){return-38-ch*22-rowIndex(row)*2;}
class Quintic extends Curve<Vector3>{constructor(readonly points:Vector3[]){super();this.arcLengthDivisions=256;}getPoint(t:number,target=new Vector3()){const u=1-t,w=[u**5,5*u**4*t,10*u**3*t*t,10*u*u*t**3,5*u*t**4,t**5];target.set(0,0,0);this.points.forEach((p,i)=>target.addScaledVector(p,w[i]));return target;}}
const movingRibbonFrames=new WeakMap<Curve<Vector3>,Map<string,RaArmRibbonFrame>>();
function movingRibbonFrame(centre:Curve<Vector3>,normal:Vector3){
 let frames=movingRibbonFrames.get(centre);if(!frames){frames=new Map();movingRibbonFrames.set(centre,frames);}const key=normal.toArray().join(',');let frame=frames.get(key);
 if(!frame){frame=new RaArmRibbonFrame(centre,normal,new Vector3(1,0,0),[{t:.005,normal},{t:.995,normal:new Vector3(1,0,0)}]);frames.set(key,frame);}return frame;
}
class MovingRibbonWire extends Curve<Vector3>{
 readonly frame:RaArmRibbonFrame|null;
 constructor(readonly centre:Curve<Vector3>,readonly row:number,startNormal:Vector3){super();this.arcLengthDivisions=512;this.frame=row===0?null:movingRibbonFrame(centre,startNormal);}
 getPoint(t:number,target=new Vector3()){const blend=t*t*(3-2*t);this.centre.getPointAt(t,target);return this.frame?target.addScaledVector(this.frame.normal(t),this.row*(2.54-.54*blend)):target;}
}
function rounded(points:Vector3[],radius=4){const c=new CurvePath<Vector3>();let previous=points[0];for(let i=1;i<points.length-1;i++){const point=points[i],incoming=previous.clone().sub(point),outgoing=points[i+1].clone().sub(point),r=Math.min(radius,incoming.length()*.35,outgoing.length()*.35),a=point.clone().add(incoming.normalize().multiplyScalar(r)),b=point.clone().add(outgoing.normalize().multiplyScalar(r));c.add(new LineCurve3(previous,a));c.add(new QuadraticBezierCurve3(a,point,b));previous=b;}c.add(new LineCurve3(previous,points.at(-1)!));return c;}
class StoredHelix extends Curve<Vector3>{constructor(readonly radius:number,readonly level:number){super();}getPoint(t:number,target=new Vector3()){const a=4*Math.PI*t;return target.set(this.radius*Math.cos(a),this.level-12*t,-126+this.radius*Math.sin(a));}getPointAt(t:number,target=new Vector3()){return this.getPoint(t,target);}getTangent(t:number,target=new Vector3()){const a=4*Math.PI*t;return target.set(-4*Math.PI*this.radius*Math.sin(a),-12,4*Math.PI*this.radius*Math.cos(a)).normalize();}getTangentAt(t:number,target=new Vector3()){return this.getTangent(t,target);}getLength(){return Math.hypot(4*Math.PI*this.radius,12);}}
/** Case-mounted, insulated three-bore guides separate wrist looms before their
 * flexible span reaches the fixed bench guides. Coordinates remain in case mm. */
export const bleArmMovingRetainers=[
 {channel:3,at:new Vector3(65,184,-35.4)},
 {channel:4,at:new Vector3(0,-65,164)},
];
/** The renderer and clearance audit use the same case-relative support rods. */
export function bleArmRetainerSupportPoints(ch:number){
 checkChannel(ch);const r=bleArmMovingRetainers.find(r=>r.channel===ch);if(!r)throw new RangeError('This channel has no moving retainer');const top=r.at.clone().addScaledVector(bleArmCouplers[ch].up,4),start=new Vector3(45,-17.8,-13.5);
 // Keep the pitch support outside the factory lead's approach to its coil.
 return ch===3?[start,new Vector3(45,-17.8,20),new Vector3(90,-17.8,20),new Vector3(90,r.at.y,20),new Vector3(90,r.at.y,r.at.z),top]:[start,new Vector3(45,-17.8,20),new Vector3(30,-17.8,20),new Vector3(30,top.y+2,20),new Vector3(30,top.y+2,r.at.z),top.clone().add(new Vector3(0,2,0)),top];
}
export function bleArmRetainerLocalFrame(ch:number){checkChannel(ch);const r=bleArmMovingRetainers.find(r=>r.channel===ch);if(!r)throw new RangeError('This channel has no moving retainer');const c=bleArmCouplers[ch];return new Matrix4().makeBasis(c.axis,c.up,c.rowAxis).setPosition(r.at);}
export function bleArmRetainerPose(ch:number,row:HarnessRow,a:readonly number[]){checkChannel(ch);const n=bleArmHarnessRows[rowIndex(row)].row,m=bleArmServoFrames(a)[ch].clone().multiply(bleArmRetainerLocalFrame(ch));return{before:new Vector3(-6,0,n*2.54).applyMatrix4(m),after:new Vector3(6,0,n*2.54).applyMatrix4(m)};}
class ParallelOffset extends Curve<Vector3>{constructor(readonly centre:Curve<Vector3>,readonly normal:Vector3,readonly offset:number){super();this.arcLengthDivisions=512;}getPoint(t:number,target=new Vector3()){return this.centre.getPointAt(t,target).addScaledVector(this.normal,this.offset);}}
export const bleArmMovingLifts:readonly number[]=[120,120,120,-60,0,60];
export function bleArmExtensionBuilder(ch:number,row:HarnessRow,a:readonly number[],male:number,end:number,context?:BleArmHarness,raw=false){
 checkChannel(ch);rowIndex(row);checkTravel(male);checkTravel(end);
 const axis=bleArmCouplers[ch].axis.clone().transformDirection(bleArmServoFrames(a)[ch]),g=bleArmHarnessGuide(ch,row),rear=g.centre.clone().addScaledVector(g.direction,-6),after=g.centre.clone().addScaledVector(g.direction,6),input=bleArmHarnessEntry(ch,row),output=bleArmHarnessExit(ch,row),level=bleArmHarnessLayer(ch,row),target=bleArmHarnessEndPose(ch,row,end).exit,prefix:Curve<Vector3>[]=[],suffix:Curve<Vector3>[]=[];
 const middle=bleArmCouplerPoint(ch,'male',male,'power',a),guideMiddle=bleArmHarnessGuide(ch,'power'),rearMiddle=guideMiddle.centre.clone().addScaledVector(g.direction,-6),centre=new CurvePath<Vector3>(),normal=bleArmCouplers[ch].rowAxis.clone().transformDirection(bleArmServoFrames(a)[ch]),retainer=bleArmMovingRetainers.find(r=>r.channel===ch),moving=new CurvePath<Vector3>();let flexStart=middle;
 if(retainer){const pose=bleArmRetainerPose(ch,'power',a),approach=new CubicBezierCurve3(middle,middle.clone().addScaledVector(axis,12),pose.before.clone().addScaledVector(axis,-12),pose.before),offset=bleArmHarnessRows[rowIndex(row)].row*2.54;moving.add(new ParallelOffset(raw?approach:movingSlackCentre(ch,'approach',approach,a,male,context),normal,offset));const ends=bleArmRetainerPose(ch,row,a);moving.add(new LineCurve3(ends.before,ends.after));flexStart=pose.after;}
 const stem=20;centre.add(new LineCurve3(flexStart,flexStart.clone().addScaledVector(axis,stem)));centre.add(new Quintic([flexStart.clone().addScaledVector(axis,stem),flexStart.clone().addScaledVector(axis,stem+20),flexStart.clone().addScaledVector(axis,stem+40).add(new Vector3(0,bleArmMovingLifts[ch],0)),rearMiddle.clone().addScaledVector(g.direction,-40),rearMiddle.clone().addScaledVector(g.direction,-12),rearMiddle]));
 moving.add(new MovingRibbonWire(raw?centre:movingSlackCentre(ch,'free',centre,a,male,context),bleArmHarnessRows[rowIndex(row)].row,normal));prefix.push(moving,new LineCurve3(rear,after));
 const above=input.clone().setY(10);prefix.push(new CubicBezierCurve3(after,after.clone().addScaledVector(g.direction,15),above.clone().add(new Vector3(0,30,0)),above),new LineCurve3(above,input.clone().setY(-24)));
 prefix.push(...rounded([input.clone().setY(-24),input.clone().setY(level),new Vector3(input.x,level,input.z+12+rowIndex(row)*6),new Vector3(150,level,input.z+12+rowIndex(row)*6),new Vector3(150,level,-130),new Vector3(140,level,-130)]).curves);
 const lane=output.x+(row==='ground'?-1.3:row==='power'?1.3:0),A=new Vector3(lane,-35,output.z),B=output.clone().setY(-24),exit=output.clone().setY(1);
 suffix.push(...rounded([new Vector3(140,level-12,-122),new Vector3(150,level-12,-122),new Vector3(150,level-12,40),new Vector3(lane,level-12,40),new Vector3(lane,level-12,output.z),A]).curves,new CubicBezierCurve3(A,A.clone().add(new Vector3(0,4,0)),B.clone().add(new Vector3(0,-4,0)),B),new LineCurve3(B,exit));
 if(row==='signal')suffix.push(new Quintic([exit,exit.clone().add(new Vector3(0,12,0)),new Vector3(exit.x,45,-24),new Vector3(exit.x,45,-5),target.clone().add(new Vector3(0,12,0)),target]));else{const out=new Vector3(...bleArmHarnessTerminal(ch,row).out);suffix.push(new CubicBezierCurve3(exit,exit.clone().add(new Vector3(0,8,0)),target.clone().addScaledVector(out,8),target));}
 return(radius:number,divisions=256)=>{const c=new CurvePath<Vector3>(),k=.5522847498*4,slope=12/(4*Math.PI*radius),inlet=new Vector3(radius+4,level,-130),first=new Vector3(radius,level,-126),last=new Vector3(radius,level-12,-126),outlet=new Vector3(radius+4,level-12,-122),enter=new CubicBezierCurve3(inlet,inlet.clone().add(new Vector3(-k,0,0)),first.clone().add(new Vector3(0,k*slope,-k)),first),leave=new CubicBezierCurve3(last,last.clone().add(new Vector3(0,-k*slope,k)),outlet.clone().add(new Vector3(-k,0,0)),outlet);enter.arcLengthDivisions=leave.arcLengthDivisions=divisions;for(const part of[...prefix,new LineCurve3(new Vector3(140,level,-130),inlet),enter,new StoredHelix(radius,level),leave,new LineCurve3(outlet,new Vector3(140,level-12,-122)),...suffix])c.add(part);return c;};
}
type MovingSlackScene={factories:SlackCapsule[][];corrected:Map<number,SlackCapsule[]>;retainers:{channel:number;body:SlackCapsule;rods:SlackCapsule[]}[]};
const movingSlackScenes=new Map<string,MovingSlackScene>();
function movingSlackScene(a:readonly number[],fits:BleArmHarness){
 const key=[...a.slice(0,5),...fits.male,...fits.female,...bleArmMovingLifts].join(',');const cached=movingSlackScenes.get(key);if(cached)return cached;
 const frames=bleArmServoFrames(a),factories=frames.map((frame,ch)=>{
  const factory=bleArmFactoryCurve(ch,'power',fits.female[ch]),world=new class extends Curve<Vector3>{constructor(){super();}getPoint(t:number,target=new Vector3()){return factory.getPointAt(t,target).applyMatrix4(frame);}};
  return slackCapsules(world,7);
 }),retainers=bleArmMovingRetainers.map(r=>{
  const p=bleArmRetainerPose(r.channel,'power',a),points=bleArmRetainerSupportPoints(r.channel).map(p=>p.applyMatrix4(frames[r.channel]));
  return{channel:r.channel,body:{a:p.before,b:p.after,clearance:9.4},rods:points.slice(1).map((b,i)=>({a:points[i],b,clearance:4.3}))};
 });
 const scene:MovingSlackScene={factories,retainers,corrected:new Map()};movingSlackScenes.set(key,scene);if(movingSlackScenes.size>8)movingSlackScenes.delete(movingSlackScenes.keys().next().value!);return scene;
}
const movingSlackCache=new Map<string,Curve<Vector3>>();
function movingSlackCentre(channel:number,section:'approach'|'free',base:Curve<Vector3>,a:readonly number[],male:number,context?:BleArmHarness){
 const initial=context??bleArmHarnessInitial(),males=[...initial.male];males[channel]=male;const fits={...initial,male:males};
 const key=[channel,section,...a.slice(0,5),...males,...fits.female,...bleArmMovingLifts].join(',');const cached=movingSlackCache.get(key);if(cached)return cached;
 const obstacles:SlackCapsule[]=[],scene=movingSlackScene(a,fits);
 // Preserve obstacle order: the correction is sequential. Shared samples are
 // read-only; each channel still owns its final route and transported ribbon.
 for(let ch=0;ch<6;ch++){
  if(ch<channel){let corrected=scene.corrected.get(ch);if(!corrected){const c=bleArmExtensionBuilder(ch,'power',a,males[ch],0,fits)(40).curves[0];corrected=slackCapsules(c,7);scene.corrected.set(ch,corrected);}obstacles.push(...corrected);}
  obstacles.push(...scene.factories[ch]);
 }
 for(const r of scene.retainers){if(r.channel!==channel)obstacles.push(r.body);obstacles.push(...r.rods);}
 const result=clearSlackCurve(base,obstacles).curve;movingSlackCache.set(key,result);if(movingSlackCache.size>128)movingSlackCache.delete(movingSlackCache.keys().next().value!);return result;
}
export function bleArmExtensionPath(ch:number,row:HarnessRow,a:readonly number[],male:number,end:number,radius:number,divisions=256){return bleArmExtensionBuilder(ch,row,a,male,end)(radius,divisions);}
/** The stored helix length is monotone over the authored radius bracket.
 * A safeguarded secant reaches the same prepared length without rebuilding
 * twenty binary-search candidates on every animated pose. */
function solveStoredExtension(make:(radius:number,divisions:number)=>Curve<Vector3>){
 let low=8,high=120,lower=make(low,256).getLength(),upper=make(high,256).getLength();
 if(lower>bleArmExtensionLength)throw new RangeError('Prepared cable cannot reach this pose');if(upper<bleArmExtensionLength)throw new RangeError('Service loop cannot store this cable');
 for(let n=0;n<8;n++){
  const radius=low+(high-low)*(bleArmExtensionLength-lower)/(upper-lower),curve=make(radius,1024),length=curve.getLength();
  if(Math.abs(length-bleArmExtensionLength)<.0001)return curve;
  if(length<bleArmExtensionLength){low=radius;lower=length;}else{high=radius;upper=length;}
 }
 return solve(make,bleArmExtensionLength,8,120);
}
export function bleArmExtensionCurve(ch:number,row:HarnessRow,a:readonly number[],male=0,end=0,context?:BleArmHarness){checkChannel(ch);rowIndex(row);for(const v of[male,end])if(!Number.isFinite(v)||v<0||v>12)throw new RangeError('Invalid extension connector travel');return solveStoredExtension(bleArmExtensionBuilder(ch,row,a,male,end,context)) as CurvePath<Vector3>;}
export const bleArmHarnessHoles=raArmJoints.flatMap((_,ch)=>bleArmHarnessRows.flatMap(r=>[bleArmHarnessEntry(ch,r.id),bleArmHarnessExit(ch,r.id)]));
