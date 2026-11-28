import{pickBalanceSessionInitial,pickBalanceSessionAdvance,pickBalanceWheelRequests,type PickBalanceInput,type PickBalanceSession}from'./pick-balance-session';
/** Authored unloaded teaching response, not a measured motor specification.
 * Angles are world-X rotations: positive rim rotation rolls towards world +Z.
 * The rigid support jig holds the chassis; this is not floor-balance physics. */
export const balanceSupportedMotor={noLoadRadPerSec:20,poweredTimeConstant:.08,coastTimeConstant:.12}as const;
/** sourceAuthorized is the application’s VM-enable interlock, not an
 * electrical claim that an absent STBY lead disables the pulled-up carrier. */
export type BalanceSupportedInput=PickBalanceInput&{wheelPower:boolean;driverLogic:boolean;sourceAuthorized:boolean};
export type BalanceSupportedMotion={controller:PickBalanceSession;angles:readonly[number,number];speeds:readonly[number,number];remainderMs:number};
export function balanceSupportedInitial():BalanceSupportedMotion{return{controller:pickBalanceSessionInitial(),angles:[0,0],speeds:[0,0],remainderMs:0};}
export function balanceSupportedAdvance(previous:BalanceSupportedMotion,input:BalanceSupportedInput,ms:number):BalanceSupportedMotion{
 if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(ms)))throw new RangeError('Finite non-negative supported-wheel interval required');
 const total=previous.remainderMs+ms,whole=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-whole)*1e9)/1e9);let controller=pickBalanceSessionAdvance(previous.controller,input,0);const angles:[number,number]=[...previous.angles],speeds:[number,number]=[...previous.speeds];
 for(let tick=0;tick<whole;tick++){controller=pickBalanceSessionAdvance(controller,input,1);const live=input.usb&&input.wheelPower&&input.driverLogic&&input.sourceAuthorized&&controller.standby,requests=pickBalanceWheelRequests(controller);for(let channel=0;channel<2;channel++){const target=live?requests[channel]/255*balanceSupportedMotor.noLoadRadPerSec:0,tau=live&&requests[channel]!==0?balanceSupportedMotor.poweredTimeConstant:balanceSupportedMotor.coastTimeConstant,decay=Math.exp(-.001/tau),old=speeds[channel];angles[channel]+=target*.001+(old-target)*tau*(1-decay);speeds[channel]=target+(old-target)*decay;if(Math.abs(speeds[channel])<1e-10)speeds[channel]=0;}}
 return{controller,angles,speeds,remainderMs};
}
