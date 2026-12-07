/** Authored GPS/GSM teaching fixture in mm. Board contacts retain their source XY.
 * The two positive supplies remain distinct; only the logic references are joined. */
import{CubicBezierCurve3,Vector3,CurvePath,LineCurve3}from'three';
import{locatorMegaContacts,locatorMegaAt,locatorMegaLayout,type LocatorPoint as P}from'./locator-mega-board';
import gps from'./gps-alert-board-layout.json';
import{fonaHeader,fonaMounts,fonaAt,fonaLayout}from'./fona800-board';
export const locatorLayout={mega:[-70,11,-35],gps:[27,13,-48],fona:[88,16,9],bread:[-15,0,57],battery:[131,4.2,61],antenna:[85,2,-77],bank:[-115,6,73]}satisfies Record<string,P>;
export const locatorAdd=(a:P,b:readonly number[]):P=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export function locatorMegaPin(name:string):P{const p=locatorMegaContacts[name];if(!p)throw new RangeError('Unknown Mega contact '+name);return locatorAdd(locatorLayout.mega,p);}
export function locatorGpsPin(name:string):P{const pin=gps.header[name as keyof typeof gps.header];if(!pin)throw new RangeError('Unknown GPS header '+name);const p=gps.packages['microbuilder:1X09_ROUND_70'].pad.find(p=>p.name===pin)!;const header=gps.elements.find(e=>e.name==='JP1')!;return locatorAdd(locatorLayout.gps,[header.x-p.x-12.7,6.1,17.145-header.y]);}
export const locatorFonaPin=(name:Parameters<typeof fonaHeader>[0]):P=>locatorAdd(locatorLayout.fona,fonaHeader(name));
/** col0..4 = left strip A–E, col5..9 = right strip F–J; row0..16 =1–17. */
export function locatorBread(row:number,col:number):P{if(!Number.isInteger(row)||row<0||row>16||!Number.isInteger(col)||col<0||col>9)throw new RangeError('Unknown170-contact position');return locatorAdd(locatorLayout.bread,[(col<5?col-5.5:col-3.5)*2.54,9,(row-8)*2.54]);}
export const locatorMounts=[...locatorMegaLayout.holes.map((p,i)=>({id:'mega-'+i,board:'mega',at:locatorAdd(locatorLayout.mega,locatorMegaAt(+p.x,+p.y,-.8)),bore:1.6})),...gps.elements.filter(e=>e.package==='MOUNTINGHOLE_2.5_PLATED').map((e,i)=>({id:'gps-'+i,board:'gps',at:locatorAdd(locatorLayout.gps,[e.x-12.7,-1.6,17.145-e.y]),bore:1.25})),...fonaMounts.map((p,i)=>({id:'fona-'+i,board:'fona',at:locatorAdd(locatorLayout.fona,fonaAt(p.x,p.y,-.8)),bore:p.drill/2}))];
export const locatorGpsFrontRests=[-9,9].map(x=>locatorAdd(locatorLayout.gps,[x,-1.6,10]));
export const locatorAntennaContact=locatorAdd(locatorLayout.fona,[.889,2.1,-19.971]);
export const locatorBatteryContact=locatorAdd(locatorLayout.fona,[-15.619,3.3,-12.827]);
export const locatorSimElement=fonaLayout.elements.find(e=>e.name==='X6')!;
export type LocatorWire={id:string;label:string;from:P;to:P;ends:['male'|'female','male'|'female'];color:string;length:number;why:string;connection:string};
const wire=(id:string,label:string,from:P,to:P,ends:LocatorWire['ends'],color:string,why:string,connection:string,extra=0):LocatorWire=>({id,label,from,to,ends,color,length:Math.ceil((Math.hypot(...from.map((n,i)=>n-to[i]))+55+extra)/10)*10,why,connection});
const M=locatorMegaPin,G=locatorGpsPin,F=locatorFonaPin,B=locatorBread;
export const locatorWires:LocatorWire[]=[
 wire('logic-feed','USB-derived5V feed',M('5V'),B(2,0),['male','male'],'#c84e62','Feeds only GPS VIN and the modem logic-level reference. It does not replace the modem battery.','Mega5V → A3. All five holes A3–E3 share this strip.'),
 wire('logic-ground','Shared logic ground',M('GND-1'),B(0,0),['male','male'],'#3d485a','Establishes the voltage reference for GPS, the modem UART and Send.','MegaGND → A1. Ground strip A1–E1 is separate from5V strip A3–E3.'),
 wire('gps-vin','GPS VIN supply',B(2,1),G('VIN'),['male','female'],'#d3606b','The GPS carrier regulates VIN for its receiver. Leave its3.3V output free.','B3 → GPS VIN. This is not the GPS3.3V output.'),
 wire('gps-ground','GPS ground return',B(0,1),G('GND'),['male','female'],'#4d5968','Completes GPS power and references NMEA signal voltages.','B1 → GPS GND.'),
 wire('fona-vio','Modem logic reference',B(2,2),F('Vio'),['male','female'],'#cf657a','Sets the modem UART logic level to match the Mega. Radio energy still comes from its protected LiPo.','C3 → FONA Vio, never BAT.'),
 wire('fona-ground','Modem common reference',B(0,2),F('GND'),['male','female'],'#4e536b','Joins the two circuits at ground while keeping the two positive rails distinct.','C1 → FONA GND.'),
 wire('fona-key','Modem KEY strap',B(0,3),F('KEY'),['male','female'],'#77808f','Matches the retained guide’s KEY-to-ground arrangement for the modem power state.','D1 → FONA KEY. Keep the battery disconnected while fitting.'),
 wire('gps-tx','GPS TX → Mega RX1',G('TX'),M('19'),['female','male'],'#4f9db1','Location sentences leave the GPS transmit output and enter the Mega’s Serial1 receive input.','GPS TX → Mega19 (RX1),9600baud. USB Serial0 stays free for diagnostics.',10),
 wire('gps-rx','Mega TX1 → GPS RX',M('18'),G('RX'),['male','female'],'#9b77c3','Carries receiver configuration commands from the Mega’s dedicated Serial1 transmitter.','Mega18 (TX1) → GPS RX. Cross TX to RX.',20),
 wire('fona-tx','FONA TX → Mega RX2',F('TX'),M('17'),['female','male'],'#54a891','Returns OK, prompt, +CMGS and error bytes from the modem to the source parser.','FONA TX → Mega17 (RX2),9600baud. This is separate from the GPS link.',20),
 wire('fona-rx','Mega TX2 → FONA RX',M('16'),F('RX'),['male','female'],'#c59b51','Carries actual AT commands and the captured coordinate text from Serial2 to the modem.','Mega16 (TX2) → FONA RX. Cross TX to RX.',35),
 wire('send','Send input D7',M('7'),B(7,3),['male','male'],'#ae7bd0','The internal pull-up holds D7 high until the switch joins its two contact banks.','Mega7 → D8, which shares its strip with the switch leg at E8.'),
 wire('send-ground','Send switch return',B(0,4),B(7,6),['male','male'],'#647083','Grounds the opposite switch bank only while the cap is pressed. Do not put both jumpers on one contact pair.','E1 → G8, sharing the right strip with switch F8. The centre trench isolates D7 when released.'),
];
const mechanical=[
 {id:'locator-supports-mega',part:'locator-support-mega-0',title:'Place six insulating Mega supports',why:'Each bore matches a real board mounting hole. Their top faces support the solder side10.2mm above the tray.'},
 {id:'locator-mega-fit',part:'locator-mega-pcb',title:'Lower the unpowered Mega onto its supports',why:'Keep USB and both communication headers visible. No battery or USB cable is connected.'},
 {id:'locator-retainers-mega',part:'locator-retainer-mega-0',title:'Retain the Mega at all six bores',why:'The separate nylon screw heads sit on the PCB top; their shafts pass through actual drilled openings.'},
 {id:'locator-supports-gps',part:'locator-support-gps-0',title:'Place GPS supports and front rests',why:'The retained GPS carrier has two rear mounting holes. Two additional insulating front rests support the antenna end without inventing extra board holes.'},
 {id:'locator-gps-fit',part:'gps-antenna',title:'Seat the GPS with the ceramic face upward',why:'Its underside backup holder clears the tray. The upward-facing ceramic patch receives the simulated sky signal.'},
 {id:'locator-retainers-gps',part:'locator-retainer-gps-0',title:'Retain the GPS through its two real holes',why:'The fasteners use only the source carrier’s two rear holes; the front rests remain under the PCB.'},
 {id:'locator-supports-fona',part:'locator-support-fona-0',title:'Place the FONA supports',why:'The underside SIM holder needs clearance. Keep the battery and antenna connectors accessible.'},
 {id:'locator-sim',part:'locator-sim',title:'Slide the SIM into the underside holder',why:'Inspect the unpowered loose board underside-up. The card enters through the holder’s open edge and remains fitted while the board is turned over.'},
 {id:'locator-fona-fit',part:'gsm-fona-pcb',title:'Turn over and mount the FONA',why:'The fitted SIM travels with its holder. Lower the board onto its own two supports without resting the holder on the tray.'},
 {id:'locator-retainers-fona',part:'locator-retainer-fona-0',title:'Retain the modem board',why:'The two source mounting holes line up with the insulating support bores. Its separate battery remains disconnected.'},
 {id:'locator-bread',part:'locator-bread',title:'Place the170-contact breadboard',why:'Each numbered row has two independent five-hole strips. The centre gap separates the switch’s contact banks.'},
 {id:'locator-button',part:'locator-button-cap',title:'Seat the Send switch across the trench',why:'Four legs enter E8,F8,E10,F10. Each same-side pair is already joined; pressing connects the opposite banks.'},
 {id:'locator-antenna',part:'locator-antenna',title:'Place the GSM antenna away from the GPS patch',why:'The prepared coaxial lead remains attached to the patch. Keep both antennas clear of shielding metal.'},
 {id:'locator-antenna-plug',part:'locator-antenna-plug',title:'Seat the coaxial plug on the actual u.FL socket',why:'Align the matching connector and lower it straight onto the source-layout modem antenna socket. The battery is still disconnected.'},
 {id:'locator-battery',part:'locator-battery',title:'Park the protected modem battery with its plug free',why:'Place the pack, supplied pre-assembled keyed extension and plug rest together. The separate battery supplies modem radio bursts; its plug stays free until the circuit is checked.'},
 {id:'locator-bank',part:'locator-bank',title:'Park the optional USB bank, disconnected',why:'It is a later supervised alternative to the computer supply, not a second supply connected in parallel.'},
];
export const locatorFits=[...mechanical,...locatorWires.flatMap(w=>(['from','to']as const).map((end,i)=>({id:'locator-wire-'+w.id+'-'+end,part:'locator-wire-'+w.id+'-'+end,title:'Seat '+w.label+' · '+(i?'second':'first')+' end',why:w.connection+' '+w.why})))];
export type LocatorAssembly={done:number;active:boolean;progress:number};
export const locatorAssemblyInitial=():LocatorAssembly=>({done:0,active:false,progress:0});
export const locatorAssemblyPrepared=():LocatorAssembly=>({done:locatorFits.length,active:false,progress:0});
export const locatorFit=(a:LocatorAssembly,id:string)=>{const i=locatorFits.findIndex(f=>f.id===id);if(i<0)throw new RangeError('Unknown location-tracker fitting '+id);return i<a.done?1:i===a.done&&a.active?a.progress:0;};
export const locatorEase=(t:number)=>t*t*(3-2*t);
export const locatorStart=(a:LocatorAssembly,logic=false,battery=false)=>!logic&&!battery&&!a.active&&a.done<locatorFits.length?{...a,active:true,progress:0}:a;
export const locatorUndo=(a:LocatorAssembly,logic=false,battery=false)=>!logic&&!battery&&!a.active&&a.done>0?{done:a.done-1,active:false,progress:0}:a;
export function locatorTick(a:LocatorAssembly,ms:number,paused=false){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound fitting frames to0…100ms');if(paused||!a.active)return a;const t=Math.min(1,a.progress+ms/1600);return t>=1?{done:a.done+1,active:false,progress:0}:{...a,progress:t};}
export function locatorWireEnd(w:LocatorWire,a:LocatorAssembly,end:'from'|'to'){const p=w[end],t=locatorEase(locatorFit(a,'locator-wire-'+w.id+'-'+end));return new Vector3(p[0],p[1]+25*(1-t),p[2]);}
export function locatorWireRoute(w:LocatorWire,a:LocatorAssembly){const from=locatorWireEnd(w,a,'from'),to=locatorWireEnd(w,a,'to'),offset=(i:0|1)=>w.ends[i]==='female'?5.25:8,first=from.clone().add(new Vector3(0,offset(0),0)),last=to.clone().add(new Vector3(0,offset(1),0)),ceiling=Math.max(first.y,last.y);const curve=(h:number)=>{const c=new CubicBezierCurve3(first,new Vector3(first.x,ceiling+h,first.z),new Vector3(last.x,ceiling+h,last.z),last);c.arcLengthDivisions=180;return c;};let lo=1,hi=500;if(curve(lo).getLength()>w.length||curve(hi).getLength()<w.length)throw new RangeError('Prepared jumper cannot retain its length');for(let i=0;i<26;i++){const m=(lo+hi)/2;if(curve(m).getLength()<w.length)lo=m;else hi=m;}return curve((lo+hi)/2);}
export function locatorContinuity(a:LocatorAssembly,logicSource:boolean,batterySource:boolean){const fit=(id:string)=>locatorFit(a,id)===1,wire=(id:string)=>(['from','to']as const).every(end=>fit('locator-wire-'+id+'-'+end)),logic=logicSource&&fit('locator-mega-fit'),ground=wire('logic-ground'),supply=wire('logic-feed'),gpsPower=logic&&fit('locator-gps-fit')&&supply&&ground&&wire('gps-vin')&&wire('gps-ground'),gpsSerial=gpsPower&&wire('gps-tx')&&wire('gps-rx'),radioPower=batterySource&&fit('locator-battery')&&fit('locator-fona-fit')&&ground&&wire('fona-ground')&&wire('fona-key'),uart=logic&&radioPower&&supply&&wire('fona-vio')&&wire('fona-tx')&&wire('fona-rx'),button=logic&&fit('locator-button')&&ground&&wire('send')&&wire('send-ground');return{logic,gpsPower,gpsSerial,radioPower,uart,button,antenna:fit('locator-antenna')&&fit('locator-antenna-plug'),sim:fit('locator-sim'),positiveRailsJoined:false as const};}

/**160mm authored coax centreline. Its patch termination remains fixed to the
 * moving patch while the independent free plug lowers onto u.FL. */
export function locatorAntennaRoute(a:LocatorAssembly){const p=locatorEase(locatorFit(a,'locator-antenna')),q=locatorEase(locatorFit(a,'locator-antenna-plug')),start=new Vector3(locatorLayout.antenna[0]-19,locatorLayout.antenna[1]+45*(1-p),locatorLayout.antenna[2]),end=new Vector3(...locatorAntennaContact);end.y+=20*(1-q);const out=start.clone().add(new Vector3(-12,0,0)),make=(h:number)=>{const c=new CubicBezierCurve3(out,out.clone().add(new Vector3(-10,h,0)),end.clone().add(new Vector3(-15,h,-10)),end);c.arcLengthDivisions=180;return c;};let lo=0,hi=300;for(let i=0;i<26;i++){const m=(lo+hi)/2;if(make(m).getLength()<148)lo=m;else hi=m;}const path=new CurvePath<Vector3>();path.add(new LineCurve3(start,out));path.add(make((lo+hi)/2));return{curve:path,end,p,q};}

/** Turn the unpowered, SIM-loaded board above its supports before lowering it.
 * Rotating and lowering together would sweep a PCB corner through a support. */
export function locatorFonaMountPose(a:LocatorAssembly){const t=locatorFit(a,'locator-fona-fit'),turn=locatorEase(Math.min(1,t/.55)),lower=locatorEase(Math.max(0,(t-.55)/.45));return{lift:45*(1-lower),roll:Math.PI*(1-turn)};}
