import {CurvePath,CubicBezierCurve3,LineCurve3,Vector3} from 'three';
import {greenhouseBench as bench} from './greenhouse-bench-layout';
import {carMiniHole} from './bluetooth-mini-breadboard';
import {greenhouseSoilWithdrawal} from './greenhouse-soil-harness';
import type {GreenhousePart} from './greenhouse-ethernet';
export const greenhouseSupplyCableDiameter=3.5;
export const greenhouseSupplyLayout={adapter:[-205,15,55] as const,source:[-250,15,105] as const,plugTravel:16};
export const greenhouseSupplyTerminals=[{polarity:'positive',x:-3.5},{polarity:'negative',x:3.5}] as const;
export type GreenhouseSupplyPolarity=typeof greenhouseSupplyTerminals[number]['polarity'];
export const greenhouseSupplyHeaderClampOffset=.08;
export function greenhouseSupplyWorld(p:readonly[number,number,number]):[number,number,number]{const a=greenhouseSupplyLayout.adapter;return[a[0]+p[2],a[1]+p[1],a[2]-p[0]];}
export function greenhouseSupplyHeaderContact(p:GreenhouseSupplyPolarity){const t=greenhouseSupplyTerminals.find(t=>t.polarity===p)!;return new Vector3(...greenhouseSupplyWorld([t.x,4.27,16]));}
export function greenhouseSupplyBoardContact(p:GreenhouseSupplyPolarity){const q=carMiniHole(p==='positive'?9:12,-1,0);return new Vector3(...q.map((v,i)=>v*50+bench.breadboard[i]) as [number,number,number]);}
export type GreenhouseSupplyState={feeds:Readonly<Record<GreenhouseSupplyPolarity,readonly[number,number]>>;barrel:number};
export function greenhouseSupplyPose(cursor:number):GreenhouseSupplyState{if(!Number.isFinite(cursor)||cursor<0||cursor>5)throw new RangeError('Invalid load supply fitting progress');const phase=(n:number)=>Math.max(0,Math.min(1,cursor-n));return{feeds:{positive:[phase(0),phase(1)],negative:[phase(2),phase(3)]},barrel:phase(4)};}
export function greenhouseSupplyClampRelease(state:GreenhouseSupplyState){return Object.fromEntries(greenhouseSupplyTerminals.map(t=>{const p=state.feeds[t.polarity][0],v=Math.max(0,Math.min(1,p/.1,(1-p)/.1));return['greenhouse-load-supply-'+t.polarity,.8*v*v*(3-2*v)];}));}
export const greenhouseSupplyWithdrawal=(phase:number)=>greenhouseSoilWithdrawal(phase)*5/6;
const dressing={positive:{x:-20,extra:20},negative:{x:25,extra:20}};
function feedRoute(p:GreenhouseSupplyPolarity,phases:readonly[number,number],height:number){const a=greenhouseSupplyHeaderContact(p).add(new Vector3(8.2+greenhouseSupplyWithdrawal(phases[0]),0,0)),dest=greenhouseSupplyBoardContact(p),b=dest.clone().add(new Vector3(0,7.2+greenhouseSoilWithdrawal(phases[1]),0)),exit=a.clone().add(new Vector3(2,0,0)),up=a.clone().add(new Vector3(4,6,0)),top=b.clone().add(new Vector3(0,4,0)),path=new CurvePath<Vector3>();path.add(new LineCurve3(a,exit));path.add(new CubicBezierCurve3(exit,exit.clone().add(new Vector3(2,0,0)),up.clone().add(new Vector3(0,-2,0)),up));path.add(new CubicBezierCurve3(up,up.clone().setY(height),new Vector3(b.x+dressing[p].x,height,b.z),top));path.add(new LineCurve3(top,b));path.arcLengthDivisions=1600;path.updateArcLengths();return path;}
const lengths=new Map<GreenhouseSupplyPolarity,number>();
export function greenhouseSupplyFeedLength(p:GreenhouseSupplyPolarity){let length=lengths.get(p);if(length===undefined){length=Math.ceil(Math.max(...[[0,0],[0,1],[1,0],[1,1]].map(v=>feedRoute(p,v as [number,number],55).getLength()))/10)*10+dressing[p].extra;lengths.set(p,length);}return length;}
export function greenhouseSupplyFeed(p:GreenhouseSupplyPolarity,state:GreenhouseSupplyState){const phases=state.feeds[p],dest=greenhouseSupplyBoardContact(p),length=greenhouseSupplyFeedLength(p);let lo=Math.max(32,dest.y+12+greenhouseSoilWithdrawal(phases[1])),hi=200;for(let i=0;i<34;i++){const mid=(lo+hi)/2;if(feedRoute(p,phases,mid).getLength()<length)lo=mid;else hi=mid;}return feedRoute(p,phases,(lo+hi)/2);}
/** Supplied sealed low-voltage cord. Only its dry exterior and plug are handled. */
function cordRoute(withdrawal:number,bow:number){const a=new Vector3(...greenhouseSupplyWorld([0,7,-47-withdrawal])),port=new Vector3(-250,33,75),front=new Vector3(-250,33,70),middle=new Vector3(-258,28,35-bow),left=new Vector3(-276,25,45),path=new CurvePath<Vector3>();const landing=a.clone().add(new Vector3(-3,0,0));path.add(new LineCurve3(a,landing));path.add(new CubicBezierCurve3(landing,landing.clone().add(new Vector3(-3,0,0)),left.clone().add(new Vector3(0,0,8)),left));path.add(new CubicBezierCurve3(left,left.clone().add(new Vector3(0,0,-8)),middle.clone().add(new Vector3(-8,0,0)),middle));path.add(new CubicBezierCurve3(middle,middle.clone().add(new Vector3(12,0,0)),front.clone().add(new Vector3(0,0,-10)),front));path.add(new LineCurve3(front,port));path.arcLengthDivisions=2000;path.updateArcLengths();return path;}
export const greenhouseSupplyCordLength=150;
export function greenhouseSupplyCord(withdrawal:number){if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>16)throw new RangeError('Invalid barrel withdrawal');let lo=0,hi=60;if(cordRoute(withdrawal,lo).getLength()>150||cordRoute(withdrawal,hi).getLength()<150)throw new RangeError('Source cord cannot take up fitting travel');for(let i=0;i<34;i++){const mid=(lo+hi)/2;if(cordRoute(withdrawal,mid).getLength()<150)lo=mid;else hi=mid;}return cordRoute(withdrawal,(lo+hi)/2);}
export const greenhouseSupplyParts:readonly GreenhousePart[]=[
 ...[
 ['case','Enclosed 5 V load supply','The sealed example 5 V, 2 A source supplies the pump and fan. Its low-voltage connector is handled with the source switched OFF; internal mains circuitry is not part of this workshop.'],
 ['cord','Low-voltage supply cord','Carries both supply conductors inside the dry outer sheath. Its service bend retains the cord length while the barrel plug moves.'],
 ['grip','Insulated barrel grip','Hold this moulded body to connect or disconnect the low-voltage plug. Keep both sources OFF while fitting the feed wires.'],
 ['plug-negative','Barrel outer negative sleeve','The outer sleeve carries the independent supply return, kept separate from the positive centre contact by its insulating ring.'],
 ['plug-positive','Barrel inner positive contact','The separate inner contact carries positive 5 V to the adapter centre pin.'],
 ['plug-insulator','Barrel contact separator','Keeps the inner positive and outer negative contacts separate.'],
 ['adapter','Centre-positive barrel adapter','The open jack mates with the supplied plug and joins two separate screw-clamp outputs.'],
 ['jack-positive','Adapter positive centre pin','Mates with the inner plug contact and supplies the positive terminal.'],
 ['jack-negative','Adapter outer return contact','Its spring tabs grip the outer plug sleeve and feed the negative terminal.'],
 ['terminal-housing','Insulated supply terminal block','Separate front openings and screw bores keep the two feed contacts apart.'],
 ].map(([suffix,label,description])=>({id:'greenhouse-load-supply-'+suffix,label,description})),
 ...greenhouseSupplyTerminals.flatMap(t=>[
 {id:'greenhouse-load-supply-'+t.polarity,label:(t.polarity==='positive'?'+5 V':'Negative')+' supply clamp',description:'Loosen the matching screw, insert the prepared male pin and tighten the clamp. '+(t.polarity==='positive'?'This feed goes to the separate load-positive strip A10.':'This feed goes to load-negative strip A13; the common-reference jumper joins the Uno ground.')},
 {id:'greenhouse-load-supply-'+t.polarity+'-screw',label:(t.polarity==='positive'?'+':'−')+' clamp screw',description:'This slotted screw lifts during insertion, then closes onto the metal pin. The plastic grip stays outside the opening.'},
 {id:'greenhouse-load-feed-'+t.polarity,label:(t.polarity==='positive'?'Red load-positive':'Black load-return')+' feed',description:'A separate prepared '+greenhouseSupplyFeedLength(t.polarity)+' mm lead links its supply clamp to breadboard '+(t.polarity==='positive'?'A10':'A13')+'.'},
 ...[0,1].map(i=>({id:'greenhouse-load-feed-'+t.polarity+'-end-'+i,label:(i===0?'Supply clamp':'Breadboard '+(t.polarity==='positive'?'A10':'A13'))+' · '+t.polarity+' feed end',description:i===0?'Fit the square metal pin through the correct terminal opening and tighten the screw. Hold the plastic grip outside the block.':'Seat this male pin in the stated load strip. The independent load-positive strip stays separate from sensor 5 V.'})),
 ]),
];
