import {refillCapacityMl,refillWetBits} from './tank-refill-layout';
import {tankRefillControllerInitial,tankRefillControllerLoop,type TankRefillController} from './tank-refill-controller';
/** Educational transfer model, not measured pump performance. Exact sketch logic
 * stays separate from motor supply, blocked tubing and illustrated water volume. */
export interface RefillTransferState{clock:number;logicClock:number;sourceMl:number;targetMl:number;phase:number;controller:TankRefillController;motorRunning:boolean;transferredMl:number}
export interface RefillTransferInputs{logicOn:boolean;loadOn:boolean;wiringReady:boolean;plugSeated:boolean;blocked:boolean;flowMlPerSecond:number;overrideBits?:number;serial?:string}
export function refillTransferInitial(sourcePercent=86,targetPercent=20):RefillTransferState{for(const p of[sourcePercent,targetPercent])if(!Number.isFinite(p)||p<0||p>100)throw new RangeError('Water quantity must be 0–100 percent');return{clock:0,logicClock:0,sourceMl:sourcePercent*refillCapacityMl/100,targetMl:targetPercent*refillCapacityMl/100,phase:0,controller:tankRefillControllerInitial(),motorRunning:false,transferredMl:0};}
export function refillTransferStep(previous:RefillTransferState,dtMs:number,input:RefillTransferInputs):RefillTransferState{
 if(!Number.isInteger(dtMs)||dtMs<0||dtMs>100)throw new RangeError('Use fixed simulation steps of 0–100 ms');
 if(!Number.isFinite(input.flowMlPerSecond)||input.flowMlPerSecond<0||input.flowMlPerSecond>20)throw new RangeError('Illustrated flow must be 0–20 mL/s');
 const clock=(previous.clock+dtMs)>>>0,bits=input.overrideBits??refillWetBits(previous.sourceMl/refillCapacityMl*100,previous.targetMl/refillCapacityMl*100);
 const logicClock=input.logicOn?(previous.logicClock+dtMs)>>>0:0;
 const controller=input.logicOn?tankRefillControllerLoop(previous.controller,logicClock,bits,input.serial):tankRefillControllerInitial();
 const motorRunning=controller.pumping&&input.loadOn&&input.wiringReady&&input.plugSeated;
 const moved=motorRunning&&!input.blocked?Math.min(input.flowMlPerSecond*dtMs/1000,previous.sourceMl,refillCapacityMl-previous.targetMl):0;
 return{clock,logicClock,sourceMl:previous.sourceMl-moved,targetMl:previous.targetMl+moved,phase:previous.phase+(motorRunning?dtMs/1000*Math.PI*2:0),controller,motorRunning,transferredMl:previous.transferredMl+moved};
}

/** Pouring/draining adds or removes source water without rebooting the controller. */
export function refillTransferPourSource(previous:RefillTransferState,percent:number):RefillTransferState{if(!Number.isFinite(percent)||percent<0||percent>100)throw new RangeError('Source quantity must be 0–100 percent');return{...previous,sourceMl:refillCapacityMl*percent/100};}
