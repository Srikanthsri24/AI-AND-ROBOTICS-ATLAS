/** Two-path, active-low break-beam teaching controller. Times are uint32 millis. */
export const gestureLampPwm=[0,85,170,255]as const;
export const gestureLampTiming={window:650,clear:70}as const;
export type GestureLampInput={running:boolean;left:boolean|null;right:boolean|null};
export type GestureLampProgram={level:0|1|2|3;armed:boolean;first:'left'|'right'|null;started:number;clearAt:number|null;event:'none'|'armed'|'brighter'|'dimmer'|'simultaneous'|'timeout';reason:string};
export function gestureLampRest():GestureLampProgram{return{level:0,armed:false,first:null,started:0,clearAt:null,event:'none',reason:'Clear both optical paths for 70 ms.'};}
const elapsed=(now:number,then:number)=>(now-then)>>>0;
export function gestureLampStep(previous:GestureLampProgram,input:GestureLampInput,now:number):GestureLampProgram{
 if(!Number.isInteger(now)||now<0||now>0xffffffff)throw new RangeError('Expected uint32 millis');
 if(!input.running)return{...gestureLampRest(),reason:'USB power and uploaded program are required.'};
 if(input.left===null||input.right===null)return{...gestureLampRest(),reason:'Known modeled sensor connection is open. Check its supply, return and signal.'};
 const s={...previous,event:'none' as GestureLampProgram['event']},left=input.left,right=input.right;
 if(!s.armed){if(left||right)return{...s,clearAt:null};const clearAt=s.clearAt??now;return elapsed(now,clearAt)>=gestureLampTiming.clear?{...s,armed:true,first:null,clearAt:null,event:'armed',reason:'Ready: cross left then right to brighten; reverse to dim.'}:{...s,clearAt};}
 if(!s.first){if(left&&right)return{...s,armed:false,clearAt:null,event:'simultaneous',reason:'Both paths blocked together: brightness unchanged.'};if(left||right)return{...s,first:left?'left':'right',started:now,reason:(left?'Left':'Right')+' path first. Reach the other within 650 ms.'};return s;}
 if(elapsed(now,s.started)>gestureLampTiming.window)return{...s,first:null,armed:false,clearAt:null,event:'timeout',reason:'One-path gesture timed out: brightness unchanged.'};
 if(s.first==='left'?right:left){const brighter=s.first==='left',level=Math.max(0,Math.min(3,s.level+(brighter?1:-1)))as GestureLampProgram['level'];return{...s,level,first:null,armed:false,clearAt:null,event:brighter?'brighter':'dimmer',reason:level===s.level?(brighter?'Already at maximum brightness; level unchanged.':'Already off; level unchanged.'):brighter?'Left → right: one brightness step up.':'Right → left: one brightness step down.'};}
 return s;
}
export function gestureLampCurrents(level:number,branches:readonly boolean[],running:boolean){if(!Number.isInteger(level)||level<0||level>3||branches.length!==3)throw new RangeError('Unknown lamp output');return branches.map(ok=>running&&ok?2000/220*gestureLampPwm[level]/255:0);}
