import{headlightResistors,headlightHoleName}from'./headlight-layout';
export type HeadlightEndpoint={kind:'uno';pin:string}|{kind:'hole';hole:string}|{kind:'tail';partId:string};
const u=(pin:string):HeadlightEndpoint=>({kind:'uno',pin}),h=(hole:string):HeadlightEndpoint=>({kind:'hole',hole}),t=(partId:string):HeadlightEndpoint=>({kind:'tail',partId});
/** Tail ends are prepared solder joints, not removable sockets on bare component legs.
 * The student fits38removable ends; the twelve permanent tail joints remain attached. */
export const headlightConnections=[
 {id:'supply',title:'Feed the sensor supply tie',from:u('5V'),to:h('A17'),color:'#b65d68'},
 {id:'ground-feed',title:'Establish the common return',from:u('GND-P1'),to:h('F1'),color:'#465164'},
 {id:'ground-bridge',title:'Join the two return columns',from:h('J1'),to:h('E1'),color:'#465164'},
 {id:'roof-return',title:'Return the roof divider to ground',from:h('B5'),to:h('G1'),color:'#465164'},
 {id:'front-return',title:'Return the forward divider to ground',from:h('B9'),to:h('H1'),color:'#465164'},
 {id:'override-return',title:'Ground the override terminal bank',from:h('H11'),to:h('I1'),color:'#465164'},
 {id:'override-input',title:'Connect the held override input',from:u('D2'),to:h('C11'),color:'#aa80b8'},
 {id:'roof-supply',title:'Supply the prepared roof sensor',from:h('B17'),to:t('hl-ldr-roof-supply'),color:'#b65d68'},
 {id:'roof-signal',title:'Connect the roof sensor junction',from:t('hl-ldr-roof-signal'),to:h('B2'),color:'#ccac68'},
 {id:'roof-adc',title:'Read the roof junction at A0',from:u('A0'),to:h('C2'),color:'#ccac68'},
 {id:'front-supply',title:'Supply the prepared forward sensor',from:h('C17'),to:t('hl-ldr-front-supply'),color:'#b65d68'},
 {id:'front-signal',title:'Connect the forward sensor junction',from:t('hl-ldr-front-signal'),to:h('B6'),color:'#78a2bf'},
 {id:'front-adc',title:'Read the forward junction at A1',from:u('A1'),to:h('C6'),color:'#78a2bf'},
 ...[{id:'low-left',pin:'D5',input:'F2',output:'H5',ground:'A1',led:0,color:'#c28e64'},
 {id:'low-right',pin:'D6',input:'F3',output:'I6',ground:'B1',led:1,color:'#bc819a'},
 {id:'high-left',pin:'D9',input:'F4',output:'J7',ground:'C1',led:2,color:'#967cba'},
 {id:'high-right',pin:'D10',input:'F14',output:'H17',ground:'D1',led:3,color:'#6eaaa6'}].flatMap(b=>[
 {id:b.id+'-drive',title:'Connect '+b.pin+' to its limiter',from:u(b.pin),to:h(b.input),color:b.color},
 {id:b.id+'-anode',title:'Connect the limited '+b.id+' anode',from:h(b.output),to:t('hl-led-'+b.led+'-anode'),color:b.color},
 {id:b.id+'-return',title:'Return the '+b.id+' cathode',from:t('hl-led-'+b.led+'-cathode'),to:h(b.ground),color:'#465164'},
 ]),
];
export function headlightHoleAddress(name:string){const m=/^([A-J])(1[0-7]|[1-9])$/.exec(name);if(!m)throw new RangeError('Unknown headlight breadboard hole '+name);const letter=m[1],bank=letter<'F'?-1:1,row=(bank<0?'ABCDE':'FGHIJ').indexOf(letter);return{column:Number(m[2])-1,bank:bank as -1|1,row};}
export function headlightEndpointNode(e:HeadlightEndpoint){if(e.kind==='uno')return'uno:'+e.pin;if(e.kind==='tail')return e.partId;const h=headlightHoleAddress(e.hole);return'tie:'+(h.column+1)+':'+(h.bank<0?'ae':'fj');}
export const headlightOccupiedComponentHoles=[...headlightResistors.flatMap(r=>[headlightHoleName(r.a),headlightHoleName(r.b)]),'E11','E13','F11','F13'];
export const headlightRemovableEnds=headlightConnections.flatMap(w=>[w.from,w.to].flatMap((end,index)=>end.kind==='tail'?[]:[{id:w.id+':'+index,wire:w.id,index,end}]));
