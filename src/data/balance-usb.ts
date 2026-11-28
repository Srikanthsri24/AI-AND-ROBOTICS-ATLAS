import{CatmullRomCurve3,Vector3}from'three';import uno from'./uno-r3-board-layout.json';import{balanceBoards}from'./balance-robot-electronics';import{balancePower}from'./balance-robot-power';
const socket=uno.elements.find(e=>e.name==='X2')!,at=balanceBoards.uno.at;
export const balanceUsbUnoFace=[at[0]+Number(socket.x)-34.29-8,at[1]+6.3,at[2]+26.67-Number(socket.y)]as const;
export const balanceUsbSourceFace=balancePower.logicPort;
function travel(v:number){if(!Number.isFinite(v)||v<0||v>12)throw new RangeError('USB withdrawal must be 0–12 mm');}
function pose(b:number,a:number,bulge:number){const uno=new Vector3(...balanceUsbUnoFace).add(new Vector3(-b,0,0)),source=new Vector3(...balanceUsbSourceFace).add(new Vector3(0,0,-a)),start=uno.clone().add(new Vector3(-24,0,0)),end=source.clone().add(new Vector3(0,0,-24)),curve=new CatmullRomCurve3([start,start.clone().add(new Vector3(-10,0,0)),new Vector3(-90-bulge,117.3,-24),new Vector3(-92-bulge,114.5,-80),new Vector3(-48,111.8,-110),end.clone().add(new Vector3(0,0,-16)),end],false,'centripetal');curve.arcLengthDivisions=1000;return{uno,source,start,end,curve};}
export const balanceUsbLength=pose(0,0,0).curve.getLength();
/** The outboard loop pays in/out rather than stretching the cable jacket. */
export function balanceUsbPose(unoWithdrawal=0,sourceWithdrawal=0){travel(unoWithdrawal);travel(sourceWithdrawal);let low=-20,high=100;if(pose(unoWithdrawal,sourceWithdrawal,low).curve.getLength()>balanceUsbLength||pose(unoWithdrawal,sourceWithdrawal,high).curve.getLength()<balanceUsbLength)throw Error('USB service loop cannot accommodate withdrawal');let result=pose(unoWithdrawal,sourceWithdrawal,0);for(let i=0;i<28;i++){const mid=(low+high)/2;result=pose(unoWithdrawal,sourceWithdrawal,mid);if(result.curve.getLength()<balanceUsbLength)low=mid;else high=mid;}return{...result,length:balanceUsbLength,unoWithdrawal,sourceWithdrawal};}
export function balanceUsbContacts(unoWithdrawal=0,sourceWithdrawal=0){travel(unoWithdrawal);travel(sourceWithdrawal);return{uno:Math.min(6.75,3.8-unoWithdrawal)-Math.max(.25,-.8-unoWithdrawal),source:Math.min(5.5,3.8-sourceWithdrawal)-Math.max(1,-5-sourceWithdrawal)};}
export function balanceUsbPowered(sourceOn:boolean,unoWithdrawal=0,sourceWithdrawal=0){if(typeof sourceOn!=='boolean')throw new RangeError('Boolean source state required');const c=balanceUsbContacts(unoWithdrawal,sourceWithdrawal);return sourceOn&&c.uno>1e-8&&c.source>1e-8;}
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function balanceUsbInsertionWithdrawals(progress:number){if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('USB fitting progress must be 0–1');return{unoWithdrawal:12*(1-ease(progress*2)),sourceWithdrawal:12*(1-ease((progress-.5)*2))};}
export function balanceUsbInsertion(progress:number){const p=balanceUsbInsertionWithdrawals(progress);return balanceUsbPose(p.unoWithdrawal,p.sourceWithdrawal);}
export const balanceUsbParts=[
 {id:'balance-usb-cable',label:'USB-A to USB-B cable jacket',description:'The continuous jacket follows the outside of the left and rear frame, clear of the corner posts. Its service loop pays in and out as the plugs move; it does not stretch. A source bank supplies power, while a computer is used for sketch upload.'},
 ...(['a','b']as const).flatMap(type=>[
  {id:`balance-usb-${type}-shield`,label:`USB-${type.toUpperCase()} plug shield`,description:type==='a'?'The flat metal sleeve enters the rear-facing logic-source outlet. Its hollow wall clears the insulated tongue and is separate from the four power/data contacts.':'The keyed metal sleeve enters the Uno USB-B receptacle from the side. Its clipped corners and hollow centre clear the receptacle insert.'},
  {id:`balance-usb-${type}-grip`,label:`USB-${type.toUpperCase()} moulded grip and boot`,description:'Hold the ribbed insulated grip when inserting or withdrawing this plug. Its hollow tapered boot supports the cable jacket, keeping the cable end attached during fitting.'},
  {id:`balance-usb-${type}-contacts`,label:`USB-${type.toUpperCase()} four-contact insert`,description:'Four separate metal pads sit on the insulating insert. Power continuity requires actual axial pad overlap at both plugs. The source output alone cannot energise a disconnected Uno. Inspect these contacts before seating the plug.'},
 ]),
]as const;
