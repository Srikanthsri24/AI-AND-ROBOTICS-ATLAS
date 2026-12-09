import {lineControllerBoot,lineControllerLoop,lineSteadyCapture,type LineCalibration,type LineControllerState,type LineChannels} from './line-workshop-controller';
import {lineResolveCircuit,type LineCircuitLead,type LineCircuitResult} from './line-workshop-circuit';
import {lineDriveAdvance,lineDriveInitial,type LineDriveState,type LineRobotPose} from './line-workshop-plant';
export type LineSessionWiring={leads:readonly LineCircuitLead[];usbPower:boolean;packPower:boolean;buttonInstalled:boolean;buttonContacts:readonly boolean[]};
export type LineSessionState={elapsedMs:number;remainderMs:number;mcuMs:number;controller:LineControllerState|null;eeprom:LineCalibration;drive:LineDriveState;caster:{roll:number;swivel:number};circuit:LineCircuitResult|null;needsReset:boolean;reason:string;serial:string[]};
export type LineSessionInput={wiring:LineSessionWiring;programInstalled:boolean;buttonClosed:boolean};
/** The same integer-ms controller and resolved H-bridge drive the body arc
 * and tyre travel. Source topology must come from an observed mesh snapshot;
 * this module never admits wires from a completed-step count. */
export function lineSessionInitial(eeprom:LineCalibration|null=null,pose?:LineRobotPose):LineSessionState{const boot=lineControllerBoot(eeprom);return{elapsedMs:0,remainderMs:0,mcuMs:0,controller:null,eeprom:boot.eeprom,drive:lineDriveInitial(pose),caster:{roll:0,swivel:0},circuit:null,needsReset:false,reason:'Power and prepare the sketch model.',serial:[]};}
export function lineSessionAdvance(previous:LineSessionState,input:LineSessionInput,seconds:number,sample:(pose:LineRobotPose)=>LineChannels|null):LineSessionState{
 if(!Number.isFinite(seconds)||seconds<0||seconds>.1)throw new RangeError('Advance at most 100 ms per visible frame');
 if(typeof input.programInstalled!=='boolean'||typeof input.buttonClosed!=='boolean')throw new TypeError('Expected physical program/button flags');
 const total=previous.remainderMs+seconds*1000,steps=Math.floor(total+1e-9);let s:LineSessionState={...previous,remainderMs:Math.max(0,total-steps),drive:previous.drive,serial:[...previous.serial]};
 const resolve=(optical:LineChannels|null)=>lineResolveCircuit({...input.wiring,buttonPressed:input.buttonClosed,programLoaded:input.programInstalled&&!!s.controller,controller:s.controller??{pwm:[0,0],standby:false},optical});
 for(let i=0;i<steps;i++){
  s.elapsedMs++;const raw=sample(s.drive.pose);let circuit=resolve(raw);
  if(!circuit.logicPowered||!input.programInstalled){if(s.controller)s.eeprom=s.controller.eeprom;s.controller=null;s.mcuMs=0;}
  else if(!s.needsReset){
   if(!s.controller){s.controller=lineControllerBoot(s.eeprom,circuit.inputPressed);s.mcuMs=0;s.serial.push(...s.controller.serial);}
   if(circuit.adc===null){s.needsReset=true;s.reason='Sensor input is unresolved. Recheck the physical circuit and reset the demonstration.';}
   else{s.controller=lineControllerLoop(s.controller,{pressed:circuit.inputPressed,capture:lineSteadyCapture(circuit.adc)},++s.mcuMs);s.eeprom=s.controller.eeprom;s.serial.push(...s.controller.serial);}
  }
  circuit=resolve(raw);s.circuit=circuit;
  if(circuit.wheelCommand.some(v=>v===null)){
   s.needsReset=true;s.reason='Motor inputs are unresolved. Movement cannot be predicted; recheck and reset.';
  }else{
   const commands=circuit.wheelCommand as[number,number],enabled=circuit.standby==='HIGH'&&circuit.motorSupplyValid&&circuit.driverLogicPowered;
   // A known removed motor supply still coasts. A latched unknown state does
   // not invent either zero torque or continued powered movement on restore.
   if(!s.needsReset||commands.every(v=>v===0)){const before=s.drive;s.drive=lineDriveAdvance(s.drive,commands.map(Math.abs)as[number,number],enabled,.001,6,commands.map(v=>v<0?-1:1)as[1|-1,1|-1]);const dl=s.drive.distance[0]-before.distance[0],dr=s.drive.distance[1]-before.distance[1],rear=-82*(dl-dr)/164,target=lineCasterKinematics(s.drive);s.caster={roll:s.caster.roll+Math.hypot((dl+dr)/2,rear)/10,swivel:target.rollSpeed>1e-6?target.swivel:s.caster.swivel};}
  }
  if(!s.needsReset)s.reason=!circuit.logicPowered?'Uno logic off.':!input.programInstalled?'Sketch model not installed.':s.controller?.running?circuit.motorSupplyValid?'Following the sensed line.':'Controller running; motor source open.':circuit.standby==='HIGH'&&circuit.wheelCommand.some(v=>v!==null&&Math.abs(v)>0)?'Sketch stopped, but the driver remains enabled. Check the STBY connection.':(s.controller?.serial.some(v=>v.startsWith('LINE LOST'))||s.reason.startsWith('Line lost.'))?'Line lost. Reposition and make a new Start press.':'Ready for a fresh Start press.';
  if(s.serial.length>48)s.serial=s.serial.slice(-48);
 }
 return s;
}
/** Ideal rolling caster direction follows the actual rear-contact velocity.
 * This is kinematics, not passive swivel/trail-force simulation. */
export function lineCasterKinematics(drive:LineDriveState,rearZ=-82){const forward=(drive.velocity[0]+drive.velocity[1])/2,yawRate=(drive.velocity[0]-drive.velocity[1])/164,lateral=yawRate*rearZ,speed=Math.hypot(forward,lateral);return{swivel:speed<1e-6?0:(Math.atan2(lateral,forward)||0),rollSpeed:speed/10};}
