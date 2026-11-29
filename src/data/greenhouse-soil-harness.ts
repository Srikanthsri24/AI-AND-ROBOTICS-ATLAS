import{Curve,CurvePath,CubicBezierCurve3,LineCurve3,Vector3}from'three';
import{greenhouseBench as b}from'./greenhouse-bench-layout';
import{greenhouseSoilDimensions as d,greenhouseSoilPins}from'./greenhouse-sensors';
import{greenhouseRoundedPath,type GreenhousePoint}from'./greenhouse-plumbing';
import{greenhouseShieldContact,type GreenhousePart}from'./greenhouse-ethernet';
import{carMiniHole}from'./bluetooth-mini-breadboard';
export type GreenhouseSoilChannel=typeof greenhouseSoilPins[number]['id'];
export type GreenhouseSoilHarnessState={plug:number;ends:Readonly<Record<GreenhouseSoilChannel,number>>};
export const greenhouseSoilHarnessInitial:GreenhouseSoilHarnessState={plug:0,ends:{ground:0,power:0,signal:0}};
export const greenhouseSoilHarnessOrigin:GreenhousePoint=[b.probe[0],b.probe[1]+d.connectorY,b.probe[2]];
export const greenhouseSoilLeadLength=600;
export const greenhouseSoilHarnessSteps=[
 ['Seat the keyed probe plug','With both sources OFF, align the top rib with J1 and push the housing straight onto its three pins. The three leads have already been threaded through the wall entry in this inspection.'],
 ['Connect sensor ground at B6','Fit the black lead into B6 on the dry mini board. This is the sensor ground strip, not the separate load-positive strip.'],
 ['Connect the sensor supply at B3','Fit the red lead into B3 on the sensor 5 V strip. Keep the motor/fan positive supply on its separate strip.'],
 ['Connect the soil signal to A0','Fit the yellow lead into the shield’s labelled A0 socket. The Uno reads this analog output only when the sensor also has its supply and ground connections.'],
]as const;
export function greenhouseSoilHarnessPose(cursor:number):GreenhouseSoilHarnessState{if(!Number.isFinite(cursor)||cursor<0||cursor>4)throw new RangeError('Invalid soil harness progress');const phase=(n:number)=>Math.max(0,Math.min(1,cursor-n));return{plug:phase(0),ends:{ground:phase(1),power:phase(2),signal:phase(3)}};}
export function greenhouseSoilWithdrawal(phase:number){if(!Number.isFinite(phase)||phase<0||phase>1)throw new RangeError('Invalid soil harness fitting phase');return 12*(1-phase*phase*(3-2*phase));}
const boardContact=(column:number,row:number):GreenhousePoint=>{const p=carMiniHole(column,-1,row);return[b.breadboard[0]+50*p[0],b.breadboard[1]+50*p[1],b.breadboard[2]+50*p[2]];};
export const greenhouseSoilDestinations=Object.fromEntries(greenhouseSoilPins.map(pin=>{const at=pin.id==='signal'?greenhouseShieldContact('A0').map((v,i)=>v+b.shield[i])as[number,number,number]:boardContact(pin.id==='ground'?5:2,1);return[pin.id,{at,tip:pin.id==='signal'?at[1]-5.1:at[1]-6,label:pin.id==='ground'?'B6 · sensor ground strip':pin.id==='power'?'B3 · sensor 5 V strip':'Shield A0'}];}))as Record<GreenhouseSoilChannel,{at:GreenhousePoint;tip:number;label:string}>;
export class GreenhouseOffsetSpine extends Curve<Vector3>{private frames;private ax:number;private bx:number;private twist=0;constructor(private spine:Curve<Vector3>,private offset:number,axis=new Vector3(1,0,0),endAxis?:Vector3){super();this.frames=spine.computeFrenetFrames(300,false);this.ax=this.frames.normals[0].dot(axis);this.bx=this.frames.binormals[0].dot(axis);if(endAxis){const end=Math.atan2(this.frames.binormals[300].dot(endAxis),this.frames.normals[300].dot(endAxis)),start=Math.atan2(this.bx,this.ax);this.twist=Math.atan2(Math.sin(end-start),Math.cos(end-start));}}getPoint(t:number,target=new Vector3()){const u=Math.max(0,Math.min(1,t))*300,n=Math.min(299,Math.floor(u)),f=u-n,angle=Math.atan2(this.bx,this.ax)+this.twist*t*t*(3-2*t),normal=this.frames.normals[n].clone().lerp(this.frames.normals[n+1],f).multiplyScalar(Math.cos(angle)).add(this.frames.binormals[n].clone().lerp(this.frames.binormals[n+1],f).multiplyScalar(Math.sin(angle))).normalize();return this.spine.getPointAt(Math.max(0,Math.min(1,t)),target).addScaledVector(normal,this.offset);}}
const smooth=(t:number)=>{const v=Math.max(0,Math.min(1,t));return v*v*(3-2*v);};
/** Release the contacts axially, carry above the planting corridor, then lower
 * into the open support. Rise above the outlet crossbar before moving back.
 * Reversing the same path lifts before realignment. */
export function greenhouseSoilPlugPose(plug:number,parkLoose=false){
 const withdrawal=greenhouseSoilWithdrawal(plug),s=parkLoose?smooth((withdrawal-8)/4):0,lift=smooth((s-.3)/.4),lower=smooth((s-.7)/.3),origin=greenhouseSoilHarnessOrigin;
 const right=22*smooth(s/.3),x=origin[0]+right+(190-origin[0]-22)*lift,y=origin[1]+(240-origin[1])*lift-20*lower,rearward=smooth((lift-.22)/.78),z=(origin[2]+withdrawal)*(1-rearward)-20*rearward;
 return{offset:[x-origin[0],y-origin[1],z-origin[2]]as GreenhousePoint,rotationY:-Math.PI/2*lift,lift,dressing:smooth(s/.3),withdrawal};
}
export function greenhouseSoilPlugOffset(plug:number,parkLoose=false):GreenhousePoint{return greenhouseSoilPlugPose(plug,parkLoose).offset;}
export function greenhouseSoilSource(channel:GreenhouseSoilChannel,plug:number,parkLoose=false){
 const pin=greenhouseSoilPins.find(p=>p.id===channel);if(!pin)throw new RangeError('Unknown soil harness conductor');
 const pose=greenhouseSoilPlugPose(plug,parkLoose),origin=greenhouseSoilHarnessOrigin,p=new Vector3(...origin).add(new Vector3(...pose.offset)),rear=new Vector3(Math.sin(pose.rotationY),0,Math.cos(pose.rotationY)),axis=new Vector3(Math.cos(pose.rotationY),0,-Math.sin(pose.rotationY)),start=p.clone().addScaledVector(rear,10.6),t=pose.lift;
 const front=smooth(pose.dressing/.5),gather=smooth((pose.dressing-.5)/.5),back=smooth((t-.24)/.12),laneX=50+35*front+60*gather;
 const guide=(a:GreenhousePoint,b:GreenhousePoint,bow=false)=>new Vector3(...a).lerp(new Vector3(...b),t).add(new Vector3(0,bow?25*Math.sin(Math.PI*t):0,0)).toArray()as GreenhousePoint;
 const leg=((24.4-pose.withdrawal)*(1-front)+26*front)*(1-back)+18*back,first=start.clone().addScaledVector(rear,leg),low=126-4*front;
 const rise=smooth(t/.12),upper=low+(238-low)*smooth(t/.35)-18*Math.sin(Math.PI*t);first.y=low*(1-rise)+Math.min(242,p.y+18)*rise;
 // Gather the bundle on the front side of the delivery hose before lifting.
 // Only move it rearward once the upper route is above the plant crown.
 const laneZ=(80+26*front)*(1-back)-20*back,spine=greenhouseRoundedPath([start.toArray()as GreenhousePoint,...(parkLoose?[start.clone().addScaledVector(rear,4).toArray()as GreenhousePoint]:[]),first.toArray()as GreenhousePoint,[laneX+(145-laneX)*t,upper,laneZ],guide([laneX,150+6*front,laneZ],[45,238,laneZ],true),guide([50-24*front,150,-20],[45,150,-20]),[0,150,-20]]);
 return new GreenhouseOffsetSpine(spine,pin.x,axis,parkLoose?new Vector3(0,1,0):undefined);
}
/** Prepared classroom harness: 600 mm insulated leads, not a claim about the
 * cable supplied with a particular retail sensor kit. Slack stays on the dry side. */
export function greenhouseSoilLead(channel:GreenhouseSoilChannel,state:GreenhouseSoilHarnessState,parkLoose=false){const pin=greenhouseSoilPins.find(p=>p.id===channel)!;if(!pin)throw new RangeError('Unknown soil harness conductor');const endWithdraw=greenhouseSoilWithdrawal(state.ends[channel]),offset=greenhouseSoilSource(channel,state.plug,parkLoose),start=offset.getPoint(1),destination=greenhouseSoilDestinations[channel],end:GreenhousePoint=[destination.at[0],destination.tip+14+endWithdraw,destination.at[2]],lane=channel==='ground'?12:channel==='power'?-6:-105;
 const branch=(height:number)=>{const path=new CurvePath<Vector3>(),middle=new Vector3(-110,150+height,lane),top=new Vector3(end[0],end[1]+8,end[2]);path.add(new CubicBezierCurve3(start,new Vector3(start.x-40,start.y,start.z),new Vector3(middle.x+40,middle.y,middle.z),middle));path.add(new CubicBezierCurve3(middle,new Vector3(middle.x-40,middle.y,middle.z),new Vector3(top.x,top.y+50,top.z),top));path.add(new LineCurve3(top,new Vector3(...end)));return path;};
 const prefix=offset.getLength();let lo=10,hi=300;if(prefix+branch(lo).getLength()>greenhouseSoilLeadLength)throw new RangeError('Insufficient lead length');for(let i=0;i<34;i++){const mid=(lo+hi)/2;if(prefix+branch(mid).getLength()<greenhouseSoilLeadLength)lo=mid;else hi=mid;}const path=new CurvePath<Vector3>();path.add(offset);path.add(branch((lo+hi)/2));return path;}
const wireIds={ground:'soil-ground',power:'soil-5v',signal:'soil-signal'}as const;
export function greenhouseSoilHarnessContacts(state:GreenhouseSoilHarnessState){const plugOverlap=Math.max(0,3.2-greenhouseSoilWithdrawal(state.plug));return greenhouseSoilPins.map(p=>({channel:p.id,wire:wireIds[p.id],plugOverlap,endOverlap:Math.max(0,(p.id==='signal'?6.3:3)-greenhouseSoilWithdrawal(state.ends[p.id])),seated:state.plug===1&&state.ends[p.id]===1}));}
export function greenhouseSoilHarnessConnectedWires(state:GreenhouseSoilHarnessState){return new Set(greenhouseSoilHarnessContacts(state).filter(c=>c.plugOverlap>0&&c.endOverlap>0).map(c=>c.wire));}
export const greenhouseSoilHarnessParts:readonly GreenhousePart[]=[
 {id:'greenhouse-soil-plug',label:'Keyed soil-probe cable housing',description:'Fit this prepared three-position plug onto J1 only after positioning the probe and switching both sources OFF. Its asymmetric top clears the socket key; all three contacts move together.'},
 {id:'greenhouse-soil-plug-key',label:'Soil plug alignment rib',description:'Identifies the top of the plug. Match it to the probe header before pushing straight onto the three pins; do not twist the board or pull on individual wires.'},
 {id:'greenhouse-sensor-grommet',label:'Sensor-cable wall grommet',description:'The three insulated leads pass through the open centre of this rubber-lined wall entry. It protects the cable from the panel edge and keeps it separate from the lower water-hose entry.'},
 ...greenhouseSoilPins.flatMap(p=>[
 {id:'greenhouse-soil-contact-'+p.id,label:'J1.'+p.pin+' cable contact · '+p.label,description:'The separate spring contact grips probe J1.'+p.pin+'. It stays connected to its own crimp and conductor inside the prepared harness; unplug the housing to inspect the open contact channel.'},
 {id:'greenhouse-soil-lead-'+p.id,label:p.label+' · insulated 60 cm lead',description:'Carries '+(p.id==='ground'?'the sensor ground reference':p.id==='power'?'the sensor supply, separate from motor power':'the analog soil signal')+' from J1.'+p.pin+' to '+greenhouseSoilDestinations[p.id].label+'. Its service loop stays on the dry side of the enclosure.'},
 {id:'greenhouse-soil-end-'+p.id,label:p.label+' · male jumper end',description:'Insert this metal pin into '+greenhouseSoilDestinations[p.id].label+' with both sources OFF. The plastic grip remains above the socket. The wire has continuity only when both this end and its own probe contact touch their mating metal.'},
 ]),
];
