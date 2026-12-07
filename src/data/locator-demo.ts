import{locatorRigInitial,locatorRigTick,locatorRigFresh,type LocatorRig,type LocatorRigInput}from'./locator-rig';
export const locatorDemoScenes=[
 {id:'ready',title:'Follow one location from receiver to phone',text:'This prepared working example is separate from your saved build. Watch real plug movement, GPS status, the Send switch and the two different messaging events.',part:'locator-mega-pcb',view:'whole'},
 {id:'usb',title:'1. Connect the brain to its computer',text:'The computer end seats first, followed by the Mega USB-B end. Logic only powers on after both actual plugs finish seating. The modem battery is still disconnected.',part:'locator-usb-b-grip',view:'usb'},
 {id:'gps',title:'2. Read a fresh GPS report',text:'The Mega runs the Arduino C++ rehearsal and reads GPS through Serial1. Watch the receiver indicator and the fix age. The displayed coordinates are invented classroom inputs.',part:'gps-antenna',view:'gps'},
 {id:'battery',title:'3. Give the modem its separate supply',text:'The protected pack’s keyed plug lifts, aligns and seats in FONA CN2. Modem radio energy comes from this battery, while USB continues to power the Mega and GPS.',part:'locator-battery-plug',view:'battery'},
 {id:'press',title:'4. Press Send once',text:'The actual cap moves down and D7 goes low. After 35 ms of stable input, the sketch copies both coordinates and begins its AT command exchange. Holding the button does not repeatedly send.',part:'locator-button-cap',view:'button'},
 {id:'move',title:'5. Change the sample position',text:'The receiver now reports a different test position. Compare live GPS with the captured coordinates: the submitted snapshot stays at the place where Send was pressed.',part:'gps-antenna',view:'gps'},
 {id:'submit',title:'6. Follow the modem exchange',text:'Serial2 carries AT, text mode, the destination prompt and one captured payload. These real simulated replies must succeed before the controller can report modem acceptance.',part:'gsm-fona-U1',view:'modem'},
 {id:'accepted',title:'7. Acceptance is not phone receipt',text:'Freeze frame: the modem accepted the submission, but the phone has not received it yet. The simulation is briefly held at this real event so you can compare the two counters.',part:'gsm-fona-NETSTAT',view:'modem'},
 {id:'deliver',title:'8. Wait for the receiving handset',text:'The simulation resumes. A separate delivery event now carries the captured text to the phone. The earlier modem OK alone could not prove that the receiving handset had it.',part:'locator-phone-display',view:'phone'},
 {id:'received',title:'9. Read the original captured position',text:'The phone shows 28.12345, −15.23456. The live receiver shows 29.00000, −16.00000. One press produced one message, and later GPS updates did not rewrite it.',part:'locator-phone-display',view:'phone'},
 {id:'silence',title:'10. Stop reports and watch the age',text:'The receiver stays powered, but RMC output is paused. The last coordinates remain stored. Watch their age approach the source’s strict 10-second freshness limit.',part:'gps-antenna',view:'gps'},
 {id:'blocked',title:'11. Refuse to send an old location',text:'Send is pressed again after the fix becomes stale. The source refuses locally: no second SMS is requested. The old phone message remains history, not a new delivery.',part:'locator-button-cap',view:'button'},
 {id:'complete',title:'One captured message. One correctly blocked request.',text:'The result is held for inspection. The phone retains the earlier report; the later stale request was refused. Replay the tour or build the circuit and compare the five workshop experiments.',part:'locator-phone-display',view:'whole'},
]as const;
export type LocatorDemoPhase=typeof locatorDemoScenes[number]['id'];
export type LocatorDemoState={phase:LocatorDemoPhase;elapsed:number;playing:boolean;paused:boolean;rig:LocatorRig;linesAt:number};
export const locatorDemoInitial=():LocatorDemoState=>({phase:'ready',elapsed:0,playing:false,paused:false,rig:locatorRigInitial(true),linesAt:0});
export const locatorDemoStart=():LocatorDemoState=>({...locatorDemoInitial(),phase:'usb',playing:true});
export function locatorDemoInput(s:LocatorDemoState):LocatorRigInput{const p=s.phase,moved=['move','submit','accepted','deliver','received','silence','blocked','complete'].includes(p);return{usb:p!=='ready',battery:!['ready','usb','gps'].includes(p),program:p==='ready'||p==='usb'?null:'+15550000123',sky:true,stream:p==='silence'||p==='blocked'||p==='complete'?'silent':'live',latitude:moved?29:28.12345,longitude:moved?-16:-15.23456,registered:true,handset:true,pressed:(p==='press'||p==='blocked')&&s.elapsed<800,paused:s.paused||!s.playing||p==='accepted'};}
export function locatorDemoAdvance(previous:LocatorDemoState,ms:number):LocatorDemoState{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound demo frames0…100ms');if(!previous.playing||previous.paused)return previous;
 const input=locatorDemoInput(previous),rig=locatorRigTick(previous.rig,ms,input),elapsed=previous.elapsed+ms,c=rig.controller;let next:LocatorDemoPhase|null=null;
 switch(previous.phase){
  case'usb':if(rig.usb.hostWithdrawal===0&&rig.usb.unoWithdrawal===0&&elapsed>=1800)next='gps';break;
  case'gps':if(locatorRigFresh(rig)&&elapsed>=4000)next='battery';break;
  case'battery':if(rig.battery===1&&elapsed>=3200)next='press';break;
  case'press':if(c?.requests===1&&elapsed>=1400)next='move';break;
  case'move':if(c?.latitude===29&&c.longitude===-16&&c.sentLat!==c.latitude&&elapsed>=600)next='submit';break;
  case'submit':if(c?.acceptedCount===1&&rig.radio.accepted.length===1&&rig.radio.inbox.length===0)next='accepted';break;
  case'accepted':if(elapsed>=2400)next='deliver';break;
  case'deliver':if(rig.radio.inbox.length===1&&elapsed>=1800)next='received';break;
  case'received':if(c?.requests===1&&rig.radio.inbox[0]?.latitude===28.12345&&elapsed>=3200)next='silence';break;
  case'silence':if(c?.valid&&!locatorRigFresh(rig))next='blocked';break;
  case'blocked':if(c?.requests===1&&rig.radio.inbox.length===1&&c.lines.slice(previous.linesAt).includes('Send blocked: no fresh GPS fix.')&&elapsed>=2200)next='complete';break;
 }
 if(!next)return{...previous,rig,elapsed};return{...previous,rig,phase:next,elapsed:0,linesAt:c?.lines.length??0,playing:next!=='complete'};
}
