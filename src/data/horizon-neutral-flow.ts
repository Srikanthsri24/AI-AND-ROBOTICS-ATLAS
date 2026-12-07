import{horizonStudyInitial,horizonStudyTick,type HorizonStudyRuntime}from'./horizon-study-runtime';
import{horizonUsbInitial,horizonUsbTick,horizonUsbConnected}from'./horizon-usb';
import{horizonElectricalPrepared,horizonCircuit,type HorizonCircuitPose}from'./horizon-circuit';
import type{TapUsbMotion}from'./tap-usb';
export type HorizonNeutralRig={study:HorizonStudyRuntime;usbMotion:TapUsbMotion;plug:number};
export type HorizonNeutralInputs={usb:boolean;supply:boolean;loaded:boolean;park:boolean;paused:boolean};
export const horizonNeutralRigInitial=():HorizonNeutralRig=>({study:horizonStudyInitial(),usbMotion:horizonUsbInitial(),plug:0});
export const horizonNeutralRigPose=(s:HorizonNeutralRig):HorizonCircuitPose=>({assembly:horizonElectricalPrepared(),withdrawn:'horizon-servo-plug',withdrawal:s.plug});
export function horizonNeutralRigTick(s:HorizonNeutralRig,ms:number,i:HorizonNeutralInputs){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound neutral-rig frames');if(i.paused)return s;const usbMotion=horizonUsbTick(s.usbMotion,ms,i.usb),unplugged=usbMotion.unoWithdrawal===12&&usbMotion.hostWithdrawal===12,safe=!i.usb&&!i.supply&&unplugged,target=i.park?25:0,plug=safe?Math.abs(target-s.plug)<=ms*.025?target:s.plug+Math.sign(target-s.plug)*ms*.025:s.plug,pose=horizonNeutralRigPose({...s,plug}),c=horizonCircuit(pose,horizonUsbConnected(usbMotion,i.usb),i.supply),study=horizonStudyTick(s.study,ms,{usb:c.logic,servo:c.servoReady,program:i.loaded?'centre':'none',paused:false,lamp:0,brightness:0,covered:true,sensorReady:false});return{study,usbMotion,plug};}
export function horizonNeutralRigReady(s:HorizonNeutralRig,i:HorizonNeutralInputs){return s.study.neutral.observed&&Math.abs(s.study.pose)<.001&&!i.usb&&!i.supply&&s.usbMotion.unoWithdrawal===12&&s.usbMotion.hostWithdrawal===12&&s.plug===25;}
