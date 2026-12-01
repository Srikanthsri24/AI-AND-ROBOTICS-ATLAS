import {snakeMotion, type SnakeCommand} from './android-snake';

/** Servo command positions, in degrees; neutral is 90, not zero. */
export type SnakeController = {
  mode: SnakeCommand;
  commandAt: number;
  updatedAt: number;
  angles: [number, number, number];
};
export const snakeControllerInitial = (): SnakeController => ({
  mode:'S', commandAt:0, updatedAt:0, angles:[90,90,90],
});
const uint32 = (value:number) => {
  if(!Number.isInteger(value)||value<0||value>0xffffffff)throw new RangeError('Clock must be an unsigned 32-bit millisecond value.');
  return value;
};
const roundAway = (value:number) => value<0?-Math.round(-value):Math.round(value);
export function snakeTargetOffset(mode:SnakeCommand,elapsed:number,index:number):number {
  if(mode==='L')return snakeMotion.bend;
  if(mode==='R')return -snakeMotion.bend;
  if(mode!=='W')return 0;
  // Match the float phase and lroundf used by the downloadable Arduino sketch.
  const phase=Math.fround(2*Math.PI*Math.fround(Math.fround(elapsed/snakeMotion.periodMs)-Math.fround(index/3)));
  return roundAway(Math.fround(snakeMotion.bend*Math.fround(Math.sin(phase))));
}
/** One actual loop call: UART is consumed first; a late frame never invents missed writes. */
export function snakeControllerLoop(state:SnakeController,now:number,received=''):SnakeController {
  uint32(now);
  let mode=state.mode,commandAt=state.commandAt;
  for(const char of received)if(char==='W'||char==='L'||char==='R'||char==='S'){mode=char;commandAt=now;}
  const elapsed=(now-commandAt)>>>0;
  if(mode!=='S'&&elapsed>=snakeMotion.burstMs)mode='S';
  if(((now-state.updatedAt)>>>0)<20)return {...state,mode,commandAt};
  const angles=state.angles.map((angle,index)=>{
    const target=90+snakeTargetOffset(mode,elapsed,index);
    return angle+Math.max(-snakeMotion.stepDegrees,Math.min(snakeMotion.stepDegrees,target-angle));
  }) as SnakeController['angles'];
  return {mode,commandAt,updatedAt:now,angles};
}
