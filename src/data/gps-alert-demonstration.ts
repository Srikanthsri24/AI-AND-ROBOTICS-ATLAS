import {gpsWorkshopInitial,gpsWorkshopAdvance,gpsWorkshopInput,gpsWorkshopAcknowledge,type GpsWorkshopRuntime} from './gps-alert-workshop-runtime';
import type {GpsRuntimeInput} from './gps-alert-runtime';
type Event={at:number;patch?:Partial<Pick<GpsRuntimeInput,'usbOn'|'pressed'|'reception'>>;ack?:boolean};
export const gpsDemoDuration=14000;
const events:Event[]=[{at:0,patch:{usbOn:true}},{at:800,patch:{pressed:true}},{at:1000,patch:{pressed:false}},{at:1800,patch:{pressed:true}},{at:2600,patch:{pressed:false}},{at:5000,patch:{reception:'silent'}},{at:12000,ack:true}];
export const gpsDemoCaptions=[
 {at:0,title:'1 · Power and obtain a fix',text:'USB supplies the Uno and GPS. The computer is the consenting test receiver. Positions in this scene are invented.',part:'gps-antenna'},
 {at:800,title:'2 · A quick tap is ignored',text:'This press lasts only 200 ms. The sketch requires a continuous 650 ms hold, so a tap does not start sharing.',part:'gps-button-cap'},
 {at:1800,title:'3 · Hold the test button',text:'D2 stays LOW while the two switch banks touch. Watch the cap remain down until the hold qualifies.',part:'gps-button-cap'},
 {at:2450,title:'4 · Alert on: LED and first report',text:'After 650 ms, the alert becomes active. D6 sends current through 220 Ω and the red LED. The receiver starts reporting.',part:'gps-alert-led-lens'},
 {at:3500,title:'5 · Release: alert remains active',text:'Releasing the button does not cancel the alert. The receiver gets one location report each second while the alert is active.',part:'greenhouse-host-display'},
 {at:5000,title:'6 · GPS sentences stop',text:'The receiver keeps the last valid fix briefly. This simulates loss of the serial location feed; it does not fabricate a new location.',part:'gps-wire-tx'},
 {at:9450,title:'7 · A stale fix is withheld',text:'The last fix is now older than 3500 ms. The receiver says “No fresh GPS fix” while the local alert LED stays on.',part:'greenhouse-host-display'},
 {at:12000,title:'8 · Receiver acknowledges',text:'The test operator sends a. The Uno turns the alert LED off and stops the location stream. A new hold requires a released button.',part:'gps-alert-led-lens'},
];
export type GpsDemo={elapsed:number;runtime:GpsWorkshopRuntime;done:boolean};
export function gpsDemoInitial(now:number):GpsDemo{return {elapsed:0,runtime:gpsWorkshopInput(gpsWorkshopInitial(now,true),{usbOn:true},now),done:false};}
export function gpsDemoAdvance(previous:GpsDemo,ms:number):GpsDemo{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid GPS demonstration interval');
 const end=Math.min(gpsDemoDuration,previous.elapsed+ms);let runtime=previous.runtime,cursor=previous.elapsed;
 for(const event of events){if(event.at<=previous.elapsed||event.at>end)continue;const now=runtime.runtime.lastMs+event.at-cursor;runtime=gpsWorkshopAdvance(runtime,now);if(event.patch)runtime=gpsWorkshopInput(runtime,event.patch,now);if(event.ack)runtime=gpsWorkshopAcknowledge(runtime,now);cursor=event.at;}
 runtime=gpsWorkshopAdvance(runtime,runtime.runtime.lastMs+end-cursor);
 return {runtime,elapsed:end,done:end===gpsDemoDuration};
}
export function gpsDemoCaption(d:GpsDemo){return gpsDemoCaptions.filter(c=>c.at<=d.elapsed).at(-1)!;}
