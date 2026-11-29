import {Curve,CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import {greenhouseRoundedPath,type GreenhousePoint} from './greenhouse-plumbing';
import {greenhouseSoilSource,greenhouseSoilDestinations,greenhouseSoilWithdrawal,type GreenhouseSoilChannel} from './greenhouse-soil-harness';
import {greenhouseTemperatureSource,greenhouseTemperatureDestinations} from './greenhouse-temperature-harness';
export type GreenhouseLoomKind='soil'|'temperature';
export type GreenhouseLoomKey=`${GreenhouseLoomKind}-${GreenhouseSoilChannel}`;
export const greenhouseLoomChannels=['power','ground','signal'] as const;
export const greenhouseLoomSpools=Object.fromEntries((['soil','temperature'] as const).flatMap(kind=>greenhouseLoomChannels.map((channel,i)=>[`${kind}-${channel}`,{kind,channel,x:channel==='signal'?-130:-245+i*70,y:kind==='soil'?115:165,z:-153.4,jacket:kind==='soil'?.45:.3,drumRadius:10,pitch:2}])) ) as Record<GreenhouseLoomKey,{kind:GreenhouseLoomKind;channel:GreenhouseSoilChannel;x:number;y:number;z:number;jacket:number;drumRadius:number;pitch:number}>;
/** Constant-speed helix resting around a fixed spool. This is an authored cable
 * dressing path, not a gravity, elastic-strain or retracting-reel simulation. */
class WoundSection extends Curve<Vector3>{
 constructor(private x:number,private y:number,private z:number,private radius:number,private angle:number,private pitch:number){super();}
 getPoint(t:number,target=new Vector3()){const angle=Math.PI/2+t*this.angle;return target.set(this.x+this.radius*Math.cos(angle),this.y+this.radius*Math.sin(angle),this.z+t*this.angle*this.pitch/(2*Math.PI));}
 getPointAt(t:number,target=new Vector3()){return this.getPoint(t,target);}
 getLength(){return Math.hypot(this.radius*this.angle,this.angle*this.pitch/(2*Math.PI));}
}
class ExitRamp extends Curve<Vector3>{
 constructor(private x:number,private y:number,private z:number,private radius:number,private angle:number){super();this.arcLengthDivisions=500;}
 getPoint(t:number,target=new Vector3()){const angle=this.angle+t*Math.PI/2,r=this.radius+(15.5-this.radius)*t*t*(3-2*t);return target.set(this.x+r*Math.cos(angle),this.y+r*Math.sin(angle),this.z+.5*t);}
}
function source(kind:GreenhouseLoomKind,channel:GreenhouseSoilChannel,plug:number,parkSoilPlug=false){const curve=kind==='soil'?greenhouseSoilSource(channel,plug,parkSoilPlug):greenhouseTemperatureSource(channel);curve.arcLengthDivisions=2400;curve.updateArcLengths();return curve;}
function endPoint(kind:GreenhouseLoomKind,channel:GreenhouseSoilChannel,phase:number){const d=(kind==='soil'?greenhouseSoilDestinations:greenhouseTemperatureDestinations)[channel];return new Vector3(d.at[0],d.tip+14+greenhouseSoilWithdrawal(phase),d.at[2]);}
function route(prefix:Curve<Vector3>,key:GreenhouseLoomKey,end:Vector3,sag:number){
 const angle=4*Math.PI,s=greenhouseLoomSpools[key],r=s.drumRadius+s.jacket+.05,start=prefix.getPoint(1),order=greenhouseLoomChannels.indexOf(s.channel),busY=(s.kind==='soil'?143:180)+(start.y-150),busZ=(s.kind==='soil'?-45:-25)+order*2,combX=s.kind==='soil'?-35:-45,combY=start.y+(s.kind==='soil'?0:32),combZ=s.kind==='soil'?-100:-110;
 const dry=greenhouseRoundedPath([start.toArray() as [number,number,number],[-10,start.y,start.z],[combX,combY,combZ+20],[combX,combY,combZ-20],[-20,busY,-140],[-20,busY,busZ],[-45,busY,busZ]],4),serviceStart=dry.getPoint(1),bendStart=new Vector3(-50,busY,busZ),serviceMiddle=new Vector3(-75,busY-sag,busZ),bendEnd=new Vector3(-100,busY,busZ),serviceEnd=new Vector3(-105,busY,busZ),postStart=new Vector3(s.x+18,busY,busZ),post=greenhouseRoundedPath([postStart.toArray() as [number,number,number],[s.x+10,busY,busZ],[s.x+10,busY,-159],[s.x+10,s.y+r+10,-159],[s.x+10,s.y+r+10,s.z],[s.x+6,s.y+r+6,s.z-.2]],4);
 const serviceFirst=new CubicBezierCurve3(bendStart,bendStart.clone().add(new Vector3(-25/3,0,0)),serviceMiddle.clone().add(new Vector3(25/3,0,0)),serviceMiddle),serviceSecond=new CubicBezierCurve3(serviceMiddle,serviceMiddle.clone().add(new Vector3(-25/3,0,0)),bendEnd.clone().add(new Vector3(25/3,0,0)),bendEnd);
 const coilStart=new Vector3(s.x,s.y+r,s.z),tangent=new Vector3(-r,0,s.pitch/(2*Math.PI)).normalize(),last=post.getPoint(1),coil=new WoundSection(s.x,s.y,s.z,r,angle,s.pitch),coilEnd=coil.getPoint(1),ramp=new ExitRamp(s.x,s.y,coilEnd.z,r,Math.PI/2+angle),rampEnd=ramp.getPoint(1),rampTangent=new Vector3(-Math.sin(Math.PI+angle),Math.cos(Math.PI+angle),0).multiplyScalar(8),front=rampEnd.clone().setZ(-137),guideTop=new Vector3(s.x,s.y-15,-132),guideBottom=new Vector3(s.x,s.y-25,-132),top=end.clone().add(new Vector3(0,8,0));
 const full=new CurvePath<Vector3>();full.add(prefix);const dressed=new CurvePath<Vector3>();dressed.add(dry);dressed.add(new LineCurve3(serviceStart,bendStart));dressed.add(serviceFirst);dressed.add(serviceSecond);dressed.add(new LineCurve3(bendEnd,serviceEnd));dressed.add(new LineCurve3(serviceEnd,postStart));dressed.add(post);full.add(dressed);full.add(new CubicBezierCurve3(last,last.clone().add(new Vector3(-4,0,0)),coilStart.clone().addScaledVector(tangent,-4),coilStart));full.add(coil);full.add(ramp);full.add(new CubicBezierCurve3(rampEnd,rampEnd.clone().add(rampTangent),front.clone().add(new Vector3(0,0,-4)),front));full.add(new CubicBezierCurve3(front,front.clone().add(new Vector3(0,0,4)),guideTop.clone().add(new Vector3(0,10,0)),guideTop));full.add(new LineCurve3(guideTop,guideBottom));
 if(s.kind==='temperature'){const approach=s.channel==='signal'?new Vector3(end.x+12,100,end.z):new Vector3(end.x-40,75,end.z+20);full.add(new CubicBezierCurve3(guideBottom,guideBottom.clone().add(new Vector3(0,-20,0)),approach.clone().add(new Vector3(0,20,0)),approach));full.add(new CubicBezierCurve3(approach,approach.clone().add(new Vector3(0,-10,0)),top.clone().add(new Vector3(0,14,0)),top));}
 else if(s.channel==='ground'){const right=new Vector3(-150,60,-35),frontApproach=new Vector3(-210,55,-10);full.add(new CubicBezierCurve3(guideBottom,guideBottom.clone().add(new Vector3(0,-25,0)),right.clone().add(new Vector3(0,0,-20)),right));full.add(new CubicBezierCurve3(right,right.clone().add(new Vector3(0,0,10)),frontApproach.clone().add(new Vector3(0,5,0)),frontApproach));full.add(new CubicBezierCurve3(frontApproach,frontApproach.clone().add(new Vector3(0,-10,0)),top.clone().add(new Vector3(0,12,0)),top));}
 else full.add(new CubicBezierCurve3(guideBottom,guideBottom.clone().add(new Vector3(0,-20,0)),top.clone().add(new Vector3(0,25,0)),top));
 full.add(new LineCurve3(top,end));full.arcLengthDivisions=4000;
 return full;
}
const cutLengths=new Map<GreenhouseLoomKey,number>();
/** Each example lead is cut for its own route, to the nearest 10 mm, before
 * either end is fitted. Its length then stays fixed throughout inspection. */
export function greenhouseLoomCutLength(kind:GreenhouseLoomKind,channel:GreenhouseSoilChannel){const key:GreenhouseLoomKey=`${kind}-${channel}`;let length=cutLengths.get(key);if(length===undefined){length=Math.round(route(source(kind,channel,1),key,endPoint(kind,channel,1),20).getLength()/10)*10;cutLengths.set(key,length);}return length;}
export function greenhouseLoomLead(kind:GreenhouseLoomKind,channel:GreenhouseSoilChannel,plug:number,phase:number,parkSoilPlug=false){
 const key:GreenhouseLoomKey=`${kind}-${channel}`,prefix=source(kind,channel,plug,parkSoilPlug),end=endPoint(kind,channel,phase),length=greenhouseLoomCutLength(kind,channel);
 // The carried source releases or takes up slack in the dry-side service loop.
 // The prepared cut length and two spool turns remain fixed.
 let lo=kind==='soil'&&parkSoilPlug?0:8,hi=kind==='soil'&&parkSoilPlug?54:42;
 if(route(prefix,key,end,lo).getLength()>length||route(prefix,key,end,hi).getLength()<length)throw new RangeError('Prepared loom lead cannot reach: '+key);
 for(let i=0;i<36;i++){const mid=(lo+hi)/2;if(route(prefix,key,end,mid).getLength()<length)lo=mid;else hi=mid;}
 return {curve:route(prefix,key,end,(lo+hi)/2),angle:4*Math.PI,length,sag:(lo+hi)/2};
}
export function greenhouseLoomGuide(key:GreenhouseLoomKey):GreenhousePoint{const s=greenhouseLoomSpools[key];return [s.x,s.y-20,-132];}

export function greenhouseLoomServiceGuide(kind:GreenhouseLoomKind,edge:'entry'|'exit'):GreenhousePoint{return [edge==='entry'?-45:-105,kind==='soil'?143:180,kind==='soil'?-43:-23];}
