import {mpuBoardParts,mpuMounts} from './mpu6050-board';
import {motionTetherPadMounts} from './motion-tether-stations';
import {Quaternion,Vector3} from 'three';
import type {MotionRaw} from './motion-pick-controller';

export const motionPadBoardAt=[0,8.8,-10] as const;
export const motionPadButtons=[{id:'motion-pad-enable',label:'ENABLE · D2',x:-24,z:18},{id:'motion-pad-grip',label:'GRIP MODE · D3',x:24,z:18}] as const;
export const motionPadWireFeeds=[{x:-4,z:10,r:1.1},{x:4,z:10,r:1.1}];
export const motionPadHoles=[...motionTetherPadMounts,...motionPadWireFeeds,...mpuMounts.map(m=>({x:m.x,z:m.z-10,r:1.1})),...motionPadButtons.flatMap(b=>[-3.81,3.81].flatMap(x=>[-2.54,2.54].map(z=>({x:b.x+x,z:b.z+z,r:.5}))))];
/** PCB X maps to model X, PCB Y to -Z, PCB Z to +Y. This vector is
 * rotated onto world-up by the pad component, preserving both atan2 slopes. */
export function motionPadGravity(raw:MotionRaw):readonly[number,number,number]{return [raw[0],raw[2],-raw[1]];}
const descriptions:Record<string,string>={
 'U1':'This MPU-6050 contains accelerometers and gyroscopes. This project reads only the six accelerometer bytes starting at 0x3B. Gravity direction supplies pitch and roll; no gyro-rate fusion is used.',
 'R2':'This fitted 10 kΩ pull-down selects address 0x68. The retained sketch directly wakes and reads that address; the AD0 pad stays unconnected.',
 'axis-print':'Printed X and Y identify the two handheld tilt axes; Z points out of the board. Keep it face-up. The sketch calculates atan2(X,Z) and atan2(Y,Z), then subtracts the startup offsets.',
};
export const motionPadParts=[
 ...mpuBoardParts.map(p=>{const suffix=p.id.replace('balance-imu-','');return {id:p.id.replace('balance-imu','motion-pad-imu'),label:p.label,description:descriptions[suffix]??(suffix.startsWith('pad-')?'This exposed auxiliary pad is unused by the motion-control polling sketch. The six-pin header supplies the required power and I²C connections.':p.description)};}),
 {id:'motion-pad-card',label:'Handheld controller support',description:'A stiff 100 × 70 mm support keeps the sensor and buttons together. The holes align with the sensor mounts, tactile-switch leads and the two later tether-retainer frames. This is the handheld pad, not the rover chassis.'},
 {id:'motion-pad-spacers',label:'Four bored sensor spacers',description:'Six-millimetre spacers support the underside of the sensor above the card. Their open bores align with the PCB holes and the M2 retaining screws.'},
 {id:'motion-pad-screws',label:'M2 retaining screws',description:'Four nominal 14 mm screws pass through the board, six-millimetre spacers and four-millimetre support card. Their shanks extend through separate underside nuts; fine thread flanks and torque are not modeled.'},
 {id:'motion-pad-nuts',label:'Four underside M2 retaining nuts',description:'These hollow hex nuts fit from below against the card underside. They retain the sensor screws without passing their wider bodies through the small board or card holes. Keep the sensor board level while securing it.'},
 ...motionPadButtons.flatMap(b=>[
  {id:b.id,label:b.label,description:b.id==='motion-pad-enable'?'Hold Enable to permit a drive or gripper command. D2 uses INPUT_PULLUP; pressing connects it to common GND. Release it during calibration and before changing mode.':'Hold Gripper mode to select lift/jaw control on D3. It is a momentary input, not a software toggle. Changing its state while Enable is held stops output until Enable is released.'},
  {id:b.id+'-tabs',label:b.label+' · insulating retaining tabs',description:'Two instructor-prepared insulating tabs bond the switch body sidewalls to the support card. They keep the button in place while its cap is pressed, and leave all four metal terminals exposed. The thin folded shapes are authored kit geometry, not an adhesive-strength rating.'},
  {id:b.id+'-leads',label:b.label+' · switch leads',description:'The two leads on each side of this four-leg tactile switch are internally common. Pressing bridges opposite sides. Wire one side to the named input and the opposite side to GND; choosing two already-common leads would leave the input permanently low.'},
 ]),
];

export function motionPadRotation(raw:MotionRaw=[0,0,16384]){const g=new Vector3(...motionPadGravity(raw));return g.lengthSq()?new Quaternion().setFromUnitVectors(g.normalize(),new Vector3(0,1,0)):new Quaternion();}
