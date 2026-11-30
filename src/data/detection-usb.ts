import{detectionClockStep,detectionMotionFraction}from'./detection-motion-clock';
import{CatmullRomCurve3,Vector3}from'three';
import uno from'./uno-r3-board-layout.json';
import{detectionReader}from'./detection-reader-layout';
import{detectionBenchLayout}from'./detection-bench-wires';
type P=[number,number,number];
const socket=uno.elements.find(e=>e.name==='X2')!;
export const detectionComputer={centre:[-110,0,-370]as P,width:260,depth:180,hingeZ:-448,screenHeight:170};
export const detectionUsbUnoFace:P=[detectionBenchLayout.reader[0]+Number(socket.x)-34.29-8,detectionReader.unoY+6.3,detectionBenchLayout.reader[2]+26.67-Number(socket.y)];
export const detectionUsbHostFace:P=[20,6,-310];
/** Positive overlap of the authored contact fingers, measured axially in mm.
 * No USB enumeration or electrical hot-plug transient is simulated. */
export const detectionUsbContactOverlap=(unoWithdrawal:number,hostWithdrawal:number)=>({uno:Math.max(0,3.55-unoWithdrawal),host:Math.max(0,2.8-hostWithdrawal)});
export function detectionUsbPose(unoWithdrawal:number,hostWithdrawal:number){
 if(![unoWithdrawal,hostWithdrawal].every(n=>Number.isFinite(n)&&n>=0&&n<=12))throw new RangeError('USB withdrawal must be 0–12 mm');
 const uno:P=[detectionUsbUnoFace[0]-unoWithdrawal,detectionUsbUnoFace[1],detectionUsbUnoFace[2]],host:P=[detectionUsbHostFace[0]+hostWithdrawal,detectionUsbHostFace[1],detectionUsbHostFace[2]],start:P=[uno[0]-24,uno[1],uno[2]],end:P=[host[0]+24,host[1],host[2]];
 const path=(bend:number)=>{const curve=new CatmullRomCurve3([start,[start[0]-8,start[1],start[2]],[-105,6,-100],[-150,5,-230],[bend,5,-240],[end[0]+8,end[1],end[2]],end].map(p=>new Vector3(...p)),false,'centripetal');curve.arcLengthDivisions=600;return curve;};
 let low=40,high=260;const length=600;if(path(low).getLength()>length||path(high).getLength()<length)throw Error('USB reference service loop cannot fit');for(let n=0;n<32;n++){const middle=(low+high)/2;if(path(middle).getLength()>length)high=middle;else low=middle;}const curve=path((low+high)/2);return{uno,host,start,end,curve,length:curve.getLength()};
}
export type DetectionUsbState={clockMs:number;unoWithdrawal:number;hostWithdrawal:number;hostOn:boolean;motion:{end:'uno'|'host';from:number;to:number;start:number;duration:number}|null;message:string};
export const detectionUsbInitial=():DetectionUsbState=>({clockMs:0,unoWithdrawal:12,hostWithdrawal:12,hostOn:true,motion:null,message:'Computer is ready; both cable ends remain outside their sockets. Check wiring before the second end engages.'});
export function detectionUsbPowered(s:DetectionUsbState){const c=detectionUsbContactOverlap(s.unoWithdrawal,s.hostWithdrawal);return s.hostOn&&c.uno>1e-8&&c.host>1e-8;}
export function detectionUsbSeated(s:DetectionUsbState){return s.unoWithdrawal===0&&s.hostWithdrawal===0;}
export type DetectionUsbAction='host-in'|'host-out'|'uno-in'|'uno-out'|'host-on'|'host-off';
export function detectionUsbCommand(s:DetectionUsbState,action:DetectionUsbAction,wiringReady:boolean):DetectionUsbState{
 if(action==='host-off')return{...s,hostOn:false,message:'Computer USB source switched off. The Uno has no other supply.'};
 if(s.motion)return{...s,message:'Let the current connector fitting finish before another action.'};
 if(action==='host-on'){if(s.unoWithdrawal<3.55&&s.hostWithdrawal<2.8&&!wiringReady)return{...s,message:'Check all sensor leads and shield configuration before enabling USB power.'};return{...s,hostOn:true,message:'Computer USB source enabled.'};}
 const end=action.startsWith('uno')?'uno':'host',target=action.endsWith('in')?0:12,from=end==='uno'?s.unoWithdrawal:s.hostWithdrawal;
 if(from===target)return{...s,message:'This connector is already at the requested position.'};
 const otherEngaged=end==='uno'?s.hostWithdrawal<2.8:s.unoWithdrawal<3.55;
 if(target===0&&s.hostOn&&otherEngaged&&!wiringReady)return{...s,message:'USB stays disconnected: finish and check the sensor wiring before the final powered connection.'};
 return{...s,motion:{end,from,to:target,start:s.clockMs,duration:1800},message:(target===0?'Seating ':'Withdrawing ')+(end==='uno'?'Uno Type-B':'computer Type-A')+' plug along its socket axis.'};
}
export function detectionUsbAdvance(s:DetectionUsbState,ms:number):DetectionUsbState{if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid USB fitting interval');const clockMs=detectionClockStep(s.clockMs,ms);if(!s.motion)return{...s,clockMs};const m=s.motion,t=detectionMotionFraction(clockMs,m.start,m.duration),p=t*t*(3-2*t),value=t===1?m.to:m.from+(m.to-m.from)*p;return{...s,clockMs,[m.end==='uno'?'unoWithdrawal':'hostWithdrawal']:value,motion:t===1?null:m,message:t===1?'Connector travel complete. '+(m.to===0?'The shell and supported contacts are seated.':'The contact fingers are separated.'):s.message};}
export const detectionUsbParts=[
 ['det-computer-body','Programming laptop chassis','A 260 × 180 mm authored laptop has a real open side port, separate base/cover panels and insulating feet.','The computer represents a USB host. This static frontend does not upload to real hardware.'],
 ['det-computer-keyboard','Arduino programming keyboard','Individual keycaps represent editing the supplied Arduino C++ sketch.','Install the Adafruit PN532 library, select Arduino Uno and the actual serial port, then verify and upload the downloaded sketch in Arduino IDE.'],
 ['det-computer-trackpad','Laptop touchpad','The touchpad sits in the front palm rest.','The surrounding lesson controls explain programming and testing; the model does not operate a real computer.'],
 ['det-computer-hinges','Laptop display hinges','Two metal hinge barrels join the raised display to the base.','The screen is part of the computer, not a sensor output module.'],
 ['det-computer-frame','Laptop display enclosure','The tilted frame supports the separate screen surface.','A fixed authored display angle leaves the keyboard and serial output visible.'],
 ['det-computer-screen','Detection Serial Monitor','Shows radar_edges, sonar_cm and tag_uid as independent fields at 115200 baud.','Use the actual Arduino sketch for a physical kit; browser readings come from the verified teaching reference. No cloud or backend is required.'],
 ['det-computer-port','USB-A computer receptacle','A hollow metal shield and supported tongue accept the four-contact host plug.','USB supplies the Uno, shield and both sensor branches through their checked distribution wires.'],
 ['det-usb-cable','USB data and 5 V cable','A continuous 600 mm reference jacket joins both actual strain reliefs. Its service loop absorbs insertion travel.','Carries power and data. The model keeps length constant without solving cable elasticity or USB protocol timing.'],
 ['det-usb-b-shield','Uno USB-B plug shield','A bevelled hollow shell enters the actual Uno receptacle while its larger grip remains outside.','Fit along the socket axis; the final powered connection is guarded until the sensor wiring is checked.'],
 ['det-usb-b-grip','Uno connector grip and strain relief','The insulated grip supports the cable at the controller.','Handle this grip rather than pulling the jacket.'],
 ['det-usb-b-contacts','Uno USB-B supported contacts','Four supported fingers mate with the Uno socket contacts.','These authored teaching shapes explain mating, not individual USB pin numbering.'],
 ['det-usb-a-shield','Computer USB-A plug shield','The hollow rectangular shell enters the actual side port.','Keep its orientation aligned with the supported socket tongue.'],
 ['det-usb-a-grip','Computer connector grip and strain relief','The host-end grip stays outside the laptop chassis.','The continuous cable leaves the rear of the strain relief.'],
 ['det-usb-a-contacts','Computer USB-A supported contacts','Four separate fingers overlap the corresponding host contacts as the plug seats.','The power reference becomes available only when both ends have positive authored contact overlap and the computer source is on.']
].map(([id,label,description,connection])=>({id,label,description,connection}));
