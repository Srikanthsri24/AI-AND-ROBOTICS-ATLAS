import {CubicBezierCurve3,CurvePath,LineCurve3,Vector3} from 'three';
export type LineUsbMotion={unoWithdrawal:number;bankWithdrawal:number};
export const lineUsbOrigin=[-30.48,42.64,-11.43] as const;
export const lineUsbBankFace=[34,43.8,-90] as const;
export const lineUsbLength=300;
const v=(p:number[])=>new Vector3(...p as [number,number,number]);
/** Prepared upward-exit USB-B cord; units millimetres. This is a geometric
 * teaching cable, not a gravity or USB-compliance simulation. */
export function lineUsbPose(m:LineUsbMotion){
 if([m.unoWithdrawal,m.bankWithdrawal].some(n=>!Number.isFinite(n)||n<0||n>16))throw new RangeError('USB withdrawal must be 0–16 mm');
 const uno=v([...lineUsbOrigin]);uno.x-=m.unoWithdrawal;
 const bank=v([...lineUsbBankFace]);bank.z-=m.bankWithdrawal;
 const b=uno.clone().add(v([-16.5,17.3,0])),a=bank.clone().add(v([0,0,-26]));
 const curve=(rear:number)=>{
  const path=new CurvePath<Vector3>();
  const start=v([16,65,rear]),corner=v([-65.5,65,rear]),end=v([-65.5,65,-50]);
  path.add(new CubicBezierCurve3(a,v([34,43.8,a.z-12]),v([34,65,rear]),start));
  // A 12 mm rounded corner keeps the cable from forming a sharp elbow.
  const before=corner.clone().add(v([12,0,0])),after=corner.clone().add(v([0,0,12]));
  path.add(new LineCurve3(start,before));
  path.add(new CubicBezierCurve3(before,before.clone().add(v([-6.627417,0,0])),after.clone().add(v([0,0,-6.627417])),after));
  path.add(new LineCurve3(after,end));
  path.add(new CubicBezierCurve3(end,v([-65.5,65,-35]),v([b.x,75,b.z]),b));
  path.arcLengthDivisions=1000;return path;
 };
 let near=-130,far=-250;
 if(curve(near).getLength()>lineUsbLength||curve(far).getLength()<lineUsbLength)throw new RangeError('USB service loop cannot reach');
 for(let i=0;i<30;i++){const mid=(near+far)/2;if(curve(mid).getLength()<lineUsbLength)near=mid;else far=mid;}
 return {uno,bank,a,b,curve:curve((near+far)/2)};
}
const signals=[['vbus','5 V / VBUS'],['d-minus','D− data'],['d-plus','D+ data'],['gnd','USB ground']] as const;
export const lineUsbParts=new Map([
 ...(['a','b'] as const).flatMap(end=>[
  {id:`lf-usb-${end}-shield`,label:`USB-${end.toUpperCase()} · hollow shield`,description:'This hollow metal shell aligns the plug with its matching receptacle. The four signal contacts remain separate from this shield.'},
  {id:`lf-usb-${end}-grip`,label:end==='b'?'Uno · upward-exit grip and strain relief':'Power bank · USB-A grip and strain relief',description:end==='b'?'Hold this insulated grip to insert the USB-B plug horizontally. Its upward cable exit keeps the jacket clear of the left tyre.':'Hold this insulated grip to fit the bank’s rear-facing socket. The strain relief supports the prepared cable.'},
  {id:`lf-usb-${end}-insert`,label:`USB-${end.toUpperCase()} · insulating carrier`,description:'This shaped insulator holds the four contacts apart. Its mating cavity leaves space for the socket tongue.'},
  ...signals.map(([key,label])=>({id:`lf-usb-${end}-${key}`,label:`USB-${end.toUpperCase()} · ${label}`,description:key==='vbus'?'Carries bank-derived 5 V to the Uno USB input. Motor VM stays on the separate AA supply.':key==='gnd'?'Returns USB supply current to the bank. The wired Uno and driver share the circuit reference.':'One of the differential data conductors. A real computer uses this pair for upload and serial communication; this power bank cannot program the Uno.'})),
 ]),
 ...signals.flatMap(([,label],i)=>[
  {id:`room-uno-usb-contact-${i+1}`,label:`Uno USB socket · ${label}`,description:'This actual receptacle contact meets the corresponding USB-B plug finger. Insulating plastic separates it from the neighbouring contacts.'},
  {id:`lf-logic-usb-contact-${i+1}`,label:`Bank USB socket · ${label}`,description:i===0?'The enabled source supplies 5 V here. The actual plug contact must meet this pad.':i===3?'USB supply return: this actual pad meets the plug ground finger.':'Physical USB data-position pad; this bank is a power source, not an upload host.'},
 ]),
 {id:'lf-usb-cord',label:'Prepared 300 mm USB cable',description:'This continuous cable connects the two moulded plugs. Its service loop changes shape while preserving length and both actual strain-relief endpoints. The route is still undergoing physical clearance verification.'},
].map(p=>[p.id,p] as const));
