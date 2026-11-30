import {CubicBezierCurve3,Vector3} from 'three';
import driver from './tap-mosfet-layout.json';
import uno from './uno-r3-board-layout.json';
import {refillDriver,refillUno} from './tank-refill-electronics';
const pad=driver.pads.find(p=>p.element==='JP3'&&p.name==='1')!,socket=uno.headers.find(h=>h.name==='GND-P2')!;
export const refillReferenceBase:[number,number,number]=[refillDriver[0]+pad.x-12.7,refillDriver[1]+.8,refillDriver[2]+8.89-pad.y];
export const refillReferenceFemale:[number,number,number]=[refillReferenceBase[0],refillReferenceBase[1]+7.7,refillReferenceBase[2]];
export const refillReferenceUno:[number,number,number]=[refillUno[0]+socket.x-34.29,refillUno[1]+9.3,refillUno[2]+26.67-socket.y];
const start=new Vector3(refillReferenceFemale[0],refillReferenceFemale[1]+5.2,refillReferenceFemale[2]),end=new Vector3(refillReferenceUno[0],refillReferenceUno[1]+7,refillReferenceUno[2]);
export const refillReferenceCurve=new CubicBezierCurve3(start,start.clone().add(new Vector3(0,35,0)),end.clone().add(new Vector3(0,35,0)),end);
export const refillReferenceParts=[
 {id:'refill-ground-header',label:'Prepared GND header',description:'An instructor-prepared single square pin passes through the actual JP3 GND bore. Its pierced insulating base rests on the board; solder retains the pin below the PCB.',connection:'Only JP3 pin 1 is fitted. The neighbouring VIN, SIG and OUT breakout holes remain unused. This header provides the Uno signal reference.'},
 {id:'refill-ground-reference',label:'Uno GND → driver GND',description:'This separate black jumper joins the controller reference to driver ground. It does not connect the two positive supplies.',connection:'Uno GND-P2 → female jumper → GND-only driver header. The motor return will take its direct independent-supply path through the keyed black lead.'},
 {id:'refill-ground-female',label:'Driver GND socket',description:'The actual open insulating sleeve slides over the header. Paired metal leaves grip its square pin; the internal bridge meets the pin tip.',connection:'This end receives the GND-only header. Its boot joins the black reference wire.'},
 {id:'refill-ground-male',label:'Uno GND-P2 pin',description:'A separate male pin inserts below the actual Uno GND-P2 socket top; its insulating boot remains above the housing.',connection:'GND-P2 is the second adjacent power-header ground. The sensor distribution already uses GND-P1.'},
];
/** The prepared header stays fixed; only the jumper contacts and slack move. */
export function refillReferenceRoute(femaleLift=0,unoLift=0){if(!Number.isFinite(femaleLift)||!Number.isFinite(unoLift)||femaleLift<0||femaleLift>12||unoLift<0||unoLift>12)throw new RangeError('Invalid ground reference placement');if(femaleLift===0&&unoLift===0)return refillReferenceCurve;const a=start.clone().add(new Vector3(0,femaleLift,0)),b=end.clone().add(new Vector3(0,unoLift,0)),make=(height:number)=>new CubicBezierCurve3(a,a.clone().add(new Vector3(0,height,0)),b.clone().add(new Vector3(0,height,0)),b),length=refillReferenceCurve.getLength();let low=0,high=100;for(let i=0;i<28;i++){const middle=(low+high)/2;if(make(middle).getLength()<length)low=middle;else high=middle;}return make((low+high)/2);}
