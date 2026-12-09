import uno from './uno-r3-board-layout.json';
import {lineDriverPins} from './line-driver-layout';
import {lineBreadboardTies,lineButtonPins,lineBreadboardHole} from './line-breadboard-layout';
import type {LineChannels,LineControllerState} from './line-workshop-controller';
/** Reference-circuit resolver, not SPICE. Only an electrically conducting lead
 * joins its endpoints. Unsupported/floating drive states remain unresolved;
 * they are never replaced by made-up ADC or motor values. */
export type LineCircuitLead={id:string;from:string;to:string;conducting:boolean};
export const lineBbPort=(column:number,bank:-1|1,row:number)=>{lineBreadboardHole(column,bank,row);return`bb:${column+1}:${bank<0?'ABCDE'[row]:'FGHIJ'[row]}`;};
export const lineCircuitPorts=new Set([
 ...uno.headers.map(h=>'uno:'+h.name),...lineDriverPins.map(p=>'driver:'+p.name),
 ...['GND','VCC','OUT1','OUT3','OUT5'].map(p=>'sensor:'+p),
 ...lineBreadboardTies.flatMap(t=>Array.from({length:5},(_,row)=>lineBbPort(t.column,t.bank,row))),
 'pack:+','pack:-','motor:left:+','motor:left:-','motor:right:+','motor:right:-',
]);
export const lineReferenceLeads:LineCircuitLead[]=[
 ['logic-feed','uno:5V',lineBbPort(0,-1,0)],
 ['sensor-vcc',lineBbPort(0,-1,1),'sensor:VCC'],
 ['driver-vcc',lineBbPort(0,-1,2),'driver:VCC'],
 ['sensor-gnd','uno:GND-P1','sensor:GND'],
 ['left-reading','sensor:OUT1','uno:A0'],['centre-reading','sensor:OUT3','uno:A1'],['right-reading','sensor:OUT5','uno:A2'],
 ['driver-reference','uno:GND-P2','driver:GND2'],
 ['left-pwm','uno:D3','driver:PWMA'],['right-pwm','uno:D5','driver:PWMB'],
 ['left-direction-1','uno:D4','driver:AIN1'],['left-direction-2','uno:D7','driver:AIN2'],
 ['right-direction-1','uno:D8','driver:BIN1'],['right-direction-2','uno:D11','driver:BIN2'],
 ['standby','uno:D12','driver:STBY'],
 ['start-input','uno:D2',lineBbPort(10,-1,2)],['start-return','uno:GND-D',lineBbPort(10,1,2)],
 ['left-motor-1','driver:A01','motor:left:+'],['left-motor-2','driver:A02','motor:left:-'],
 ['right-motor-1','driver:B01','motor:right:+'],['right-motor-2','driver:B02','motor:right:-'],
 ['wheel-positive','pack:+','driver:VM'],['wheel-return','pack:-','driver:GND1'],
].map(([id,from,to])=>({id,from,to,conducting:true}));
export const lineReferenceCircuit=()=>lineReferenceLeads.map(w=>({...w}));
export type LineCircuitInput={leads:readonly LineCircuitLead[];usbPower:boolean;packPower:boolean;buttonInstalled:boolean;buttonPressed:boolean;buttonContacts?:readonly boolean[];programLoaded:boolean;controller:Pick<LineControllerState,'pwm'|'standby'>;optical:LineChannels|null};
export type LineCircuitResult={logicPowered:boolean;sensorPowered:boolean;driverLogicPowered:boolean;motorSupplyValid:boolean;commonReference:boolean;inputPressed:boolean;adc:LineChannels|null;standby:'HIGH'|'LOW'|'UNRESOLVED';wheelCommand:[number|null,number|null];faults:string[];referenceMissing:string[];referenceReady:boolean;nets:Record<string,string>};
export function lineResolveCircuit(input:LineCircuitInput):LineCircuitResult{
 for(const key of ['usbPower','packPower','buttonInstalled','buttonPressed','programLoaded'] as const)if(typeof input[key]!=='boolean')throw new TypeError('Expected boolean '+key);
 if(typeof input.controller.standby!=='boolean')throw new TypeError('Expected boolean standby');
 const roots=new Map([...lineCircuitPorts].map(p=>[p,p])),faults:string[]=[],occupied=new Map<string,string>();
 const find=(p:string):string=>{const parent=roots.get(p);if(parent===undefined)throw new RangeError('Unknown circuit port '+p);if(parent!==p){const root=find(parent);roots.set(p,root);return root;}return p;};
 const join=(a:string,b:string)=>{const x=find(a),y=find(b);if(x!==y)roots.set(x<y?y:x,x<y?x:y);},same=(a:string,b:string)=>find(a)===find(b);
 for(const t of lineBreadboardTies)for(let row=1;row<5;row++)join(lineBbPort(t.column,t.bank,0),lineBbPort(t.column,t.bank,row));
 join('uno:GND-D','uno:GND-P1');join('uno:GND-D','uno:GND-P2');join('driver:GND','driver:GND1');join('driver:GND','driver:GND2');
 if(input.buttonContacts!==undefined&&(!Array.isArray(input.buttonContacts)||input.buttonContacts.length!==4||Array.from(input.buttonContacts).some(v=>typeof v!=='boolean')))throw new TypeError('Expected four actual switch-contact flags');
 const buttonPins=lineButtonPins.filter((_,i)=>input.buttonInstalled&&(input.buttonContacts?.[i]??true));
 for(const bank of[-1,1]){const group=buttonPins.filter(p=>p.bank===bank);for(let i=1;i<group.length;i++)join(lineBbPort(group[0].column,group[0].bank,group[0].row),lineBbPort(group[i].column,group[i].bank,group[i].row));}
 if(input.buttonPressed)for(let i=1;i<buttonPins.length;i++)join(lineBbPort(buttonPins[0].column,buttonPins[0].bank,buttonPins[0].row),lineBbPort(buttonPins[i].column,buttonPins[i].bank,buttonPins[i].row));
 for(const p of buttonPins)occupied.set(lineBbPort(p.column,p.bank,p.row),'prepared switch leg');
 const ids=new Set<string>();for(const w of input.leads){if(ids.has(w.id))throw new RangeError('Duplicate wire id '+w.id);ids.add(w.id);find(w.from);find(w.to);if(typeof w.conducting!=='boolean')throw new TypeError('Expected boolean wire conductivity');for(const end of[w.from,w.to]){if(occupied.has(end))faults.push(`Two external connectors occupy ${end} (${occupied.get(end)} / ${w.id}).`);occupied.set(end,w.id);}if(w.conducting)join(w.from,w.to);}
 if((input.optical!==null&&(input.optical.length!==3||input.optical.some(v=>!Number.isInteger(v)||v<0||v>1023)))||input.controller.pwm.length!==2||input.controller.pwm.some(v=>!Number.isInteger(v)||v<0||v>255))throw new RangeError('Invalid controller or sensor signal.');
 const ground='uno:GND-D',logic='uno:5V';
 if(same(logic,ground))faults.push('The 5 V logic rail is shorted to ground.');
 if(same('pack:+','pack:-'))faults.push('The motor source positive and negative are joined.');
 if(same('pack:+',logic)||same('driver:VM',logic))faults.push('Logic 5 V and motor-positive rails are joined.');
 const hardFault=faults.length>0,logicPowered=input.usbPower&&!hardFault,
 commonReference=same('driver:GND',ground),sensorPowered=logicPowered&&same('sensor:VCC',logic)&&same('sensor:GND',ground),
 driverLogicPowered=logicPowered&&same('driver:VCC',logic)&&commonReference,
 motorSupplyValid=input.packPower&&same('pack:+','driver:VM')&&same('pack:-','driver:GND');
 const gpio:Record<string,number>={'uno:D3':input.controller.pwm[0],'uno:D5':input.controller.pwm[1],'uno:D4':255,'uno:D7':0,'uno:D8':255,'uno:D11':0,'uno:D12':input.controller.standby?255:0};
 const signal=(port:string,pullUp=false):number|null=>{
  if(!driverLogicPowered)return null;
  const matches=logicPowered&&input.programLoaded?Object.keys(gpio).filter(p=>same(p,port)):[];
  if(matches.length>1){faults.push(`Multiple controller outputs join ${port}.`);return null;}
  if(matches.length&& (same(port,ground)||same(port,logic))){faults.push(`A controller output at ${port} is forced onto a supply rail.`);return null;}
  if(matches.length)return gpio[matches[0]];
  if(same(port,ground))return 0;if(same(port,logic))return 255;return pullUp?255:null;
 };
 const stby=signal('driver:STBY',true),standby=stby===255?'HIGH':stby===0?'LOW':'UNRESOLVED';
 const optical=input.optical;
 const adc=sensorPowered&&optical!==null?(['uno:A0','uno:A1','uno:A2'].map(port=>{const found=['sensor:OUT1','sensor:OUT3','sensor:OUT5'].map((p,i)=>same(p,port)?i:-1).filter(i=>i>=0);if(found.length!==1||same(port,ground)||same(port,logic))return null;return optical[found[0]];}).every(v=>v!==null)?(['uno:A0','uno:A1','uno:A2'].map(port=>optical[['sensor:OUT1','sensor:OUT3','sensor:OUT5'].findIndex(p=>same(p,port))])as LineChannels):null):null;
 const inputPressed=logicPowered&&same('uno:D2',ground);
 const channel=(key:'A'|'B'):number|null=>{const pwm=signal('driver:PWM'+key),one=signal('driver:'+key+'IN1'),two=signal('driver:'+key+'IN2');if(pwm===null||one===null||two===null)return null;if(one===255&&two===0)return pwm;if(one===0&&two===255)return-pwm;faults.push(`Driver ${key} direction combination is outside this teaching model.`);return null;};
 const channels:[number|null,number|null]=standby==='HIGH'&&motorSupplyValid&&driverLogicPowered?[channel('A'),channel('B')]:[0,0];
 const wheel=(key:'left'|'right'):number|null=>{if(!motorSupplyValid||standby==='LOW')return 0;if(!driverLogicPowered||standby==='UNRESOLVED')return null;const positive='motor:'+key+':+',negative='motor:'+key+':-';for(const[i,k]of(['A','B']as const).entries()){if(same(positive,'driver:'+k+'01')&&same(negative,'driver:'+k+'02'))return channels[i];if(same(positive,'driver:'+k+'02')&&same(negative,'driver:'+k+'01'))return channels[i]===null?null:-channels[i]!;}return null;};
 const wheelCommand:[number|null,number|null]=hardFault?[null,null]:[wheel('left'),wheel('right')],referenceMissing=lineReferenceLeads.filter(w=>!same(w.from,w.to)).map(w=>w.id),nets=Object.fromEntries([...lineCircuitPorts].map(p=>[p,find(p)]));
 return{logicPowered,sensorPowered,driverLogicPowered,motorSupplyValid,commonReference,inputPressed,adc,standby,wheelCommand,faults:[...new Set(faults)],referenceMissing,referenceReady:!faults.length&&!referenceMissing.length,nets};
}
