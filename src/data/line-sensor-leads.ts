import{Curve,Vector3}from'three';import{roomUnoSocket,roomUnoAt}from'./room-uno-layout';import{lineQtrPads}from'./line-qtr-layout';import{lineQtrConnectorDimensions as D,lineQtrFitKeys,type LineQtrFitKey}from'./line-qtr-connectors';
export const lineSensorAt=[0,7.52,76]as const,lineUnoAt=[0,13.6,0]as const;
export const lineSensorLeads=[
 {key:'gnd',uno:'GND-P1',label:'Ground reference',color:'#303b49',laneX:-18,laneZ:-25},
 {key:'vcc',uno:'5V',label:'Sensor 5 V',color:'#c94c60',laneX:18,laneZ:25},
 {key:'out-1',uno:'A0',label:'Left reading · OUT1',color:'#c1a044',laneX:-4,laneZ:-12},
 {key:'out-3',uno:'A1',label:'Centre reading · OUT3',color:'#399f9c',laneX:40,laneZ:-25},
 {key:'out-5',uno:'A2',label:'Right reading · OUT5',color:'#8d68bd',laneX:65,laneZ:12},
]as const;
export type LineLeadMotion={uno:number;sensor:number};
export const lineLeadLength=200,lineLeadRadius=.45;
export function lineLeadPorts(key:LineQtrFitKey,m:LineLeadMotion){const lead=lineSensorLeads.find(w=>w.key===key),pad=lineQtrPads.find(p=>p.id===key);if(!lead||!pad||[m.uno,m.sensor].some(v=>!Number.isFinite(v)||v<0||v>12))throw new RangeError('Unknown sensor lead or invalid fitting pose.');const q=roomUnoSocket(lead.uno),entry=new Vector3(...q.entry).sub(new Vector3(...roomUnoAt)).add(new Vector3(...lineUnoAt)),tip=entry.clone().add(new Vector3(0,-4.1+m.uno,0)),sensorMouth=new Vector3(lineSensorAt[0]+pad.x,lineSensorAt[1]-D.socketMouth+m.sensor,lineSensorAt[2]+pad.y);return{lead,entry,unoTip:tip,unoJacket:tip.clone().add(new Vector3(0,13,0)),sensorMouth,sensorJacket:sensorMouth.clone().add(new Vector3(0,D.socketDepth+1,0))};}
/** Smooth, fixed-length service bend with exactly vertical boot tangents.
 * Lane offsets vanish with zero derivative at either boot. Optical/drive routing
 * on the eventual chassis is a separate gate; these are intact bench leads. */
export class LineSensorLeadCurve extends Curve<Vector3>{constructor(readonly start:Vector3,readonly end:Vector3,readonly height:number,readonly laneX:number,readonly laneZ:number){super();this.arcLengthDivisions=800;}override getPoint(t:number,out=new Vector3()){const u=t*t*(3-2*t),b=16*t*t*(1-t)*(1-t);return out.copy(this.start).lerp(this.end,u).add(new Vector3(this.laneX*b,this.height*4*t*(1-t),this.laneZ*b));}override getTangent(t:number,out=new Vector3()){const u=6*t*(1-t),b=32*t*(1-t)*(1-2*t);return out.copy(this.end).sub(this.start).multiplyScalar(u).add(new Vector3(this.laneX*b,this.height*4*(1-2*t),this.laneZ*b)).normalize();}}
function length(start:Vector3,end:Vector3,h:number,x:number,z:number){const dx=end.x-start.x,dy=end.y-start.y,dz=end.z-start.z,n=192,speed=(t:number)=>{const u=6*t*(1-t),b=32*t*(1-t)*(1-2*t);return Math.hypot(dx*u+x*b,dy*u+h*4*(1-2*t),dz*u+z*b);};let sum=speed(0)+speed(1);for(let i=1;i<n;i++)sum+=(i%2?4:2)*speed(i/n);return sum/(3*n);}
export function lineSensorLeadCurve(key:LineQtrFitKey,m:LineLeadMotion){const p=lineLeadPorts(key,m),x=p.lead.laneX,z=p.lead.laneZ;if(length(p.unoJacket,p.sensorJacket,0,x,z)>lineLeadLength)throw new RangeError('Prepared lead cannot reach this pose.');let low=0,high=240;for(let i=0;i<27;i++){const mid=(low+high)/2;if(length(p.unoJacket,p.sensorJacket,mid,x,z)<lineLeadLength)low=mid;else high=mid;}return new LineSensorLeadCurve(p.unoJacket,p.sensorJacket,(low+high)/2,x,z);}
export type LineLeadBuild={current:number;completed:number;progress:number;playing:boolean};
export const lineLeadSteps=[...lineQtrFitKeys.map(key=>({key,end:'sensor' as const})),...lineQtrFitKeys.map(key=>({key,end:'uno' as const}))];
export const lineLeadBuildInitial=():LineLeadBuild=>({current:0,completed:0,progress:0,playing:false});
export function lineLeadBuildTick(s:LineLeadBuild,ms:number):LineLeadBuild{if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid fitting time.');if(!s.playing||s.completed>s.current)return s;const progress=Math.min(1,s.progress+ms/2800);return{...s,progress,completed:progress===1?s.current+1:s.completed,playing:progress<1};}
export function lineLeadBuildNext(s:LineLeadBuild):LineLeadBuild{return s.completed===s.current+1&&s.current<lineLeadSteps.length-1?{current:s.current+1,completed:s.completed,progress:0,playing:false}:s;}
export function lineLeadMotions(s:LineLeadBuild){return Object.fromEntries(lineQtrFitKeys.map(key=>{const m={sensor:12,uno:12};for(let i=0;i<lineLeadSteps.length;i++){const step=lineLeadSteps[i];if(step.key!==key)continue;if(i<s.completed)m[step.end]=0;else if(i===s.current)m[step.end]=12*(1-s.progress*s.progress*(3-2*s.progress));}return[key,m];})) as Record<LineQtrFitKey,LineLeadMotion>;}
export function lineUnoContactDeflection(m:LineLeadMotion){const depth=Math.max(0,Math.min(.5,1.8-m.uno)),tipHalf=.22/Math.sqrt(2),half=tipHalf+(.32-tipHalf)*depth/.5;return Math.max(0,half-.275);}
