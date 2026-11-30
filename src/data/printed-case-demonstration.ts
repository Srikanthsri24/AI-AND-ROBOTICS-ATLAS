import {caseLessonInitial,caseLessonAdvance,caseLessonCommand,type CaseLessonRuntime} from './printed-case-metrology';
import type {CaseAction} from './printed-case-runtime';
export const caseDemoDuration=34000;
const events:{at:number;action:CaseAction|'zero-caliper'|'return-plug'}[]=[{at:0,action:'zero-caliper'},{at:1800,action:'measure'},{at:7800,action:'gauge'},{at:11200,action:'return-plug'},{at:16400,action:'board-seat'},{at:19500,action:'lid-close'},{at:22500,action:'plug-in'},{at:23500,action:'load-blink'},{at:25500,action:'lid-open'}];
export const caseDemoCaptions=[
 {at:0,title:'1 · Check zero before measuring',text:'The empty faces close first. A zero check prevents an offset from becoming a mistaken case dimension.',focus:['case-caliper-fixed-jaw','case-caliper-moving-jaw','case-caliper-display']},
 {at:1800,title:'2 · Measure the same disconnected plug',text:'The host end disconnects, the jaws open, and the same shoulder moves safely in front of the board to the measurement station.',focus:[]},
 {at:6800,title:'The faces contact a 16.00 mm shoulder',text:'The reading is recorded only after the actual jaw faces meet both shoulder edges. The smaller metal shell is not the dimension to use.',focus:['case-caliper-fixed-jaw','case-caliper-moving-jaw','case-caliper-display','greenhouse-usb-b-grip']},
 {at:7800,title:'3 · Test the 18 mm opening first',text:'The jaws release the housing. A 16 mm shoulder passes the real printed gauge with 1 mm clearance per side.',focus:['printed-case-gauge','greenhouse-usb-b-grip','case-caliper-moving-jaw']},
 {at:11200,title:'4 · Return the cable before assembly',text:'The shoulder lifts clear, then reverses its safe route. The host plug seats only after the case end has returned.',focus:[]},
 {at:16400,title:'5 · Four real holes, four prepared supports',text:'The Uno lowers onto the reference support seats. Its solder joints stay above the printed floor and its socket aligns with the wall opening.',focus:['printed-case-base','printed-case-uno-pcb']},
 {at:19500,title:'6 · Locate the lid without forcing it',text:'The lid lifts from its staging place, aligns above the walls and lowers its tabs into the case. The vents remain open.',focus:['printed-case-base','printed-case-lid']},
 {at:22500,title:'7 · The molded shoulder clears the wall',text:'A fitting USB housing reaches the actual socket. The checked seated stop powers the Uno; the board stays supported.',focus:['printed-case-uno-usb','greenhouse-usb-b-grip']},
 {at:23500,title:'8 · Load the real Blink behaviour',text:'The model follows the downloadable Arduino C++ sketch: HIGH for one second, then LOW for one second. Real uploads use Arduino IDE and a USB data cable.',focus:['greenhouse-host-display']},
 {at:25500,title:'9 · Open the opaque lid to inspect L',text:'USB remains seated while the lid lifts clear. Opening the case reveals the actual board indicator; there is no invented window through the plastic.',focus:['printed-case-base','printed-case-lid']},
 {at:28000,title:'Finished product · ON is steady, L blinks',text:'Watch the actual built-in L mesh alternate. Return to practice to keep experimenting with the fitted kit or try a wider plug.',focus:['printed-case-uno-leds']},
];
export type CaseDemo={elapsed:number;lesson:CaseLessonRuntime;done:boolean};
export function caseDemoInitial(now:number):CaseDemo{return {elapsed:0,lesson:caseLessonCommand(caseLessonInitial(now),'zero-caliper',now),done:false};}
export function caseDemoAdvance(previous:CaseDemo,ms:number):CaseDemo{if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid enclosure walkthrough interval');const end=Math.min(caseDemoDuration,previous.elapsed+ms);let lesson=previous.lesson,cursor=previous.elapsed;for(const event of events){if(event.at<=previous.elapsed||event.at>end)continue;const now=lesson.lastMs+event.at-cursor;lesson=caseLessonAdvance(lesson,now);lesson=caseLessonCommand(lesson,event.action,now);cursor=event.at;}lesson=caseLessonAdvance(lesson,lesson.lastMs+end-cursor);return {elapsed:end,lesson,done:end===caseDemoDuration};}
export const caseDemoCaption=(s:CaseDemo)=>caseDemoCaptions.filter(c=>c.at<=s.elapsed).at(-1)!;
