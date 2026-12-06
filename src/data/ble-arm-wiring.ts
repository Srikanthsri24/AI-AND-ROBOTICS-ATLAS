import {bleArmBenchInitial,bleArmBenchFitEnd,bleArmBenchFitUsb,bleArmBenchFitPower,bleArmBenchFitHarness,bleArmBenchPowerLever,type BleArmBench} from './ble-arm-bench';
import {bleArmLogicWires,bleArmLogicConnected} from './ble-arm-logic-harness';
import {bleArmPowerLinks,bleArmPowerBanks,bleArmPowerConnected} from './ble-arm-power';
import {bleArmHarnessRows,bleArmHarnessTerminal,bleArmHarnessLeads,bleArmCouplerPoint,type HarnessRow} from './ble-arm-harness';
import {armNames} from './ble-arm';
type WireTarget={kind:'logic';wire:string;end:0|1}|{kind:'power';wire:string;end:0|1}|{kind:'lever';bank:number;port:number}|{kind:'harness';channel:number;row:'male'|HarnessRow}|{kind:'usb';end:0|1};
export type BleArmWireFit={id:string;part:string;title:string;instruction:string;why:string;check:string;target:WireTarget};
const fits:BleArmWireFit[]=[];
for(const wire of bleArmLogicWires)wire.ends.forEach((end,i)=>fits.push({id:`logic-${wire.id}-${i}`,part:`ble-arm-wire-${wire.id}-end-${i}`,title:`${wire.label} · ${end.label}`,instruction:`Seat this lead on ${end.label}. Follow the highlighted connector to its actual socket or header, keeping both sources off.`,why:wire.why,check:'The grip remains outside the socket and its metal contact is fully seated. The opposite end stays in place.',target:{kind:'logic',wire:wire.id,end:i as 0|1}}));
const close=(bank:number,port:number)=>fits.push({id:`clamp-${bank}-${port}`,part:`ble-arm-splice-${bank}-lever-${port}`,title:`${bleArmPowerBanks[bank].label} · close port ${port+1}`,instruction:'With the conductor fully seated, close the highlighted lever. The prepared metal stays inside the splice and the insulation reaches its entry.',why:'The closed lever retains this connection to the block’s common contact bar. A nearby wire or a partly inserted end does not complete the circuit.',check:'The lever is fully down and this conductor remains seated. Positive and return blocks stay separate.',target:{kind:'lever',bank,port}});
for(const wire of bleArmPowerLinks)wire.ends.forEach((end,i)=>{
 fits.push({id:`power-${wire.id}-${i}`,part:`ble-arm-power-${wire.id}-end-${i}`,title:`${wire.label} · ${end.label}`,instruction:end.kind==='clamp'?`Insert this prepared conductor into ${end.label}. Its lever is already open; seat the conductor before closing it in the next step.`:`Seat the highlighted connector on ${end.label}. Keep USB and the separate servo source off.`,why:wire.why,check:end.kind==='clamp'?'All prepared metal enters the port; the jacket stops at its entry.':'The actual pin seats in its named socket, with the insulating grip outside.',target:{kind:'power',wire:wire.id,end:i as 0|1}});
 if(end.kind==='clamp')close(end.bank!,end.port!);
});
for(let channel=0;channel<6;channel++){
 fits.push({id:`servo-${channel}-male`,part:`ble-arm-servo-${channel}-extension-plug`,title:`${armNames[channel]} · join the three-way extension`,instruction:'Match brown to brown, red to red and orange to orange. Slide the extension’s actual three pins into the factory socket; do not rotate or force the halves.',why:'This extension joins the servo’s factory lead to three separate far-end connections. Brown returns motor current, red brings the independent 6 V supply and orange carries its channel’s pulse.',check:'All three contacts engage and the two insulating housings meet. Joining this coupler alone does not connect the far ends.',target:{kind:'harness',channel,row:'male'}});
 for(const row of bleArmHarnessRows){
  const terminal=bleArmHarnessTerminal(channel,row.id);
  fits.push({id:`servo-${channel}-${row.id}`,part:`ble-arm-servo-${channel}-${row.id}-extension-end`,title:`${armNames[channel]} · ${row.label}`,instruction:`Seat the highlighted ${row.label.toLowerCase()} end at ${terminal.label}. `+(row.id==='signal'?'Use this channel’s signal pin, not its V+ or GND row.':'The splice lever is open; seat this prepared conductor before closing it.'),why:row.id==='signal'?`Only this orange lead carries channel ${channel} position pulses from the PWM driver. Motor power comes from the separate distribution, not the PCA V+ pin.`:row.id==='power'?'This red conductor carries motor power directly from the regulated 6 V distribution. Keep it away from the Uno 5 V and PCA logic VCC.':'This brown conductor returns motor current directly to the source through the return splices. The separate Uno ground lead supplies a shared pulse reference.',check:row.id==='signal'?'The female contact engages only the named channel signal pin.':'The prepared metal is inside the correct port and its jacket reaches the entry.',target:{kind:'harness',channel,row:row.id}});
  if(row.id!=='signal')close(terminal.bank!,terminal.port!);
 }
}
close(1,4); // The one unused port stays empty and closed.
for(const end of [0,1] as const)fits.push({id:`usb-${end}`,part:end?'ra-arm-usb-a-grip':'ra-arm-usb-b-grip',title:end?'Computer · fit USB-A':'Uno · fit USB-B',instruction:`Seat the actual ${end?'USB-A plug in the computer':'USB-B plug in the Uno'}. The host remains switched off until the separate operating checks.`,why:'USB carries program upload, serial data and controller logic power. It does not supply the six servo motors.',check:'The metal shell seats in its socket and the cable grip remains outside. Neither source is enabled by this fitting.',target:{kind:'usb',end}});
export const bleArmWireFits:readonly BleArmWireFit[]=fits;
export type BleArmWiring={bench:BleArmBench;completed:readonly string[];active:string|null;progress:number};
/** Prepared final wiring starts disconnected, independently of the temporary
 * prewired service jig. Open splice levers are visible preparation, not contact. */
export function bleArmWiringInitial():BleArmWiring{
 const bench=bleArmBenchInitial();bench.usbFit=[12,12];bench.logicFit=Object.fromEntries(bleArmLogicWires.map(w=>[w.id,[12,12]]));
 bench.power={fit:Object.fromEntries(bleArmPowerLinks.map(w=>[w.id,[12,12]])),levers:bleArmPowerBanks.map(()=>Array(5).fill(1))};
 bench.harness={female:Array(6).fill(0),male:Array(6).fill(12),ends:{ground:Array(6).fill(12),power:Array(6).fill(12),signal:Array(6).fill(12)}};
 return{bench,completed:[],active:null,progress:0};
}
export function bleArmWiringStart(s:BleArmWiring,id:string):BleArmWiring{
 if(s.bench.host||s.bench.servo)throw new Error('Switch both sources off before fitting final wiring');
 const i=bleArmWireFits.findIndex(f=>f.id===id);if(i<0)throw new RangeError('Unknown final wiring step');
 if(s.active||s.completed.includes(id)||bleArmWireFits.slice(0,i).some(f=>!s.completed.includes(f.id)))throw new Error('Follow the final wiring steps in order');
 return{...s,active:id,progress:0};
}
export function bleArmWiringAdvance(s:BleArmWiring,ms:number):BleArmWiring{
 if(!Number.isFinite(ms)||ms<0||ms>60000)throw new RangeError('Use a finite fitting interval up to one minute');if(!s.active)return s;
 const fit=bleArmWireFits.find(f=>f.id===s.active)!,progress=Math.min(1,s.progress+ms/1200),p=progress>1-1e-12?1:progress,eased=p*p*(3-2*p),travel=12*(1-eased),t=fit.target;
 const bench=t.kind==='logic'?bleArmBenchFitEnd(s.bench,t.wire,t.end,travel):t.kind==='power'?bleArmBenchFitPower(s.bench,t.wire,t.end,travel):t.kind==='lever'?bleArmBenchPowerLever(s.bench,t.bank,t.port,1-eased):t.kind==='harness'?bleArmBenchFitHarness(s.bench,t.channel,t.row,travel):bleArmBenchFitUsb(s.bench,t.end,travel);
 return{bench,completed:p===1?[...s.completed,fit.id]:s.completed,active:p===1?null:s.active,progress:p===1?0:p};
}
export function bleArmWiringReady(s:BleArmWiring){return !s.active&&bleArmWireFits.every(f=>s.completed.includes(f.id))&&!s.bench.host&&!s.bench.servo&&s.bench.usbFit.every(v=>v===0)&&bleArmLogicWires.every(w=>bleArmLogicConnected(s.bench.logicFit,w.id))&&bleArmPowerLinks.every(w=>bleArmPowerConnected(s.bench.power,w.id))&&s.bench.power.levers.every(row=>row.every(v=>v===0))&&bleArmHarnessLeads(s.bench.harness,s.bench.power).every(l=>l.signal&&l.power&&l.ground);}

/** Camera approaches the actual entry face, rather than looking through a
 * socket housing. A small raised angle keeps the surrounding connection visible. */
export function bleArmWireView(part:string,angles:readonly number[]):[number,number,number]|null{
 const fit=bleArmWireFits.find(f=>f.part===part);if(!fit)return null;const t=fit.target;
 if(t.kind==='logic')return[-.25,1.5,.6];
 if(t.kind==='usb')return[t.end?1:-1,.4,.3];
 if(t.kind==='lever')return[.15,1.4,bleArmPowerBanks[t.bank].direction];
 if(t.kind==='power'){const out=bleArmPowerLinks.find(w=>w.id===t.wire)!.ends[t.end].out;return[out[0]+.15,out[1]+(bleArmPowerLinks.find(w=>w.id===t.wire)!.ends[t.end].kind==='clamp'?1.4:.4),out[2]];}
 if(t.row!=='male'){const out=bleArmHarnessTerminal(t.channel,t.row).out;return[out[0]+.15,out[1]+(t.row==='signal'?.4:1.4),out[2]];}
 const out=bleArmCouplerPoint(t.channel,'male',12,'power',angles).sub(bleArmCouplerPoint(t.channel,'male',0,'power',angles)).normalize();return[out.x+.15,out.y+.35,out.z];
}
