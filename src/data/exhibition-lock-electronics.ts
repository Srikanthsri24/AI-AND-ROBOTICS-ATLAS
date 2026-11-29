import {CatmullRomCurve3,Vector3} from 'three';import uno from './uno-r3-board-layout.json';import {carMiniHole} from './bluetooth-mini-breadboard';
import type {ExhibitWorkshopInput} from './exhibition-lock-workshop';
export type ExhibitPoint=[number,number,number];
export const exhibitElectronics={uno:[-30,16,75],board:[190,6,95],supply:[128,6,36],servoPlug:[125,17,78.5],reedPlug:[104,17,50.5]} as const;
/** Adafruit PID419, viewed upright from the key face; manufacturer Learn pinout.
 * Reference: https://learn.adafruit.com/matrix-keypad/pinouts */
export const exhibitKeypadPins=[{pin:1,role:'R1',uno:'D2'},{pin:2,role:'R2',uno:'D3'},{pin:3,role:'R3',uno:'D5'},{pin:4,role:'R4',uno:'D6'},{pin:5,role:'C1',uno:'A0'},{pin:6,role:'C2',uno:'A1'},{pin:7,role:'C3',uno:'A2'}] as const;
export const exhibitKeypad={width:70,height:77,thickness:1,centre:[186,100,4] as const,tailLength:85,connectorLength:10,bendRadius:10};
const straightEndZ=14.5+(85-38.5-Math.PI*5-10);
export const exhibitKeypadContact=(i:number):ExhibitPoint=>{if(!Number.isInteger(i)||i<0||i>6)throw new RangeError('Unknown keypad contact');return[178.38+i*2.54,13,straightEndZ+10];};
export const exhibitKeypadPlugBack:ExhibitPoint=[186,13,straightEndZ];
/** Centreline stations of the 85 mm cable-plus-connector reference. */
export const exhibitKeypadTailStations=[{y:61.5,z:4.5,ny:0,nz:1},{y:23,z:4.5,ny:0,nz:1},...Array.from({length:24},(_,n)=>{const t=(n+1)/24*Math.PI/2;return{y:23-10*Math.sin(t),z:14.5-10*Math.cos(t),ny:Math.sin(t),nz:Math.cos(t)};}),{y:13,z:straightEndZ,ny:1,nz:0}];
export function exhibitUnoPort(name:string):ExhibitPoint{const p=uno.headers.find(p=>p.name===name);if(!p)throw new RangeError('Unknown Uno socket');return[exhibitElectronics.uno[0]+p.x-34.29,exhibitElectronics.uno[1]+9.3,exhibitElectronics.uno[2]+26.67-p.y];}
export function exhibitBoardPort(column:number,bank:-1|1,row:number):ExhibitPoint{const p=carMiniHole(column,bank,row);return p.map((v,i)=>exhibitElectronics.board[i]+v*50) as ExhibitPoint;}
export function exhibitServoPort(i:number):ExhibitPoint{const p=exhibitElectronics.servoPlug;return[p[0]+(i-1)*2.54,p[1],p[2]+11.5];}
export function exhibitReedPort(i:number):ExhibitPoint{const p=exhibitElectronics.reedPlug;return[p[0]+(i-.5)*2.54,p[1],p[2]+11.5];}
export function exhibitSupplyPort(polarity:'positive'|'negative',index:0|1):ExhibitPoint{const p=exhibitElectronics.supply;return[p[0]+(polarity==='positive'?-9:3)+index*6,p[1]+4.17,p[2]+27.5];}
type End={at:ExhibitPoint;axis:ExhibitPoint;kind:'male'|'clamp';label:string};type Wire={id:string;color:string;from:End;to:End;via:readonly [readonly[number,number],readonly[number,number]]};
const pin=(name:string):End=>({at:exhibitUnoPort(name),axis:[0,1,0],kind:'male',label:'Uno '+name}),board=(c:number,b:-1|1,r:number):End=>({at:exhibitBoardPort(c,b,r),axis:[0,1,0],kind:'male',label:`Breadboard column ${c+1} ${b<0?'rear':'front'} · socket ${r+1}`}),front=(at:ExhibitPoint,label:string):End=>({at,axis:[0,0,1],kind:'male',label}),supply=(p:'positive'|'negative',i:0|1):End=>({at:exhibitSupplyPort(p,i),axis:[0,0,1],kind:'clamp',label:`Servo source ${p==='positive'?'+5 V':'negative'} · terminal ${i+1}`});
export const exhibitJumpers:readonly Wire[]=[
 ...exhibitKeypadPins.map((p,i):Wire=>({id:'keypad-'+p.role,color:['#ae6e6d','#d09f62','#c3ad54','#6e9f75','#65a8b7','#7782af','#ad78b4'][i],from:pin(p.uno),to:front(exhibitKeypadContact(i),`Keypad pin ${p.pin} · ${p.role}`),via:[[-45-i*1.5,126+i*1.5],[150+i*1.5,126+i*1.5]]})),
 {id:'reed-signal',color:'#91939b',from:pin('D4'),to:front(exhibitReedPort(0),'Reed signal plug'),via:[[-50,140],[114,140]]},
 {id:'reed-return',color:'#3b3e47',from:pin('GND-P1'),to:front(exhibitReedPort(1),'Reed return plug'),via:[[-55,143],[110,143]]},
 {id:'servo-signal',color:'#d19a52',from:pin('D9'),to:front(exhibitServoPort(2),'Servo orange · signal'),via:[[-60,146],[125,146]]},
 {id:'servo-positive',color:'#c65260',from:supply('positive',0),to:front(exhibitServoPort(1),'Servo red · +5 V'),via:[[154,111],[126,111]]},
 {id:'servo-return',color:'#795a43',from:supply('negative',0),to:front(exhibitServoPort(0),'Servo brown · return'),via:[[158,115],[123,115]]},
 {id:'common-ground',color:'#484a55',from:supply('negative',1),to:pin('GND-P2'),via:[[151,149],[-64,149]]},
 {id:'red-signal',color:'#ba686b',from:pin('D7'),to:board(4,-1,0),via:[[-40,122],[178,122]]},
 {id:'green-signal',color:'#659d76',from:pin('D8'),to:board(12,-1,0),via:[[-36,119],[201,119]]},
 {id:'red-return',color:'#3d4047',from:board(5,1,0),to:board(0,1,0),via:[[180,124],[170,124]]},
 {id:'green-return',color:'#52545d',from:board(13,1,0),to:board(0,1,1),via:[[203,130],[170,130]]},
 {id:'led-ground',color:'#41434c',from:pin('GND-D'),to:board(0,1,2),via:[[-32,116],[165,116]]},
];
const shifted=(p:ExhibitPoint,a:ExhibitPoint,d:number)=>p.map((v,i)=>v+a[i]*d) as ExhibitPoint;
function route(i:number,a:number,b:number,height:number){const w=exhibitJumpers[i],start=shifted(w.from.at,w.from.axis,a+(w.from.kind==='clamp'?8.5:5.2)),end=shifted(w.to.at,w.to.axis,b+(w.to.kind==='clamp'?8.5:5.2)),points=[start,shifted(start,w.from.axis,3),...w.via.map(([x,z])=>[x,height,z] as ExhibitPoint),shifted(end,w.to.axis,3),end];const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,'centripetal');curve.arcLengthDivisions=180;return curve;}
const cutLengths=exhibitJumpers.map((_,i)=>route(i,12,12,57).getLength()+18);
export function exhibitJumperRoute(i:number,withdrawFrom=0,withdrawTo=0){if(!exhibitJumpers[i]||![withdrawFrom,withdrawTo].every(v=>Number.isFinite(v)&&v>=0&&v<=12))throw new RangeError('Invalid jumper pose');let low=38,high=180;const length=cutLengths[i];if(route(i,withdrawFrom,withdrawTo,low).getLength()>length)throw new RangeError('Prepared cable cannot fit route');for(let n=0;n<32;n++){const mid=(low+high)/2;if(route(i,withdrawFrom,withdrawTo,mid).getLength()<length)low=mid;else high=mid;}const w=exhibitJumpers[i];return{curve:route(i,withdrawFrom,withdrawTo,(low+high)/2),length,from:shifted(w.from.at,w.from.axis,withdrawFrom),to:shifted(w.to.at,w.to.axis,withdrawTo)};}
export function exhibitWiredInput(connected:ReadonlySet<string>,usbOn:boolean,programLoaded:boolean,servoOn:boolean,keys:readonly string[],requestedDoorAngle:number):ExhibitWorkshopInput{const all=(...ids:string[])=>ids.every(id=>connected.has(id));return{usbOn,programLoaded,servoPower:servoOn&&all('servo-positive','servo-return'),servoSignal:all('servo-signal'),commonGround:all('common-ground'),keyCircuit:true,reedCircuit:all('reed-signal','reed-return'),redCircuit:all('red-signal','red-return','led-ground'),greenCircuit:all('green-signal','green-return','led-ground'),keys:keys.filter(key=>{const k='123456789*0#'.indexOf(key);if(k<0)return false;return all('keypad-R'+(Math.floor(k/3)+1),'keypad-C'+(k%3+1));}),requestedDoorAngle};}
