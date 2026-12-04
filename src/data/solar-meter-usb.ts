import{CatmullRomCurve3,Vector3}from'three';
import uno from'./uno-r3-board-layout.json';
import{solarBench,type SolarPoint as P}from'./solar-meter-workbench';
import{tapUsbParts}from'./tap-usb';
const socket=uno.elements.find(e=>e.name==='X2')!;
export const solarUsbComputerOffset:P=[235,6,-180];
export const solarUsbHostFace:P=[-185,22,-190];
export const solarUsbUnoFace:P=[solarBench.uno[0]+Number(socket.x)-34.29-8,solarBench.uno[1]+6.3,solarBench.uno[2]+26.67-Number(socket.y)];
/** Authored 650 mm service cord, routed around the front/left of the solar
 * stand. Its length is a workshop choice, not a manufacturer's specification. */
export const solarUsbJacketLength=650;
export function solarUsbPose(withdrawal:number,hostWithdrawal=0){
 if(![withdrawal,hostWithdrawal].every(n=>Number.isFinite(n)&&n>=0&&n<=12))throw new RangeError('USB withdrawal must be 0–12 mm');
 const f=Math.max(0,(hostWithdrawal-6)/6),lift=20*f*f*(3-2*f),a:P=[solarUsbUnoFace[0]-withdrawal,solarUsbUnoFace[1],solarUsbUnoFace[2]],b:P=[solarUsbHostFace[0]+hostWithdrawal,solarUsbHostFace[1]+lift,solarUsbHostFace[2]];
 const points=(slack:number):readonly P[]=>[[a[0]-24,a[1],a[2]],[a[0]-36,a[1],a[2]],[-44,14,58],[-58,10,125+slack],[-145,10,125+slack],[-150,12,-125],[-125,40,-165],[b[0]+36,b[1],b[2]],[b[0]+24,b[1],b[2]]];
 const length=(n:number)=>new CatmullRomCurve3(points(n).map(p=>new Vector3(...p)),false,'centripetal').getLength();let low=0,high=250;
 if(length(low)>solarUsbJacketLength||length(high)<solarUsbJacketLength)throw new RangeError('Solar USB service loop cannot reach');
 for(let i=0;i<32;i++){const n=(low+high)/2;if(length(n)<solarUsbJacketLength)low=n;else high=n;}
 return{uno:a,host:b,points:points((low+high)/2)};
}
export const solarUsbParts=tapUsbParts.map(part=>({id:part.id.replace(/^tap-/,'solar-'),label:part.id==='tap-host-display'?'Solar meter · Serial Monitor':part.label,what:part.id==='tap-host-display'?'Displays the simulated sketch’s seconds, load voltage, current in mA and power in mW, or its actual setup/read error messages.':part.what,connection:part.id==='tap-host-platform'?'Its four feet rest on the same dry bench plane as the panel stand. It has no electrical role.':part.id==='tap-host-body'?'Download solar_meter.ino in Program & test. Install Adafruit INA219 and Adafruit BusIO, choose Arduino Uno and the correct USB port, then upload to your physical board. The browser does not upload to a real device.':part.id==='tap-host-input'?'Use Arduino C++ in Arduino IDE. Open Serial Monitor at 115200 baud. The sketch sets the INA219 to its 16 V / 400 mA range and samples about once per second.':part.id==='tap-host-display'?'Load power is voltage × current. Values are simulated, not measurements from attached hardware. No sensor found at setup means the sketch halts until reset; a read error retains the previous valid sample as history.':part.id==='tap-usb-cable'?'The illustrated 650 mm jacket retains its length during seating. USB powers only the Uno and INA219 logic. The panel powers the resistor load through the shunt; solar positive never connects to Uno 5 V.':part.connection}));
