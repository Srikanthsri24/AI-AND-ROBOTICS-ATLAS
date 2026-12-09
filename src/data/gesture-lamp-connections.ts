export type LampEndpoint={kind:'uno';pin:string}|{kind:'hole';hole:string}|{kind:'sensor';channel:'left'|'right';receiver:boolean;pin:0|1|2}|{kind:'led';led:number;role:'anode'|'cathode'};
export type LampLead={id:string;title:string;purpose:string;from:LampEndpoint;to:LampEndpoint;color:string};
const u=(pin:string):LampEndpoint=>({kind:'uno',pin}),h=(hole:string):LampEndpoint=>({kind:'hole',hole}),s=(channel:'left'|'right',receiver:boolean,pin:0|1|2):LampEndpoint=>({kind:'sensor',channel,receiver,pin}),l=(led:number,role:'anode'|'cathode'):LampEndpoint=>({kind:'led',led,role});
export const gestureLampResistors=[{id:'led-0',pin:'D5',led:0,a:'F7',b:'F10',input:'G7',output:'G10',ground:'B5'},{id:'led-1',pin:'D6',led:1,a:'G8',b:'G11',input:'F8',output:'F11',ground:'C5'},{id:'led-2',pin:'D9',led:2,a:'H9',b:'H12',input:'F9',output:'F12',ground:'D5'}]as const;
export const gestureLampConnections:LampLead[]=[
 {id:'5v-feed',title:'Supply the four optical housings',purpose:'The five holes in column2 A–E distribute Uno-derived 5 V to the four separate optical units.',from:u('5V'),to:h('A2'),color:'#bd5d6e'},
 {id:'ground-feed',title:'Establish the common signal return',purpose:'Column3 A–E joins Uno ground, the left pair and two independent return bridges.',from:u('GND-P1'),to:h('A3'),color:'#414b5d'},
 {id:'right-ground-bridge',title:'Return the right optical pair',purpose:'The mini board has no power rails. This real jumper joins column3 to column4 for the right emitter and receiver.',from:h('D3'),to:h('A4'),color:'#414b5d'},
 {id:'lamp-ground-bridge',title:'Return all three LED branches',purpose:'A separate jumper joins column3 to column5. Each LED then has its own cathode contact.',from:h('E3'),to:h('A5'),color:'#414b5d'},
 ...([{channel:'left' as const,receiver:false,supply:'B2',ground:'B3'},{channel:'left' as const,receiver:true,supply:'C2',ground:'C3'},{channel:'right' as const,receiver:false,supply:'D2',ground:'B4'},{channel:'right' as const,receiver:true,supply:'E2',ground:'C4'}]).flatMap(p=>{const name=p.channel+'-'+(p.receiver?'receiver':'emitter');return[
 {id:name+'-5v',title:'Power '+name,purpose:'The female end mates to the prepared sensor adapter; the male end uses its own 5 V tie hole.',from:s(p.channel,p.receiver,0),to:h(p.supply),color:'#bd5d6e'},
 {id:name+'-gnd',title:'Ground '+name,purpose:'Supply alone is insufficient. This separate return completes the optical unit power circuit.',from:s(p.channel,p.receiver,1),to:h(p.ground),color:'#414b5d'},
 ...(p.receiver?[{id:name+'-signal',title:'Read '+p.channel+' interruptions',purpose:'The powered active-low receiver signal reaches Uno '+(p.channel==='left'?'D2':'D3')+'. The first interrupted path determines swipe direction.',from:s(p.channel,true,2),to:u(p.channel==='left'?'D2':'D3'),color:p.channel==='left'?'#c7a35e':'#6c9cb8'}]:[])];}),
 ...gestureLampResistors.flatMap(r=>[
 {id:r.id+'-pwm',title:'Drive LED '+(r.led+1)+' from '+r.pin,purpose:'The PWM output reaches the input side of this LED’s own 220 Ω limiter, never the LED directly.',from:u(r.pin),to:h(r.input),color:['#719b80','#a578b4','#c39165'][r.led]},
 {id:r.id+'-anode',title:'Connect LED '+(r.led+1)+' positive tail',purpose:'An instructor-prepared soldered tail joins this anode to the output side of its own series resistor.',from:l(r.led,'anode'),to:h(r.output),color:['#719b80','#a578b4','#c39165'][r.led]},
 {id:r.id+'-cathode',title:'Return LED '+(r.led+1)+' to ground',purpose:'A separate prepared cathode tail reaches the common return column. Opening this branch removes only this LED’s current.',from:l(r.led,'cathode'),to:h(r.ground),color:'#414b5d'},
 ]),
];
export function gestureLampHole(hole:string){const m=/^([A-J])(\d{1,2})$/.exec(hole);if(!m||+m[2]<1||+m[2]>17)throw new RangeError('Unknown lamp mini-board hole '+hole);const letter=m[1].charCodeAt(0)-65;return{column:+m[2]-1,bank:(letter<5?-1:1)as -1|1,row:letter%5};}
export function gestureLampNode(end:LampEndpoint){if(end.kind==='uno')return'uno:'+end.pin;if(end.kind==='hole'){const h=gestureLampHole(end.hole);return'tie:'+h.bank+':'+h.column;}if(end.kind==='sensor')return'sensor:'+end.channel+':'+(end.receiver?'receiver':'emitter')+':'+end.pin;return'led:'+end.led+':'+end.role;}
/** Distinct physical ends may share a five-hole tie, but not one physical hole. */
export function gestureLampEndpointKey(end:LampEndpoint){return end.kind==='hole'?'hole:'+end.hole:gestureLampNode(end);}
