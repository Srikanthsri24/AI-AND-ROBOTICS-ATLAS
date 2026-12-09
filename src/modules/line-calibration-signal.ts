import type{Object3D}from'three';import{lineObservedCalibration}from'./line-calibration-contact';import{lineObservedUsb}from'./line-usb-contact';import{lineObservedBattery}from'./line-battery-contact';import{lineObservedHarness}from'./line-harness-contact';import{lineResolveCircuit}from'../data/line-workshop-circuit';import{lineControllerLoop,lineSteadyCapture,type LineControllerState}from'../data/line-workshop-controller';
export function lineObservedCalibrationSignal(root:Object3D,bankEnabled:boolean,search=root){const optics=lineObservedCalibration(root,search),usb=lineObservedUsb(root,bankEnabled),battery=lineObservedBattery(root),wiring=lineObservedHarness(root,['logic-feed','sensor-vcc','sensor-gnd','left-reading','centre-reading','right-reading']),circuit=lineResolveCircuit({leads:wiring.leads,usbPower:usb.powered,packPower:false,buttonInstalled:false,buttonPressed:false,programLoaded:false,controller:{pwm:[0,0],standby:false},optical:optics.adc});return{optics,usb,battery,wiring,circuit};}
export type LineCalibrationSignal=ReturnType<typeof lineObservedCalibrationSignal>;
/** W/B command portion of the supplied sketch, using twelve identical samples
 * of this explicitly steady, noiseless teaching field. No fake upload or full
 * timed Start/drive loop is implied by this calibration-only console. */
export function lineCalibrationCapture(previous:LineControllerState,s:LineCalibrationSignal,command:'W'|'B'){
 if(!s.circuit.sensorPowered||!s.circuit.adc)return{controller:previous,message:'Fit USB, sensor power, ground and all three analogue leads first.'};
 if(s.battery.switchClosed)return{controller:previous,message:'Open the AA motor switch before capturing references.'};
 if(!(command==='W'?s.optics.lightReady:s.optics.darkReady))return{controller:previous,message:command==='W'?'Place the light sheet under all three sensor spots.':'Place the actual dark patch under all three sensor spots.'};
 const controller=lineControllerLoop(previous,{pressed:false,capture:lineSteadyCapture(s.circuit.adc),command},previous.clockMs+1);
 return{controller,message:controller.serial.join(' ')};
}
