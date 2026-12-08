import {CubicBezierCurve3,CurvePath,LineCurve3,Vector3} from 'three';
import {roomDialOrigin} from './room-target-dial';
import {roomUnoSocket} from './room-uno-layout';
import {roomDistributionContact} from './room-distribution';
import type {RoomShellState} from './room-shell-assembly';
export type RoomDialWireKey='high'|'low'|'wiper';
export type RoomDialWireMotion={source:number};
export type RoomDialWireState=RoomShellState;
export const roomDialWireSpecs=[
 {key:'high' as const,index:2,source:'5v',kind:'board' as const,color:'#c34f5b',length:250,rise:1,side:-20,label:'5 V outer terminal'},
 {key:'low' as const,index:0,source:'gnd',kind:'board' as const,color:'#303b4c',length:250,rise:1,side:60,label:'GND outer terminal'},
 {key:'wiper' as const,index:1,source:'A0',kind:'uno' as const,color:'#c4a04d',length:150,rise:2,side:0,label:'A0 centre wiper'},
];
/** The complete potentiometer is supplied with these three leads already soldered. */
export function roomDialWirePorts(key:RoomDialWireKey,m:RoomDialWireMotion){
 const w=roomDialWireSpecs.find(w=>w.key===key);
 if(!w||!Number.isFinite(m.source)||m.source<0||m.source>12)throw new RangeError('Invalid dial lead or fitting pose');
 const source=w.kind==='uno'?roomUnoSocket('A0'):roomDistributionContact(w.key==='high'?'5v':'gnd',4);
 const sourceTip=new Vector3(source.entry[0],source.entry[1]-(w.kind==='uno'?4.1:4.6)+m.source,source.entry[2]);
 const approach=Math.max(0,(m.source-4.6)/(12-4.6));if(w.key==='high')sourceTip.x-=8*approach*approach*(3-2*approach);
 const eyelet=new Vector3(roomDialOrigin[0]+(w.index-1)*5,roomDialOrigin[1]-11.5,roomDialOrigin[2]-8.2);
 return {wire:w,sourceEntry:source.entry,sourceTip,sourceJacket:sourceTip.clone().add(new Vector3(0,13,0)),eyelet,dialJacket:eyelet.clone().add(new Vector3(0,0,-4.6))};
}
class DialLeadCurve extends CubicBezierCurve3 {
 side=0;override getPoint(t:number,target=new Vector3()){super.getPoint(t,target);target.x+=this.side*16*t*t*(1-t)*(1-t);return target;}
 override getTangent(t:number,target=new Vector3()) {const u=1-t;return target.copy(this.v1).sub(this.v0).multiplyScalar(3*u*u).addScaledVector(this.v2.clone().sub(this.v1),6*u*t).addScaledVector(this.v3.clone().sub(this.v2),3*t*t).add(new Vector3(this.side*32*t*u*(1-2*t),0,0)).normalize();}
}
class DialLeadPath extends CurvePath<Vector3> {
 override getTangent(t:number,target=new Vector3()) {if(t===0)return this.curves[0].getTangent(0,target);if(t===1)return this.curves[this.curves.length-1].getTangent(1,target);return super.getTangent(t,target);}
}
export function roomDialWireCurve(key:RoomDialWireKey,m:RoomDialWireMotion){
 const p=roomDialWirePorts(key,m),path=new DialLeadPath();
 let a=p.sourceJacket.clone(),prefix=0;
 if(key==='high'){
  // A short smooth left service bend clears the earlier sensor lead before the long loop rises.
  a.add(new Vector3(-8,6,0));
  const turn=new DialLeadCurve(p.sourceJacket,p.sourceJacket.clone().add(new Vector3(0,4,0)),a.clone().add(new Vector3(0,-4,0)),a);turn.arcLengthDivisions=400;prefix=turn.getLength();path.add(turn);
 }else{a.add(new Vector3(0,15,0));const escape=new LineCurve3(p.sourceJacket,a);prefix=escape.getLength();path.add(escape);}
 const make=(h:number)=>{const c=new DialLeadCurve(a,a.clone().add(new Vector3(0,key==='high'?h:h*p.wire.rise,0)),p.dialJacket.clone().add(new Vector3(0,0,key==='high'?-20:-h)),p.dialJacket);c.side=p.wire.side;c.arcLengthDivisions=400;return c;},wanted=p.wire.length-prefix;
 if(a.distanceTo(p.dialJacket)>wanted)throw new RangeError('Prepared dial lead cannot reach');
 let low=0,high=400;for(let i=0;i<28;i++){const mid=(low+high)/2;if(make(mid).getLength()<wanted)low=mid;else high=mid;}
 path.add(make((low+high)/2));return path;
}
export function roomDialWireHook(key:RoomDialWireKey){const p=roomDialWirePorts(key,{source:0}),path=new CurvePath<Vector3>(),front=p.eyelet.clone().add(new Vector3(0,0,1.2)),end=p.eyelet.clone().add(new Vector3(0,1.1,.45));path.add(new LineCurve3(p.dialJacket,front));path.add(new CubicBezierCurve3(front,front.clone().add(new Vector3(0,.8,.8)),end.clone().add(new Vector3(0,0,.7)),end));return path;}
export const roomDialWireParts=roomDialWireSpecs.flatMap(w=>[
 {id:'room-dial-wire-'+w.key,label:w.label+' · '+w.length+' mm jacket',description:'This '+w.length+' mm insulated pigtail is factory attached to the '+(w.key==='wiper'?'centre wiper':'outer '+(w.key==='high'?'high':'low'))+' terminal. Its free male plug goes to '+(w.kind==='uno'?'Uno A0':w.key==='high'?'column 1 E on the USB-fed 5 V clip':'column 17 J on the logic ground clip')+'. The supplied prewired module needs no student soldering.'},
 {id:'room-dial-wire-'+w.key+'-source-contact',label:w.label+' · male pin and crimp',description:'The square male contact plugs into '+(w.kind==='uno'?'Uno A0':w.key==='high'?'the 5 V distribution clip, row E':'the logic ground clip, row J')+'. The two actual receiving spring leaves engage its shaft. Keep USB and fan power disconnected while fitting.'},
 {id:'room-dial-wire-'+w.key+'-source-grip',label:w.label+' · insulated plug grip',description:'Hold this hollow grip, not the wire, to insert or remove the prepared male contact. The factory crimp stays inside the housing; the coloured boot supports the jacket.'},
 {id:'room-dial-wire-'+w.key+'-joint',label:w.label+' · factory terminal joint',description:'The bare copper passes through the actual eyelet, hooks around the lug and is joined by the visible solder fillet. This joint arrives already completed on the supplied module. Do not pull on it or connect the casing as ground. '+(w.key==='wiper'?'The centre terminal samples the divider fraction for Uno A0.':'This outer terminal defines the '+(w.key==='high'?'5 V':'ground')+' end of the divider.')},
]);
export const roomDialWireSteps=roomDialWireSpecs.map(w=>({wire:w.key,part:'room-dial-wire-'+w.key+'-source-contact',label:'Connect '+w.label+' to '+(w.kind==='uno'?'Uno A0':w.key==='high'?'column 1 E':'column 17 J'),how:'Use the supplied prewired potentiometer. Keep both USB plugs and the independent fan barrel disconnected. Follow this lead from its labelled rear terminal, hold its insulated grip and align the male pin above '+(w.kind==='uno'?'Uno A0.':'the fifth socket of the designated '+(w.key==='high'?'5 V':'GND')+' clip. The existing feed and sensor leads occupy different sockets on that same clip.')+(w.key==='high'?' Approach from the left while the pin is above the board, align above row E, then lower vertically into the contact. The service bend stays clear of the existing sensor lead.':' Keep the pin vertical during entry.'),check:w.key==='high'?'The high outer terminal uses USB-fed logic 5 V, never the fan-positive supply.':w.key==='low'?'The low outer terminal shares the Uno and SHT31 logic reference. The metal can is not the return terminal.':'The centre wiper goes to A0. Turning the knob changes the divider fraction; the reference sketch maps the 10-bit sample to an 18–32 °C target.'}));
export function roomDialWireInitial():RoomDialWireState{return {current:0,completed:0,progress:0,playing:false};}
export function roomDialWirePlay(s:RoomDialWireState):RoomDialWireState{return s.completed>s.current?s:{...s,playing:true};}
export function roomDialWireTick(s:RoomDialWireState,dt:number):RoomDialWireState{if(!Number.isFinite(dt)||dt<0)throw new RangeError('Invalid dial fitting time');if(!s.playing)return s;const progress=Math.min(1,s.progress+Math.min(dt,100)/1800);return {...s,progress,playing:progress<1,completed:progress===1?s.current+1:s.completed};}
export function roomDialWireNext(s:RoomDialWireState):RoomDialWireState{return s.playing||s.completed!==s.current+1||s.current===2?s:{current:s.current+1,completed:s.completed,progress:0,playing:false};}
export function roomDialWireMotions(s:RoomDialWireState,preview:number|null=null){const p=preview??s.progress;if(!Number.isFinite(p)||p<0||p>1)throw new RangeError('Invalid dial insertion preview');const eased=p*p*(3-2*p),motions:Record<RoomDialWireKey,RoomDialWireMotion>={high:{source:12},low:{source:12},wiper:{source:12}};roomDialWireSteps.forEach((step,i)=>{motions[step.wire].source=i<s.completed?0:i===s.current?12*(1-eased):12;});return motions;}
