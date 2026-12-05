import {parkingPose,parkingSonar,parkingInsideBay,type ParkingCourse,type ParkingWorld} from './self-parking-world';

export const parkingSketchRevision='ed23d04d';
export function parkingSketchFingerprint(source:string){let hash=2166136261;const text=source.replace(/\r\n/g,'\n');for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);return(hash>>>0).toString(16).padStart(8,'0');}
export function parkingSketchMatches(source:string){return parkingSketchFingerprint(source)===parkingSketchRevision;}
export const parkingCodeChapters=[
 {title:'Pins & thresholds',start:'constexpr byte START',end:'void wheel(',part:'parking-uno-mcu',why:'The Uno needs one trigger and one echo input for each rangefinder. A0–A5 are digital GPIO here. D3 and D5 set the independent wheel PWM; the separate AA pack supplies motor current.',look:'CURB_CM is 18 cm; CLEAR_CM is 16 cm. MIN_GAP_MS is time, not a measurement in centimetres.'},
 {title:'Drive & stop',start:'void wheel(',end:'int measure(',part:'parking-driver-chip',why:'A positive speed commands forward; a negative value reverses that wheel. Unequal reverse commands make the two arcs. D12 enables the TB6612 bridges; LOW disables them.',look:'stop() lowers STBY but leaves previous PWM register values intact. A displayed nonzero PWM is not proof that a wheel is powered.'},
 {title:'Read an echo',start:'int measure(',end:'void setup()',part:'parking-front-pcb',why:'A 10 µs trigger starts the ultrasound burst. pulseIn waits for the returning echo, with a 13,000 µs timeout. Dividing pulse duration by 58 gives whole centimetres; no echo becomes −1.',look:'The loop triggers only one sensor every 60 ms. Each individual module is updated roughly every 180 ms; the three readings are not simultaneous.'},
 {title:'Set up & press Start',start:'void setup()',end:'  bool newSide = false;',part:'parking-start-actuator',why:'INPUT_PULLUP makes an open button read HIGH and a press read LOW. The 35 ms stability check filters contact bounce. A new press starts a run or stops one already moving.',look:'A button held during boot is not a new press. Wait for all travel-direction readings before starting; an early Start can stop on missing data.'},
 {title:'Find a gap & park',start:'  bool newSide = false;',end:null,part:'parking-side-pcb',why:'After finding the curb, the sketch times an opening, waits for the curb to return and accepts at least 2,100 ms. Two 1,150 ms arcs and 600 ms centering then reverse into the space.',look:'Timed turns depend on motor speed, battery, floor and tyre grip. A missing side echo counts as open space after the first curb in this sketch; it does not prove the real space is clear.'},
] as const;
export function parkingChapterLines(source:string,index:number){const c=parkingCodeChapters[index];if(!c)throw new RangeError('Unknown code chapter');const lines=source.replace(/\r\n/g,'\n').split('\n'),start=lines.findIndex(l=>l.startsWith(c.start)),end=c.end?lines.findIndex((l,i)=>i>start&&l.startsWith(c.end!)):lines.length;if(start<0||end<0)throw new Error('The supplied sketch no longer matches its explanation');return lines.slice(start,end).map((text,i)=>({number:start+i+1,text}));}
export const parkingProgramQuestions=[
 {question:'STBY is LOW but the last PWM value is 112. Are the motors driven?',options:['Yes, any nonzero PWM drives them.','No. LOW STBY disables the bridges.'],correct:1,explanation:'The enable input gates the bridges independently of the stored PWM value.'},
 {question:'After detecting a curb, what does this sketch do with a missing side echo?',options:['It treats it as open space; a real timeout still needs investigation.','It proves that the whole parking bay is empty.'],correct:0,explanation:'The source checks for a valid curb reading. A missing side echo is not a valid curb, so it can open a candidate gap.'},
 {question:'Will the same timed turns work perfectly with every battery and floor?',options:['Yes. Milliseconds guarantee the same path.','No. Check wheel direction and calibrate the real car.'],correct:1,explanation:'The sketch uses timed arcs, not wheel encoders or a measured closed-loop path.'},
] as const;
export const parkingCalibrationSteps=[0,1,2].flatMap(sensor=>[20,40].map(cm=>({sensor,cm,key:sensor+'-'+cm,name:['Right curb','Front','Rear'][sensor]})));
export function parkingCalibrationCourse(index:number):ParkingCourse{
 const step=parkingCalibrationSteps[index];if(!step)throw new RangeError('Unknown calibration position');
 const ray=parkingSonar(parkingPose(),step.sensor,{gapMm:1300,targets:[]}),x=ray.origin.x+ray.direction.x*step.cm*10,z=ray.origin.z+ray.direction.z*step.cm*10;
 return{gapMm:1300,targets:[{id:'calibration-target',height:130,x0:ray.direction.x?x:-60,x1:ray.direction.x?x+20:60,z0:ray.direction.x?z-60:ray.direction.z<0?z-20:z,z1:ray.direction.x?z+60:ray.direction.z<0?z:z+20}]};
}
export type ParkingCalibrationRecord={key:string;sensor:number;cm:number;reading:number;sample:number};
export type ParkingProgram={active:boolean;phase:'prepared'|'setup'|'calibration'|'trial'|'ready';loaded:boolean;board:'unset'|'uno-r3'|'nano'|'uno-r4';core:'unset'|'avr'|'megaavr';port:'unset'|'virtual-usb'|'bluetooth';baud:9600|57600|115200;libraries:'unset'|'builtin'|'newping';reviewed:number[];answers:number[];calibrationIndex:number;checks:ParkingCalibrationRecord[];trialPhases:string[]};
export function parkingProgramInitial():ParkingProgram{return{active:false,phase:'prepared',loaded:true,board:'unset',core:'unset',port:'unset',baud:9600,libraries:'unset',reviewed:[],answers:[-1,-1,-1],calibrationIndex:0,checks:[],trialPhases:[]};}
export function parkingProgramBegin():ParkingProgram{return{...parkingProgramInitial(),active:true,phase:'setup',loaded:false};}
export function parkingProgramIssues(s:ParkingProgram,sourceReady:boolean,wiringReady:boolean){return[
 ...(!wiringReady?['Fully seat every connector before programming.']:[]),...(!sourceReady?['Load the supplied sketch for review.']:[]),
 ...(s.board!=='uno-r3'?['Select the Uno R3 / ATmega328P board.']:[]),...(s.core!=='avr'?['Select the Arduino AVR Boards core.']:[]),...(s.port!=='virtual-usb'?['Choose the virtual USB Uno practice port.']:[]),...(s.baud!==115200?['Set Serial Monitor to 115200 baud, matching Serial.begin.']:[]),...(s.libraries!=='builtin'?['This sketch uses built-in Arduino functions; no extra library is required.']:[]),
 ...(parkingCodeChapters.some((_,i)=>!s.reviewed.includes(i))?['Explore all five annotated code sections.']:[]),...(parkingProgramQuestions.some((q,i)=>s.answers[i]!==q.correct)?['Answer the three behaviour checks correctly.']:[]),
 ];}
export function parkingProgramLoad(s:ParkingProgram,sourceReady:boolean,wiringReady:boolean){const issues=parkingProgramIssues(s,sourceReady,wiringReady);if(!s.active||s.phase!=='setup'||issues.length)throw new Error(issues[0]??'Begin the setup lesson first');return{...s,loaded:true,phase:'calibration' as const,calibrationIndex:0,checks:[],trialPhases:[]};}
export function parkingCalibrationObservation(s:ParkingProgram,w:ParkingWorld,sampleAfter:number,safe:boolean){
 const step=parkingCalibrationSteps[s.calibrationIndex],course=parkingCalibrationCourse(s.calibrationIndex),ray=parkingSonar(w.pose,step.sensor,course),expected=ray.echoUs?Math.floor(ray.echoUs/58):-1,reading=w.controller.range[step.sensor],fresh=Number.isInteger(sampleAfter)&&sampleAfter>=0&&w.samples[step.sensor]>sampleAfter,datum=parkingPose(),onBench=Math.abs(w.pose.x-datum.x)<1e-7&&Math.abs(w.pose.z-datum.z)<1e-7&&Math.abs(w.pose.yaw-datum.yaw)<1e-7&&Math.abs((ray.distanceMm??-1)-step.cm*10)<.01;
 const canRecord=s.active&&s.phase==='calibration'&&s.loaded&&safe&&w.powered&&w.controller.phase==='IDLE'&&!w.controller.standby&&onBench&&fresh&&expected>=0&&reading>=0&&Math.abs(reading-expected)<=1;
 return{canRecord,fresh,reading,expected,step,message:!onBench?'Reset the measurement bench before recording.':!safe||!w.powered?'Power the virtual logic; the motor source stays off.':!fresh?'Wait for a fresh reading after placing this target.':reading<0?'No echo: check the selected module and target.':Math.abs(reading-expected)>1?'Reading differs from the ruler. Investigate before recording.':'Fresh reading agrees with the ruler within whole-centimetre rounding.'};
}
export function parkingProgramRecordSensor(s:ParkingProgram,w:ParkingWorld,sampleAfter:number,safe:boolean):ParkingProgram{
 if(parkingCalibrationSteps.slice(0,s.calibrationIndex).some(t=>!s.checks.some(c=>c.key===t.key)))throw new Error('Complete the earlier sensor checks first');
 const o=parkingCalibrationObservation(s,w,sampleAfter,safe);if(!o.canRecord)throw new Error(o.message);
 const checks=[...s.checks.filter(c=>c.key!==o.step.key),{key:o.step.key,sensor:o.step.sensor,cm:o.step.cm,reading:o.reading,sample:w.samples[o.step.sensor]}],last=s.calibrationIndex===parkingCalibrationSteps.length-1;
 return{...s,checks,calibrationIndex:last?s.calibrationIndex:s.calibrationIndex+1,phase:last?'trial':'calibration',trialPhases:[]};
}
export function parkingProgramTrialReady(s:ParkingProgram,w:ParkingWorld,course:ParkingCourse){return s.active&&s.phase==='trial'&&s.loaded&&parkingCalibrationSteps.every(t=>s.checks.some(c=>c.key===t.key))&&['SCAN','ARC_IN','ARC_OUT','CENTER'].every(p=>s.trialPhases.includes(p))&&w.controller.lines.at(-1)==='Parked'&&w.controller.phase==='IDLE'&&!w.collision&&parkingInsideBay(w.pose,course);}
export function parkingProgramRecordTrial(s:ParkingProgram,w:ParkingWorld,course:ParkingCourse):ParkingProgram{if(!parkingProgramTrialReady(s,w,course))throw new Error('Complete a measured, fully contained parking trial first');return{...s,phase:'ready'};}
export const parkingProgramStorageKey='atlas-parking-program-v1';
export function parkingProgramSave(s:ParkingProgram){return JSON.stringify({version:1,revision:parkingSketchRevision,state:s});}
export function parkingProgramRestore(raw:string|null):ParkingProgram{
 try{
  const saved=JSON.parse(raw??'null'),s=saved?.state;
  if(saved?.version!==1||saved.revision!==parkingSketchRevision||!s||typeof s.active!=='boolean'||typeof s.loaded!=='boolean')return parkingProgramInitial();
  if(!['prepared','setup','calibration','trial','ready'].includes(s.phase)||!['unset','uno-r3','nano','uno-r4'].includes(s.board)||!['unset','avr','megaavr'].includes(s.core)||!['unset','virtual-usb','bluetooth'].includes(s.port)||![9600,57600,115200].includes(s.baud)||!['unset','builtin','newping'].includes(s.libraries))return parkingProgramInitial();
  if(!Array.isArray(s.reviewed)||new Set(s.reviewed).size!==s.reviewed.length||s.reviewed.some((n:unknown)=>!Number.isInteger(n)||Number(n)<0||Number(n)>4)||!Array.isArray(s.answers)||s.answers.length!==3||s.answers.some((n:unknown)=>![-1,0,1].includes(Number(n))||typeof n!=='number'))return parkingProgramInitial();
  if(!Number.isInteger(s.calibrationIndex)||s.calibrationIndex<0||s.calibrationIndex>5||!Array.isArray(s.checks)||s.checks.length>6||new Set(s.checks.map((c:ParkingCalibrationRecord)=>c.key)).size!==s.checks.length)return parkingProgramInitial();
  for(const c of s.checks){const t=parkingCalibrationSteps.find(t=>t.key===c?.key);if(!t||c.sensor!==t.sensor||c.cm!==t.cm||!Number.isInteger(c.reading)||Math.abs(c.reading-t.cm)>1||!Number.isInteger(c.sample)||c.sample<1)return parkingProgramInitial();}
  if(!Array.isArray(s.trialPhases)||new Set(s.trialPhases).size!==s.trialPhases.length||s.trialPhases.some((p:unknown)=>!['SCAN','ARC_IN','ARC_OUT','CENTER'].includes(String(p))))return parkingProgramInitial();
  if(s.phase==='prepared')return parkingProgramInitial();
  if((s.phase==='setup'&&s.loaded)||(s.phase!=='setup'&&!s.loaded))return parkingProgramInitial();
  if(s.phase!=='setup'&&parkingProgramIssues(s,true,true).length)return parkingProgramInitial();
  if(s.phase==='setup'&&s.checks.length)return parkingProgramInitial();
  if(s.phase==='calibration'&&(s.checks.length!==s.calibrationIndex||parkingCalibrationSteps.slice(0,s.calibrationIndex).some(t=>!s.checks.some((c:ParkingCalibrationRecord)=>c.key===t.key))))return parkingProgramInitial();
  if(['trial','ready'].includes(s.phase)&&parkingCalibrationSteps.some(t=>!s.checks.some((c:ParkingCalibrationRecord)=>c.key===t.key)))return parkingProgramInitial();
  if(s.phase==='ready'&&s.trialPhases.length!==4)return parkingProgramInitial();
  // A reloaded trial begins from the real reset pose, not a saved parking path.
  return{active:s.active,phase:s.phase,loaded:s.loaded,board:s.board,core:s.core,port:s.port,baud:s.baud,libraries:s.libraries,reviewed:s.reviewed,answers:s.answers,calibrationIndex:s.calibrationIndex,checks:s.checks,trialPhases:s.phase==='trial'?[]:s.trialPhases};
 }catch{return parkingProgramInitial();}
}
