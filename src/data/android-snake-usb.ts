import {CatmullRomCurve3,Vector3} from 'three';
import uno from './uno-r3-board-layout.json';
import {snakeElectronicsPlacement} from './android-snake-electronics';
import {tapUsbParts} from './tap-usb';
type P=readonly[number,number,number];
const socket=uno.elements.find(e=>e.name==='X2')!,board=snakeElectronicsPlacement.uno;
export const snakeUsbComputerOffset:P=[235,4.5,-170];
export const snakeUsbHostFace:P=[-185,20.5,-180];
export const snakeUsbUnoFace:P=[board[0]+Number(socket.x)-34.29-8,board[1]+6.3,board[2]+26.67-Number(socket.y)];
export const snakeUsbJacketLength=300;
/** A project-specific service loop with axial approaches at both real USB sockets. */
export function snakeUsbPose(withdrawal:number,hostWithdrawal=0){
 if(![withdrawal,hostWithdrawal].every(n=>Number.isFinite(n)&&n>=0&&n<=12))throw new RangeError('USB withdrawal must be 0–12 mm');
 const f=Math.max(0,(hostWithdrawal-6)/6),lift=20*f*f*(3-2*f),uno:P=[snakeUsbUnoFace[0]-withdrawal,snakeUsbUnoFace[1],snakeUsbUnoFace[2]],host:P=[snakeUsbHostFace[0]+hostWithdrawal,snakeUsbHostFace[1]+lift,snakeUsbHostFace[2]];
 const points=(height:number):readonly P[]=>[[uno[0]-24,uno[1],uno[2]],[uno[0]-36,uno[1],uno[2]],[-175,height,-115],[-190,height,-150],[host[0]+44,host[1]+25,host[2]-15],[host[0]+36,host[1],host[2]],[host[0]+24,host[1],host[2]]];
 const length=(h:number)=>new CatmullRomCurve3(points(h).map(p=>new Vector3(...p)),false,'centripetal').getLength();let low=30,high=220;
 if(length(low)>snakeUsbJacketLength||length(high)<snakeUsbJacketLength)throw new RangeError('USB service loop cannot reach this pose');
 for(let i=0;i<32;i++){const h=(low+high)/2;if(length(h)<snakeUsbJacketLength)low=h;else high=h;}
 return{uno,host,points:points((low+high)/2)};
}
export const snakeUsbParts=tapUsbParts.map(part=>({id:part.id.replace(/^tap-/,'snake-'),label:part.label.replace('Automatic tap','Snake'),what:part.id==='tap-host-display'?'Shows the selected snake command and the three simulated shaft positions. The original sketch uses Serial.begin(115200) but does not print these values; this is a workshop inspection display.':part.id==='tap-host-input'?'Represents the computer controls used to open android_snake.ino in Arduino IDE, select Arduino Uno and upload the sketch.':part.what,connection:part.id==='tap-host-body'?'Download android_snake.ino from Program & test. The sketch uses Servo, SoftwareSerial and math.h from the Arduino Uno toolchain. Choose Arduino Uno and the correct USB port, then upload to your physical board.':part.id==='tap-host-display'?'Displayed angles are simulated, not measured servo feedback or serial output from the downloaded sketch.':part.id==='tap-host-input'?'Disconnect servo power before wiring. Centre the real servos at 90° before fastening the horns.':part.id==='tap-usb-cable'?'The illustrated 300 mm jacket retains its length during insertion. USB powers the Uno and radio; the three servos use the separate regulated 5 V source and common ground.':part.connection.replace('tap base feet','snake bench').replace('Uno and the sonar electronics','Uno and Bluetooth radio')}));
