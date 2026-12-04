import {snakeControllerInitial,snakeControllerLoop,type SnakeController} from './android-snake-controller';
export type SnakeSessionSettings={
 usb:boolean;programmed?:boolean;servoPower:boolean;phone:boolean;uartMode:boolean;uartWire:boolean;groundReference:boolean;
 signals:[boolean,boolean,boolean];servoPlugs:[boolean,boolean,boolean];
};
export const snakeSessionDefaults=():SnakeSessionSettings=>({usb:false,servoPower:false,phone:false,uartMode:true,uartWire:true,groundReference:true,signals:[true,true,true],servoPlugs:[true,true,true]});
export type SnakeSession={now:number;bootAt:number|null;controller:SnakeController;shafts:[number,number,number];lastDelivered:string;};
export const snakeSessionInitial=():SnakeSession=>({now:0,bootAt:null,controller:snakeControllerInitial(),shafts:[90,90,90],lastDelivered:''});
export function snakeSessionOutputs(state:SnakeSession,settings:SnakeSessionSettings){
 const receiving=settings.usb&&settings.programmed!==false&&settings.phone&&settings.uartMode&&settings.uartWire;
 const driven=settings.signals.map((signal,index)=>settings.usb&&settings.programmed!==false&&settings.servoPower&&settings.groundReference&&signal&&settings.servoPlugs[index]) as [boolean,boolean,boolean];
 return {logic:settings.usb,receiving,driven,offsets:state.shafts.map(angle=>angle-90),commanded:state.controller.angles};
}
/** Fixed 20 ms classroom ticks; zero-time calls update switches/UART without moving shafts. */
export function snakeSessionStep(state:SnakeSession,settings:SnakeSessionSettings,delta:0|20,received=''):SnakeSession{
 if(delta!==0&&delta!==20)throw new RangeError('Advance using zero-time actions or 20 ms ticks.');
 const now=(state.now+delta)>>>0,bootAt=settings.usb&&settings.programmed!==false?(state.bootAt??now):null;
 const delivered=settings.usb&&settings.programmed!==false&&settings.phone&&settings.uartMode&&settings.uartWire?received:'';
 const controller=bootAt===null?snakeControllerInitial():snakeControllerLoop(state.bootAt===null?snakeControllerInitial():state.controller,(now-bootAt)>>>0,delivered);
 const output=snakeSessionOutputs({...state,controller},settings);
 // Supported links retain their inspected pose without a valid drive signal. The return rate is illustrative.
 const shafts=state.shafts.map((angle,index)=>{
  if(!delta||!output.driven[index])return angle;
  return angle+Math.max(-2,Math.min(2,controller.angles[index]-angle));
 }) as SnakeSession['shafts'];
 return {now,bootAt,controller,shafts,lastDelivered:delivered||state.lastDelivered};
}
