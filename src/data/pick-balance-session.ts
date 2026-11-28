/** Execution model for the downloadable directory-36 sketch. Motor power and
 * mechanical response are separate: these values are controller requests. */
export type PickBalanceInput={usb:boolean;balanceSelector:boolean;deviceAvailable:boolean;tiltDeg:number;gyroDegPerSec:number;accelNorm?:number};
export type PickBalanceProbe=(atMs:number)=>{tiltDeg:number;gyroDegPerSec:number;accelNorm?:number};
export type PickBalanceSession={clockMs:number;nextLoopMs:number;remainderMs:number;mode:'off'|'pick'|'balance';initialized:boolean;standby:boolean;queue:string;pick:number;stepAt:number;testMotor:-1|0|1;testAt:number;wheel:number;servo:readonly[number|null,number|null];frequencyHz:number;armed:boolean;armRequested:boolean;pitch:number;integral:number;gyroBias:number;level:number;lastSampleUs:number;reportAt:number;calibration:null|{startMs:number;nextMs:number;count:number;total:number;lastTilt:number};rows:readonly string[];nextWriteId:number;writes:readonly{id:number;atMs:number;channel:0|1;pulseUs:number}[]};
export const pickBalanceInput:PickBalanceInput={usb:false,balanceSelector:false,deviceAvailable:true,tiltDeg:0,gyroDegPerSec:0};
export function pickBalanceSessionInitial():PickBalanceSession{return{clockMs:0,nextLoopMs:0,remainderMs:0,mode:'off',initialized:false,standby:false,queue:'',pick:-1,stepAt:0,testMotor:-1,testAt:0,wheel:0,servo:[null,null],frequencyHz:0,armed:false,armRequested:false,pitch:0,integral:0,gyroBias:0,level:0,lastSampleUs:0,reportAt:0,calibration:null,rows:[],nextWriteId:1,writes:[]};}
const f=Math.fround,wait=[350,450,850,450,300];
const elapsed=(a:number,b:number)=>(a-b)>>>0;
function row(s:PickBalanceSession,text:string){return{...s,rows:[...s.rows,text].slice(-80)};}
export function pickBalanceEnqueue(s:PickBalanceSession,text:string):PickBalanceSession{if(!/^[\x00-\x7f]*$/.test(text))throw new RangeError('ASCII serial commands required');return s.mode==='off'?s:{...s,queue:(s.queue+text).slice(0,63)};}
function servo(s:PickBalanceSession,channel:0|1,pulseUs:number):PickBalanceSession{const values:[number|null,number|null]=[...s.servo];values[channel]=pulseUs;return{...s,servo:values,nextWriteId:s.nextWriteId+1,writes:[...s.writes,{id:s.nextWriteId,atMs:s.clockMs,channel,pulseUs}].slice(-256)};}
function motion(s:PickBalanceSession):PickBalanceSession{switch(s.pick){case 0:return servo(servo(s,0,1440),1,1550);case 1:return servo(s,0,1560);case 2:return{...s,wheel:100};case 3:return servo({...s,wheel:0},0,1440);case 4:return servo(s,1,1450);default:return s;}}
function boot(s:PickBalanceSession,i:PickBalanceInput):PickBalanceSession{s={...s,mode:i.balanceSelector?'balance':'pick',initialized:i.deviceAvailable};if(!i.deviceAvailable)return row(s,'I2C device unavailable');if(!i.balanceSelector)s=servo(servo({...s,frequencyHz:50},0,1440),1,1450);return row({...s,standby:true},i.balanceSelector?'b = arm upright, l/r = raised-wheel check, x = stop':'p = transfer, x = stop');}
function reading(at:number,i:PickBalanceInput,probe?:PickBalanceProbe){const r=probe?.(at)??i;if(!Number.isFinite(r.tiltDeg)||!Number.isFinite(r.gyroDegPerSec))throw new RangeError('Finite IMU sample required');const norm=r.accelNorm??9.80665;if(!Number.isFinite(norm)||norm<0)throw new RangeError('Finite accelerometer norm required');return{tiltDeg:f(r.tiltDeg),gyroDegPerSec:f(r.gyroDegPerSec),accelNorm:f(norm)};}
function loop(s:PickBalanceSession,i:PickBalanceInput,probe?:PickBalanceProbe):PickBalanceSession{
 const now=Math.floor(s.clockMs)>>>0,key=s.queue[0]??'';s={...s,queue:s.queue.slice(1)};
 if(key==='x')s={...s,integral:0,armed:false,armRequested:false,pick:-1,testMotor:-1,wheel:0};
 if(key==='b'&&s.mode==='balance'&&!s.armed&&s.testMotor<0)s={...s,armRequested:true};
 if(s.mode==='balance'&&(key==='l'||key==='r'))s=row({...s,integral:0,armed:false,armRequested:false,testMotor:key==='l'?0:1,testAt:now,wheel:0},key==='l'?'left wheel check: 200 ms':'right wheel check: 200 ms');
 if(s.testMotor>=0){if(elapsed(now,s.testAt)>=200)s={...s,testMotor:-1,wheel:0};return s;}
 if(s.mode==='pick'){
  if(key==='p'&&s.pick<0)s=motion({...s,pick:0,stepAt:now});
  if(s.pick>=0&&elapsed(now,s.stepAt)>=wait[s.pick])s=s.pick===4?{...s,pick:-1,wheel:0}:motion({...s,pick:s.pick+1,stepAt:now});
  return s;
 }
 const stamp=Math.round(s.clockMs*1000)>>>0,dt=elapsed(stamp,s.lastSampleUs);if(dt<10000)return s;
 s={...s,lastSampleUs:stamp};const r=reading(s.clockMs,i,probe),gravityReliable=Math.abs(r.accelNorm-f(9.80665))<1;
 if(s.armRequested){s={...s,armRequested:false};if(Math.abs(r.tiltDeg)>=6||!gravityReliable)return s;const c=reading(s.clockMs,i,probe);return{...s,calibration:{startMs:s.clockMs,nextMs:s.clockMs+10,count:1,total:c.gyroDegPerSec,lastTilt:c.tiltDeg}};}
 const rate=f(r.gyroDegPerSec-s.gyroBias),tilt=f(r.tiltDeg-s.level);
 if(dt>40000)s={...s,armed:false,pitch:tilt};else {const predicted=f(s.pitch+f(f(rate*dt)*.000001));s={...s,pitch:gravityReliable?f(f(.98*predicted)+f(.02*tilt)):predicted};}
 if(Math.abs(s.pitch)>24||(gravityReliable&&Math.abs(rate)<5&&Math.abs(tilt)>24))s={...s,armed:false};
 const candidate=Math.max(f(-.4),Math.min(f(.4),f(s.integral+f(f(s.pitch*dt)*.000001)))),requested=f(f(f(40*s.pitch)+f(300*candidate))+f(.9*rate));
 if(s.armed&&(Math.abs(requested)<=155||requested*s.pitch<0))s={...s,integral:candidate};if(!s.armed)s={...s,integral:0};
 const command=Math.trunc(f(f(f(40*s.pitch)+f(300*s.integral))+f(.9*rate)));s={...s,wheel:s.armed?Math.max(-155,Math.min(155,command)):0};
 if(elapsed(now,s.reportAt)>=100)s=row({...s,reportAt:now},s.pitch.toFixed(1)+(s.armed?' active':' stopped'));
 return s;
}
/** 1 ms idle loop; calibration reproduces the sketch's thirty 10 ms blocking
 * gyro reads. Queued x is processed only after calibration returns, as on Uno.
 * Sensor acquisition/bus latency is not included. Probe time is absolute. */
export function pickBalanceSessionAdvance(previous:PickBalanceSession,input:PickBalanceInput,ms:number,probe?:PickBalanceProbe):PickBalanceSession{
 if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(previous.clockMs+ms)))throw new RangeError('Invalid execution interval');reading(previous.clockMs,input);
 if(!input.usb)return pickBalanceSessionInitial();
 const total=previous.remainderMs+ms,whole=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-whole)*1e9)/1e9);let s=previous.mode==='off'?boot(previous,input):previous;const end=s.clockMs+whole;
 if(!s.initialized)return{...s,clockMs:end,remainderMs};
 while(true){
  if(s.calibration){const c=s.calibration;if(c.nextMs<=s.clockMs){if(c.count===30){const final=reading(s.clockMs,input,probe);s={...s,calibration:null,level:final.tiltDeg,gyroBias:f(c.total/30),pitch:0,integral:0,lastSampleUs:Math.round(s.clockMs*1000)>>>0,armed:Math.abs(final.tiltDeg)<6&&Math.abs(final.accelNorm-f(9.80665))<1,nextLoopMs:s.clockMs+1};}else{const r=reading(s.clockMs,input,probe);s={...s,calibration:{...c,nextMs:c.nextMs+10,count:c.count+1,total:f(c.total+r.gyroDegPerSec),lastTilt:r.tiltDeg}};}}}
  else if(s.nextLoopMs<=s.clockMs){s=loop(s,input,probe);s={...s,nextLoopMs:s.clockMs+1};}
  if(s.clockMs>=end)break;
  s={...s,clockMs:Math.min(end,s.calibration?.nextMs??s.nextLoopMs)};
 }
 return{...s,remainderMs};
}

/** Signed per-channel requests; wheel VM and mechanical response are separate. */
export function pickBalanceWheelRequests(s:PickBalanceSession):readonly[number,number]{return s.testMotor<0?[s.wheel,s.wheel]:s.testMotor===0?[60,0]:[0,60];}
