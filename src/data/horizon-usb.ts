import{CatmullRomCurve3,Vector3}from'three';import layout from'./uno-r3-board-layout.json';import{horizonCircuitLayout}from'./horizon-circuit';import{tapUsbParts,tapUsbRequestedAdvance,type TapUsbMotion}from'./tap-usb';
import type{HorizonPoint as P}from'./horizon-optics';
const socket=layout.elements.find(e=>e.name==='X2')!;
export const horizonUsbComputerOffset:P=[355,6,-130];
export const horizonUsbHostFace:P=[-65,22,-140];
export const horizonUsbUnoFace:P=[horizonCircuitLayout.uno[0]+Number(socket.x)-34.29-8,horizonCircuitLayout.uno[1]+6.3,horizonCircuitLayout.uno[2]+26.67-Number(socket.y)];
export const horizonUsbLength=350;
export const horizonUsbInitial=():TapUsbMotion=>({unoWithdrawal:12,hostWithdrawal:12});
export function horizonUsbTick(s:TapUsbMotion,ms:number,requested:boolean,paused=false){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound USB frames');return paused?s:tapUsbRequestedAdvance(s,ms,requested);}
export const horizonUsbConnected=(s:TapUsbMotion,requested:boolean)=>requested&&s.unoWithdrawal===0&&s.hostWithdrawal===0;
/** An authored service loop on the worktop; its illustrated jacket length stays
 * fixed while both plugs slide along their socket axes from supported parking rests. */
export function horizonUsbPose(unoWithdrawal:number,hostWithdrawal=0){
 if([unoWithdrawal,hostWithdrawal].some(n=>!Number.isFinite(n)||n<0||n>12))throw new RangeError('USB withdrawal0…12mm');
 const uno:P=[horizonUsbUnoFace[0]-unoWithdrawal,horizonUsbUnoFace[1],horizonUsbUnoFace[2]],host:P=[horizonUsbHostFace[0]+hostWithdrawal,horizonUsbHostFace[1],horizonUsbHostFace[2]],points=(slack:number):P[]=>[[uno[0]-24,uno[1],uno[2]],[uno[0]-32,uno[1],uno[2]],[20,15,-105],[30+slack,8,-190],[-15,22,-190],[-25,22,-140],[host[0]+32,host[1],host[2]],[host[0]+24,host[1],host[2]]];
 const length=(slack:number)=>{const c=new CatmullRomCurve3(points(slack).map(p=>new Vector3(...p)),false,'centripetal');c.arcLengthDivisions=200;return c.getLength();};let low=0,high=150;if(length(low)>horizonUsbLength||length(high)<horizonUsbLength)throw new RangeError('Prepared USB cord cannot reach');for(let i=0;i<28;i++){const m=(low+high)/2;if(length(m)<horizonUsbLength)low=m;else high=m;}return{uno,host,points:points((low+high)/2)};
}
export const horizonUsbParts=tapUsbParts.map(p=>({id:p.id.replace(/^tap-/,'horizon-'),label:p.id==='tap-host-display'?'Single-axis tracker · Serial Monitor':p.label,what:p.id==='tap-host-display'?'The actual sketch logs each heading and averaged count, then the retained heading.':p.what,connection:p.id==='tap-host-body'?'This local computer represents Arduino IDE. Download automatic_solar_sweep.ino for a physical Uno; browser upload is a rehearsal.':p.id==='tap-host-input'?'Use Arduino C++, select Arduino Uno and its serial port, and open Serial Monitor at115200 baud. Install the Servo library in Library Manager if it is not already available.':p.id==='tap-host-display'?'A heading log is a software command. Compare the actual moving sensor pose and wiring before accepting a scan.':p.id==='tap-usb-cable'?'Illustrated350mm USB data cord: computer → Uno logic and sensor5V only. The separate servo source supplies motor power.':p.id==='tap-host-platform'?'The computer platform feet meet the extended worktop; its top supports the computer base.':p.connection}));

export const horizonUsbPlatformBounds={min:[-200,6,-225]as P,max:[-30,16,-95]as P};
export const horizonUsbRests=[{id:'horizon-usb-b-rest',label:'Uno-end parking rest',at:[horizonUsbUnoFace[0]-24,3.9,horizonUsbUnoFace[2]]as P,size:[10,7.8,15]as P},{id:'horizon-usb-a-rest',label:'Computer-end parking rest',at:[horizonUsbHostFace[0]+24,17,horizonUsbHostFace[2]]as P,size:[8,2,15]as P}];
export const horizonUsbRestParts=horizonUsbRests.map(p=>({id:p.id,label:p.label,what:'An authored support keeps the disconnected plug grip resting on the bench instead of floating.',connection:p.id==='horizon-usb-b-rest'?'The7.8mm rest touches the free Uno grip underside. The inserted grip slides clear of it.':'This2mm rest stands on the computer platform and touches the free host grip underside. The inserted grip slides clear.'}));
