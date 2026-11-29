import {exhibitRuntimeInitial,exhibitRuntimeInput,exhibitRuntimeAdvance,type ExhibitRuntime} from './exhibition-lock-runtime';
import type {ExhibitWorkshopInput} from './exhibition-lock-workshop';
type DemoEvent={at:number;patch:Partial<ExhibitWorkshopInput>};
const enter=(text:string,start:number):DemoEvent[]=>[...text].flatMap((key,i)=>[{at:start+i*600,patch:{keys:[key]}},{at:start+i*600+250,patch:{keys:[]}}]);
export const exhibitDemoEvents:readonly DemoEvent[]=[{at:0,patch:{usbOn:true,servoPower:true,programLoaded:true,controlMode:'exhibit',calibrationAngle:undefined}},...enter('1111#',3700),...enter('2580#',8500),{at:11300,patch:{requestedDoorAngle:75}},{at:16500,patch:{requestedDoorAngle:0}}];
export const exhibitDemoLength=22500;
export const exhibitDemoChapters=[
 {at:0,title:'Power on. Wait for a stable closed door.',explanation:'The sketch starts retracted. The magnetic contact confirms closure; after three continuous seconds the servo extends the actual bolt.',partId:'exhibit-reed-switch'},
 {at:3700,title:'Try the wrong code: 1111#.',explanation:'Each key depresses and enters the matrix scanner. A rejection lights the actual red indicator. The bolt stays engaged.',partId:'exhibit-red-led-lens'},
 {at:8500,title:'Now enter 2580#.',explanation:'The controller accepts the code and commands release. Green shows the command; the powered servo turns its horn and retracts the bolt.',partId:'exhibit-servo-horn'},
 {at:11300,title:'Watch the strike clear, then the door open.',explanation:'The door cannot move through an engaged bolt. Once the tip clears the strike, the door opens and the magnetic contact separates.',partId:'exhibit-strike'},
 {at:13500,title:'Hold it open beyond three seconds.',explanation:'An open contact prevents relocking. The released bolt stays clear while the visitor looks inside the exhibit.',partId:'exhibit-reed-magnet'},
 {at:16500,title:'Close the door. The timer starts after closure.',explanation:'As the magnet aligns, the contact must stay closed for 35 ms. The sketch then waits three continuous seconds before extending the bolt.',partId:'exhibit-reed-switch'},
 {at:21200,title:'The bolt is engaged again.',explanation:'The 26 mm rod has translated the crank movement into a locked bolt. Try the keypad yourself after the walkthrough.',partId:'exhibit-bolt'},
];
export type ExhibitPlayback={startedAt:number;cursor:number;pausedAt:number|null};
export const exhibitDemoStart=(now:number)=>({runtime:exhibitRuntimeInitial(now),playback:{startedAt:now,cursor:0,pausedAt:null} as ExhibitPlayback});
export function exhibitDemoAdvance(r:ExhibitRuntime,p:ExhibitPlayback,now:number){if(p.pausedAt!==null)return{runtime:{...r,lastMs:Math.max(r.lastMs,now)},playback:p,done:false};let runtime=r,cursor=p.cursor;while(cursor<exhibitDemoEvents.length&&p.startedAt+exhibitDemoEvents[cursor].at<=now){const e=exhibitDemoEvents[cursor++];runtime=exhibitRuntimeInput(runtime,e.patch,p.startedAt+e.at);}runtime=exhibitRuntimeAdvance(runtime,now);return{runtime,playback:{...p,cursor},done:now-p.startedAt>=exhibitDemoLength};}
export function exhibitDemoToggle(p:ExhibitPlayback,now:number):ExhibitPlayback{return p.pausedAt===null?{...p,pausedAt:now}:{...p,startedAt:p.startedAt+Math.max(0,now-p.pausedAt),pausedAt:null};}
export const exhibitDemoElapsed=(p:ExhibitPlayback,now:number)=>Math.min(exhibitDemoLength,Math.max(0,(p.pausedAt??now)-p.startedAt));
