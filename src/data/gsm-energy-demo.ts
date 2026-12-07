import{energyReading}from'./gsm-energy';import type{GsmMeter}from'./gsm-energy-controller';
export const gsmDemoScenes=[
 {id:'ready',title:'See the entire meter working',text:'Play a guided tour of power, current, energy and messaging. This prepared example is separate from your saved workshop.',part:'gsm-fixture'},
 {id:'boot',title:'1. Give the brain its instructions',text:'USB powers the Uno and sensor logic. The separate modem battery supplies the radio. The measured5V loop is still off.',part:'gsm-uno-mcu'},
 {id:'open',title:'2. An open wire stops the current',text:'The source is on, but the raised return lead breaks the loop. The sensor reads voltage while current and load power stay zero.',part:'gsm-wire-load-return'},
 {id:'off440',title:'3. Switch the measured source off',text:'Before moving a wire, turn off the5V loop. The computer and modem can keep their separate supplies.',part:'gsm-supply'},
 {id:'move440',title:'4. Connect two resistors in series',text:'Watch the actual return plug lift, move and seat at row17. The current must pass through both220Ω resistors.',part:'gsm-wire-load-return'},
 {id:'measure440',title:'5. Measure energy over one minute',text:'Turn the5V source back on. The tour advances60 simulated seconds through the meter’s sample loop. Two resistors draw about11mA.',part:'gsm-r2'},
 {id:'off220',title:'6. Power off before the next comparison',text:'The source turns off again. The Uno keeps the energy already measured in this boot session.',part:'gsm-supply'},
 {id:'move220',title:'7. Return through the first resistor',text:'The same plug moves to row13. The second resistor stays mounted but is outside this selected current path.',part:'gsm-wire-load-return'},
 {id:'measure220',title:'8. See the faster energy rise',text:'One220Ω resistor draws about23mA. Another60 simulated seconds adds about twice the energy of the earlier series-load minute.',part:'gsm-r1'},
 {id:'send',title:'9. Ask for one snapshot',text:'The Uno sends M’s captured power and energy through its UART commands. The snapshot is frozen while live sensing continues.',part:'gsm-fona-header-RX'},
 {id:'deliver',title:'10. Follow the modem replies',text:'The virtual modem must return text mode, a prompt, CMGS and OK. Only then does the snapshot appear in the simulated phone inbox.',part:'gsm-phone'},
 {id:'offline',title:'11. Try an unavailable network',text:'The virtual carrier becomes unavailable. The meter still measures the local circuit; the earlier inbox message remains history.',part:'gsm-fona-NETSTAT'},
 {id:'sendFailed',title:'12. Request another report',text:'A new snapshot is requested once. No old reply can turn this request into a success.',part:'gsm-fona-U1'},
 {id:'error',title:'13. Keep measuring through the error',text:'The modem declines this request. The Uno reports the failure, continues adding energy and does not repeatedly resend the SMS.',part:'gsm-phone'},
 {id:'complete',title:'A working meter with an honest result',text:'The phone holds the accepted earlier snapshot. The latest request failed, while the live meter keeps measuring. Explore the controls or replay the tour.',part:'gsm-fixture'},
]as const;
export type GsmDemoPhase=typeof gsmDemoScenes[number]['id'];
export type GsmDemo={phase:GsmDemoPhase;playing:boolean;elapsed:number;at:number;wh:number;requestAt:number|null};
export const gsmDemoInitial=():GsmDemo=>({phase:'ready',playing:false,elapsed:0,at:0,wh:0,requestAt:null});
export const gsmDemoStart=():GsmDemo=>({...gsmDemoInitial(),phase:'boot',playing:true});
export function gsmDemoTargets(phase:GsmDemoPhase):{load:0|220|440;bench:boolean;online:boolean}{return{load:['ready','boot','open','off440'].includes(phase)?0:['move440','measure440','off220'].includes(phase)?440:220,bench:['open','measure440','measure220','send','deliver','offline','sendFailed','error','complete'].includes(phase),online:!['offline','sendFailed','error','complete'].includes(phase)};}
export function gsmDemoShouldAdvance(s:GsmDemo,m:GsmMeter|null){const load=s.phase==='measure440'?440:s.phase==='measure220'?220:null;return s.playing&&s.elapsed>=350&&load!==null&&!!m&&m.valid&&Math.abs(m.watts-energyReading(load).watts)<1e-9&&m.now-s.at<60000;}
export function gsmDemoTick(s:GsmDemo,ms:number,m:GsmMeter|null,returnSeated:boolean):GsmDemo{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound demo frames');if(!s.playing)return s;s={...s,elapsed:s.elapsed+ms};let next:GsmDemoPhase|null=null;const fresh=!!m&&m.valid&&!m.halted;
 switch(s.phase){
 case'boot':if(fresh&&m.volts===0&&returnSeated&&s.elapsed>=2500)next='open';break;
 case'open':if(fresh&&m.volts===5&&m.watts===0&&s.elapsed>=3000)next='off440';break;
 case'off440':if(fresh&&m.volts===0&&s.elapsed>=1000)next='move440';break;
 case'move440':if(returnSeated&&s.elapsed>=1800)next='measure440';break;
 case'measure440':if(fresh&&Math.abs(m.watts-energyReading(440).watts)<1e-9&&m.now-s.at>=60000&&m.wh>s.wh&&s.elapsed>=3000)next='off220';break;
 case'off220':if(fresh&&m.volts===0&&s.elapsed>=1000)next='move220';break;
 case'move220':if(returnSeated&&s.elapsed>=1800)next='measure220';break;
 case'measure220':if(fresh&&Math.abs(m.watts-energyReading(220).watts)<1e-9&&m.now-s.at>=60000&&m.wh>s.wh&&s.elapsed>=3000)next='send';break;
 case'send':case'sendFailed':if(m?.snapshot&&m.snapshot.at>=s.at&&(m.sms!=='IDLE'||m.lastSms?.requestedAt===m.snapshot.at)&&s.elapsed>=1200){next=s.phase==='send'?'deliver':'error';s={...s,requestAt:m.snapshot.at};}break;
 case'deliver':if(m?.lastSms?.status==='accepted'&&m.lastSms.requestedAt===s.requestAt&&s.elapsed>=1500)next='offline';break;
 case'offline':if(s.elapsed>=2000)next='sendFailed';break;
 case'error':if(fresh&&m.lastSms&&m.lastSms.status!=='accepted'&&m.lastSms.requestedAt===s.requestAt&&m.sampledAt>m.lastSms.at&&m.wh>s.wh&&s.elapsed>=2000)next='complete';break;
 }
 if(!next)return s;return{...s,phase:next,elapsed:0,at:m?.now??0,wh:m?.wh??0,playing:next!=='complete'};
}
