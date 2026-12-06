import {Curve,CurvePath,LineCurve3,Vector3} from 'three';
import {raArmUnoSocket} from './rover-arm-electronics';
import {raArmSupplyAt,raArmSupplyParts} from './rover-arm-supply';
import type {RaServoLead} from './rover-arm-driver';
export type PowerPoint=[number,number,number];
export const bleArmPowerVoltage=6;
/** External dimensions follow the manufacturer's 221-415 CAD listing. Internal
 * contact/lever shapes and the low-voltage fixture are authored teaching geometry. */
export const bleArmSpliceSize={width:29.8,depth:18.3,height:8.15};
export const bleArmPowerBanks=[
 {id:'positive-a',label:'Positive splice A',at:[-65,1,102],direction:-1,polarity:'positive'},
 {id:'positive-b',label:'Positive splice B',at:[-25,1,102],direction:-1,polarity:'positive'},
 {id:'negative-a',label:'Return splice A',at:[-65,1,130],direction:1,polarity:'negative'},
 {id:'negative-b',label:'Return splice B',at:[-25,1,130],direction:1,polarity:'negative'},
] satisfies {id:string;label:string;at:PowerPoint;direction:1|-1;polarity:'positive'|'negative'}[];
export type BleArmPowerTerminal={label:string;kind:'banana'|'clamp'|'uno';at:PowerPoint;out:PowerPoint;bank?:number;port?:number;conductorRadius?:number};
export const bleArmSpliceFloor=2.15;
export function bleArmSpliceTerminal(bank:number,port:number,conductorRadius=.55):BleArmPowerTerminal{const b=bleArmPowerBanks[bank];if(!b||!Number.isInteger(port)||port<0||port>4||!Number.isFinite(conductorRadius)||conductorRadius<=0||conductorRadius>1)throw new RangeError('Unknown five-way splice port');return{label:b.label+' · port '+(port+1),kind:'clamp',at:[b.at[0]+(port-2)*6,b.at[1]+bleArmSpliceFloor+conductorRadius-.005,b.at[2]+b.direction*9.15],out:[0,0,b.direction],bank,port,conductorRadius};}
export const bleArmPowerPortRoles=[
 ['Source +6 V feeder','Positive bridge to splice B','Channel 0 red supply','Channel 1 red supply','Channel 2 red supply'],
 ['Positive bridge from splice A','Channel 3 red supply','Channel 4 red supply','Channel 5 red supply','Unused spare · leave empty'],
 ['Source motor-current return','Return bridge to splice B','Channel 0 brown return','Channel 1 brown return','Channel 2 brown return'],
 ['Return bridge from splice A','Channel 3 brown return','Channel 4 brown return','Channel 5 brown return','Uno GND-P2 pulse reference'],
] as const;
export function bleArmServoTerminal(channel:number,positive:boolean){if(!Number.isInteger(channel)||channel<0||channel>5)throw new RangeError('Unknown six-servo channel');return bleArmSpliceTerminal((positive?0:2)+(channel<3?0:1),channel<3?channel+2:channel-2,.27);}
const banana=(index:number):BleArmPowerTerminal=>({label:index?'Source return socket':'Source +6 V socket',kind:'banana',at:[raArmSupplyAt[0]-10+index*20,raArmSupplyAt[1]+13,raArmSupplyAt[2]+26],out:[0,0,1]});
const reference:BleArmPowerTerminal={label:'Uno GND-P2 reference',kind:'uno',at:raArmUnoSocket('GND-P2'),out:[0,1,0]};
export const bleArmPowerLinks=[
 {id:'positive-feed',label:'Source +6 V → positive splice A',colour:'#c45f65',radius:1.2,bareRadius:.55,why:'Carries actuator current from the separate regulated source into the positive distribution. It never enters Uno 5V or the sensor mini-board.',ends:[banana(0),bleArmSpliceTerminal(0,0)]},
 {id:'negative-feed',label:'Source return → return splice A',colour:'#465064',radius:1.2,bareRadius:.55,why:'Returns actuator current directly to the separate DC source. This heavier return is separate from the thin Uno logic-reference lead.',ends:[banana(1),bleArmSpliceTerminal(2,0)]},
 {id:'positive-bridge',label:'Positive splice A → positive splice B',colour:'#c17873',radius:1.2,bareRadius:.55,why:'Joins the two five-way positive splices. Each splice is internally common; this bridge extends that potential to the second block. Channels 3–5 need this bridge.',ends:[bleArmSpliceTerminal(0,1),bleArmSpliceTerminal(1,0)]},
 {id:'negative-bridge',label:'Return splice A → return splice B',colour:'#60677a',radius:1.2,bareRadius:.55,why:'Joins the two return splices. It carries the return for channels 3–5 and connects splice A to the separate logic reference on splice B.',ends:[bleArmSpliceTerminal(2,1),bleArmSpliceTerminal(3,0)]},
 {id:'logic-reference',label:'Return splice B → Uno GND-P2',colour:'#9b84ba',radius:.45,bareRadius:.27,why:'Gives the servo pulse inputs the Uno/PCA logic reference. It is not the main motor-current return. Without it, the motor rail may exist but the illustrated servo does not accept pulses.',ends:[bleArmSpliceTerminal(3,4,.27),reference]},
] satisfies {id:string;label:string;colour:string;radius:number;bareRadius:number;why:string;ends:[BleArmPowerTerminal,BleArmPowerTerminal]}[];
export function bleArmSpliceContactRadius(bank:number,port:number){for(const l of bleArmPowerLinks)for(const t of l.ends)if(t.bank===bank&&t.port===port)return l.bareRadius;for(let ch=0;ch<6;ch++)for(const positive of[false,true]){const t=bleArmServoTerminal(ch,positive);if(t.bank===bank&&t.port===port)return .27;}return 0;}
export type BleArmPower={fit:Record<string,[number,number]>;levers:number[][]};
export const bleArmPowerInitial=():BleArmPower=>({fit:Object.fromEntries(bleArmPowerLinks.map(l=>[l.id,[0,0]])),levers:bleArmPowerBanks.map(()=>Array(5).fill(0))});
const link=(id:string)=>{const l=bleArmPowerLinks.find(l=>l.id===id);if(!l)throw new RangeError('Unknown actuator connection');return l;};
export function bleArmPowerFitEnd(s:BleArmPower,id:string,end:0|1,value:number,powered=false):BleArmPower{
 if(powered)throw new Error('Switch the USB host and servo source off before changing actuator wiring');const l=link(id);
 if((end!==0&&end!==1)||!Number.isFinite(value)||value<0||value>12)throw new RangeError('Use an actuator end and 0–12 mm travel');const terminal=l.ends[end];
 if(terminal.kind==='clamp'&&s.levers[terminal.bank!][terminal.port!]!==1)throw new Error('Open this port lever fully before moving its conductor');
 const pair:[number,number]=[...s.fit[id]];pair[end]=value;return{...s,fit:{...s.fit,[id]:pair}};
}
export function bleArmPowerLever(s:BleArmPower,bank:number,port:number,value:number,powered=false):BleArmPower{
 if(powered)throw new Error('Switch both sources off before moving a splice lever');bleArmSpliceTerminal(bank,port);
 if(!Number.isFinite(value)||value<0||value>1)throw new RangeError('Use a finite closed-to-open lever position');
 if(value<s.levers[bank][port])for(const l of bleArmPowerLinks)l.ends.forEach((t,end)=>{if(t.bank===bank&&t.port===port&&s.fit[l.id][end]!==0)throw new Error('Seat the conductor fully before closing its lever');});
 const row=[...s.levers[bank]];row[port]=value;return{...s,levers:s.levers.map((r,i)=>i===bank?row:r)};
}
export function bleArmPowerConnected(s:BleArmPower,id:string){const l=link(id);return l.ends.every((t,end)=>s.fit[id][end]===0&&(t.kind!=='clamp'||s.levers[t.bank!][t.port!]===0));}
/** Accepted fully seated/clamped teaching connections; no parasitic or live
 * unclamped-contact behavior, current draw, torque or electrical transients. */
export function bleArmPowerRoutes(s:BleArmPower){
 const positive=bleArmPowerConnected(s,'positive-bridge'),negative=bleArmPowerConnected(s,'negative-bridge'),reference=bleArmPowerConnected(s,'logic-reference');
 const channels:RaServoLead[]=Array.from({length:6},(_,ch)=>({power:ch<3||positive,ground:ch<3||negative,signal:reference&&(ch>=3||negative)}));
 return{sourceReady:bleArmPowerConnected(s,'positive-feed')&&bleArmPowerConnected(s,'negative-feed'),channels};
}
export function bleArmPowerTerminalPose(t:BleArmPowerTerminal,withdrawal:number){
 if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12)throw new RangeError('Actuator end outside seating travel');const at=new Vector3(...t.at).addScaledVector(new Vector3(...t.out),withdrawal),exit=at.clone();if(t.kind==='banana')exit.addScaledVector(new Vector3(...t.out),22);if(t.kind==='uno')exit.y+=9.3;return{at,exit};
}
export class BleArmPowerArch extends Curve<Vector3>{
 constructor(readonly points:Vector3[]){super();this.arcLengthDivisions=512;}
 getPoint(t:number,target=new Vector3()){const u=1-t,w=[u**5,5*u**4*t,10*u**3*t*t,10*u*u*t**3,5*u*t**4,t**5];target.set(0,0,0);this.points.forEach((p,i)=>target.addScaledVector(p,w[i]));return target;}
}
const v=(p:PowerPoint)=>new Vector3(...p),arch=(points:PowerPoint[])=>new BleArmPowerArch(points.map(v));
export type BleArmPowerProfile={height:number;side:number};
export const bleArmPowerProfiles:BleArmPowerProfile[]=[{height:40,side:0},{height:50,side:0},{height:20,side:12},{height:24,side:12},{height:120,side:0}];
function path(index:number,fit:readonly number[],height:number){
 const l=bleArmPowerLinks[index],a=bleArmPowerTerminalPose(l.ends[0],fit[0]).exit,b=bleArmPowerTerminalPose(l.ends[1],fit[1]).exit,c=new CurvePath<Vector3>();
 if(index<2){const negative=index===1,x=negative?55:35,lane=negative?140:120,A:PowerPoint=[x,13,-58],B:PowerPoint=[lane,20,70],C:PowerPoint=[-77,b.y,negative?164:78];c.add(new LineCurve3(a,v(A)));c.add(arch([A,[x,13,-53],[lane,height,-53],[lane,height,0],[lane,20,50],B]));c.add(arch([B,[lane,20,80],[negative?lane:90,50+index*10,negative?180:110],[-50,50+index*10,negative?190:110],[-77,b.y,negative?180:70],C]));c.add(new LineCurve3(v(C),b));
 }else if(index<4){const t=l.ends[0],out=v(t.out),A=v(t.at).addScaledVector(out,18),B=v(l.ends[1].at).addScaledVector(out,18),side=bleArmPowerProfiles[index].side;c.add(new LineCurve3(a,A));c.add(new BleArmPowerArch([A,A.clone().addScaledVector(out,6),A.clone().lerp(B,.3).addScaledVector(out,side).add(new Vector3(0,height,0)),A.clone().lerp(B,.7).addScaledVector(out,side).add(new Vector3(0,height,0)),B.clone().addScaledVector(out,6),B]));c.add(new LineCurve3(B,b));
 }else{const A:PowerPoint=[-13,a.y,164],B:PowerPoint=[b.x,40,b.z];c.add(new LineCurve3(a,v(A)));c.add(arch([A,[-13,a.y,176],[-30,height,230],[-135,height,230],[b.x,52,b.z],B]));c.add(new LineCurve3(v(B),b));}
 return c;
}
export const bleArmPowerLengths=bleArmPowerLinks.map((_,i)=>path(i,[0,0],bleArmPowerProfiles[i].height).getLength());
/** Authored prepared service lengths, maintained through independent fitting. */
export function bleArmPowerCurve(index:number,fit:readonly number[]){
 if(!bleArmPowerLinks[index]||fit.length!==2||fit.some(v=>!Number.isFinite(v)||v<0||v>12))throw new RangeError('Invalid actuator cable pose');const initial=bleArmPowerProfiles[index].height;if(fit.every(v=>v===0))return path(index,fit,initial);
 let low=initial,high=500;for(let n=0;n<26;n++){const mid=(low+high)/2;if(path(index,fit,mid).getLength()<bleArmPowerLengths[index])low=mid;else high=mid;}return path(index,fit,(low+high)/2);
}
export const bleArmPowerParts=[
 ...raArmSupplyParts.filter(p=>p.id==='ra-supply-case'||p.id==='ra-supply-display'||p.id==='ra-supply-switch'||p.id.endsWith('-socket')).map(p=>({...p,description:({'ra-supply-case':'An enclosed regulated low-voltage source represents the independent 6 V servo supply. Its mains/internal energy source is not exposed. Match the real six-servo kit peak current, branch wiring and protection; this geometry does not certify a product rating or predict load current.','ra-supply-display':'Shows the 6.00 V teaching setting and output switch state. OUTPUT ON is not proof that the distribution or servo cables are connected.','ra-supply-switch':'Controls the separate actuator source. USB logic, pairing and PWM registers have independent states. Switch both sources off before handling a plug or splice lever.','ra-supply-positive-socket':'Sends actuator power to positive splice A through the red feeder. It never powers Uno 5V or PCA logic VCC.','ra-supply-negative-socket':'Receives motor current directly from return splice A. The thin Uno reference is a separate connection.'} as Record<string,string>)[p.id]})),
 {id:'ble-arm-source-support',label:'Actuator-source support',description:'A low insulating platform supports the enclosed source feet at the same bench datum as the drilled fixture. The platform stands behind the drilled fixture and keeps the source separate from the arm mounting area.'},
 ...bleArmPowerBanks.flatMap((b,bank)=>[
 {id:'ble-arm-splice-'+bank+'-case',label:b.label+' · insulating housing',description:'A five-way lever splice joins all five wire ports to one common conductor. The 221-415-style external envelope follows published dimensions; internal shapes are authored teaching geometry, not manufacturer CAD. The two positive and two return blocks remain electrically separate until their named bridge is fitted.'},
 {id:'ble-arm-splice-'+bank+'-mount',label:b.label+' · mounting cradle',description:'An authored insulating cradle retains the splice on the fixture with a thin bonded pad. The raised lip supports its rear edge without covering a wire entry.'},
 {id:'ble-arm-splice-'+bank+'-bus',label:b.label+' · common contact bar',description:'One metal conductor joins this block’s five cage contacts. It does not connect to the neighboring block without a bridge. Use the illustrative housing cutaway to inspect this internal teaching geometry.'},
 ...Array.from({length:5},(_,port)=>({id:`ble-arm-splice-${bank}-lever-${port}`,label:b.label+' · port '+(port+1)+' lever',description:bleArmPowerPortRoles[bank][port]+'. Open this lever fully with both sources off, insert the prepared conductor to its stop, then close the lever. A connection is accepted only when fully seated and closed. The browser does not simulate partial contact or spring force.'})),
 ]),
 ...bleArmPowerLinks.flatMap(l=>[{id:'ble-arm-power-'+l.id+'-wire',label:l.label+' · jacket',description:l.why+' Its prepared service loop retains its length as either end moves.'},...l.ends.map((t,end)=>({id:'ble-arm-power-'+l.id+'-end-'+end,label:t.label+' · '+(t.kind==='clamp'?'11 mm prepared conductor':t.kind==='banana'?'4 mm source plug':'male reference plug'),description:l.why+' '+(t.kind==='clamp'?'Open the matching lever before moving the conductor. All 11 mm of prepared metal enter the bore; the insulation reaches the housing.':t.kind==='banana'?'The metal source pin seats inside the actual socket and its grip stays outside.':'This single pin uses the actual Uno GND-P2 socket; it is not a servo supply lead.')}))]),
];
