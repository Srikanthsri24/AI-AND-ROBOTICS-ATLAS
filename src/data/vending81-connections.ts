/** Planned physical harness. Not evidence of rendered or fitted contacts. */
export type V81Endpoint={kind:'uno';pin:string}|{kind:'hole';hole:string}|{kind:'sensor';pair:'token'|'chute';receiver:boolean;pin:0|1|2}|{kind:'servo';lane:number;pin:0|1|2}|{kind:'button';lane:number;pin:0|1}|{kind:'supply';pin:'5V'|'GND'}|{kind:'distribution';rail:'5V'|'GND';port:number};
export type V81Lead={id:string;from:V81Endpoint;to:V81Endpoint;color:string;purpose:string};
const u=(pin:string):V81Endpoint=>({kind:'uno',pin}),h=(hole:string):V81Endpoint=>({kind:'hole',hole}),sensor=(pair:'token'|'chute',receiver:boolean,pin:0|1|2):V81Endpoint=>({kind:'sensor',pair,receiver,pin}),servo=(lane:number,pin:0|1|2):V81Endpoint=>({kind:'servo',lane,pin}),button=(lane:number,pin:0|1):V81Endpoint=>({kind:'button',lane,pin});
const bus=(rail:'5V'|'GND',port:number):V81Endpoint=>({kind:'distribution',rail,port});
const ground='#414b5d',positive='#bd5d6e';
export const vending81Connections:V81Lead[]=[
 {id:'logic-feed',from:u('5V'),to:h('A1'),color:positive,purpose:'Uno-derived logic supply feeds only the four optical units, not the four servo motors.'},
 {id:'logic-return',from:u('GND-P1'),to:h('A2'),color:ground,purpose:'Establish the common signal return.'},
 ...[['D2','A3'],['E2','A4']].map(([a,b],i)=>({id:'return-bridge-'+i,from:h(a),to:h(b),color:ground,purpose:'Join two separate five-hole ground ties; this mini board has no continuous power rails.'})),
 {id:'servo-source-plus',from:{kind:'supply',pin:'5V'},to:bus('5V',0),color:positive,purpose:'Independent regulated5V servo supply; do not join this positive rail to Uno5V.'},
 {id:'servo-source-return',from:{kind:'supply',pin:'GND'},to:bus('GND',0),color:ground,purpose:'Join the independent servo return to the Uno signal reference.'},
 {id:'servo-common-reference',from:h('D3'),to:bus('GND',5),color:ground,purpose:'A low-current reference joins Uno ground to the external servo return. Servo motor current stays on the separate distribution bar.'},
 ...([{pair:'token',receiver:false,power:'B1',ground:'B2'},{pair:'token',receiver:true,power:'C1',ground:'C2'},{pair:'chute',receiver:false,power:'D1',ground:'B3'},{pair:'chute',receiver:true,power:'E1',ground:'C3'}]as const).flatMap(p=>{const id=p.pair+'-'+(p.receiver?'receiver':'emitter');return[
 {id:id+'-power',from:sensor(p.pair,p.receiver,0),to:h(p.power),color:positive,purpose:'Power this optical unit through its prepared adapter.'},
 {id:id+'-ground',from:sensor(p.pair,p.receiver,1),to:h(p.ground),color:ground,purpose:'Complete this optical unit return.'},
 ...(p.receiver?[{id:id+'-signal',from:sensor(p.pair,true,2),to:u(p.pair==='token'?'D2':'D3'),color:p.pair==='token'?'#c7a35e':'#6c9cb8',purpose:'Read the powered active-low receiver with INPUT_PULLUP.'}]:[]),
 ];}),
 ...Array.from({length:4},(_,lane)=>[
 {id:'servo-'+lane+'-power',from:servo(lane,0),to:bus('5V',lane+1),color:positive,purpose:'Feed only this motor from the independent regulated5V tie.'},
 {id:'servo-'+lane+'-ground',from:servo(lane,1),to:bus('GND',lane+1),color:ground,purpose:'Return this servo to both its supply and the common signal reference.'},
 {id:'servo-'+lane+'-signal',from:servo(lane,2),to:u('D'+(8+lane)),color:['#a578b4','#719b80','#c39165','#6c9cb8'][lane],purpose:'Request this lane position; the pulse alone cannot power its motor.'},
 {id:'button-'+lane+'-signal',from:button(lane,0),to:u('D'+(4+lane)),color:['#b4474b','#965684','#dcaa56','#465c7a'][lane],purpose:'The normally-open selection switch pulls its own Uno input low when pressed.'},
 {id:'button-'+lane+'-ground',from:button(lane,1),to:h(['B4','C4','D4','E4'][lane]),color:ground,purpose:'Complete this switch return. Use distinct poles of the tactile switch.'},
 ]).flat(),
];
export function vending81EndpointKey(e:V81Endpoint):string{if(e.kind==='hole')return'hole:'+e.hole;if(e.kind==='uno'||e.kind==='supply')return e.kind+':'+e.pin;if(e.kind==='distribution'){if(!Number.isInteger(e.port)||e.port<0||e.port>5)throw new RangeError('Unknown distribution terminal');return'distribution:'+e.rail+':'+e.port;}if(e.kind==='sensor')return'sensor:'+e.pair+':'+(e.receiver?'receiver':'emitter')+':'+e.pin;return e.kind+':'+e.lane+':'+e.pin;}
export function vending81Node(e:V81Endpoint){if(e.kind==='distribution'){vending81EndpointKey(e);return'distribution-rail:'+e.rail;}if(e.kind!=='hole')return vending81EndpointKey(e);const m=/^([A-J])(\d{1,2})$/.exec(e.hole);if(!m||+m[2]<1||+m[2]>17)throw new RangeError('Unknown vending mini-board hole');return'tie:'+(m[1]<'F'?'left':'right')+':'+m[2];}
export function vending81Circuit(connected:ReadonlySet<string>){const edges=new Map<string,Set<string>>();for(const lead of vending81Connections){if(!connected.has(lead.id))continue;const a=vending81Node(lead.from),b=vending81Node(lead.to);if(!edges.has(a))edges.set(a,new Set());if(!edges.has(b))edges.set(b,new Set());edges.get(a)!.add(b);edges.get(b)!.add(a);}const joins=(a:V81Endpoint,b:V81Endpoint)=>{const target=vending81Node(b),todo=[vending81Node(a)],seen=new Set<string>();while(todo.length){const n=todo.pop()!;if(n===target)return true;if(seen.has(n))continue;seen.add(n);todo.push(...edges.get(n)??[]);}return false;};const reference=u('GND-P1'),sensorPower=(pair:'token'|'chute',receiver:boolean)=>joins(sensor(pair,receiver,0),u('5V'))&&joins(sensor(pair,receiver,1),reference);return{
 optics:(['token','chute']as const).map((pair,i)=>({emitter:sensorPower(pair,false),receiver:sensorPower(pair,true),signal:joins(sensor(pair,true,2),u('D'+(2+i)))})),
 servos:Array.from({length:4},(_,i)=>({power:joins(servo(i,0),{kind:'supply',pin:'5V'})&&joins(servo(i,1),{kind:'supply',pin:'GND'}),reference:joins(servo(i,1),reference),signal:joins(servo(i,2),u('D'+(8+i)))})),
 buttons:Array.from({length:4},(_,i)=>joins(button(i,0),u('D'+(4+i)))&&joins(button(i,1),reference)),
 isolatedPositiveRails:!joins(u('5V'),{kind:'supply',pin:'5V'}),
 };}
