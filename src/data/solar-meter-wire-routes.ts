import{CurvePath,LineCurve3,QuadraticBezierCurve3,Vector3}from'three';
import{solarMeterWires,solarLoadReturnPort,type SolarWireId,type SolarWirePort}from'./solar-meter-wiring';
import type{SolarLoad}from'./solar-meter';
import{solarBench,type SolarPoint as P}from'./solar-meter-workbench';
export type SolarWireMotion={from:number;to:number};
export type SolarWireMotions=Partial<Record<SolarWireId,SolarWireMotion>>;
export const solarWireFitted:SolarWireMotion={from:0,to:0};
export function solarWirePortAt(port:SolarWirePort,withdrawal=0){if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12||port.kind==='fixed'&&withdrawal!==0)throw new RangeError('Use 0–12 mm withdrawal; moulded ends remain fixed');return new Vector3(...port.at).addScaledVector(new Vector3(...port.axis),withdrawal);}
function escape(port:SolarWirePort,p:Vector3){return p.clone().add(new Vector3(...(port.kind==='fixed'?[8,0,0] as P:port.axis.map(n=>n*8) as unknown as P)));}
function rounded(points:Vector3[]){const curve=new CurvePath<Vector3>();let cursor=points[0];for(let i=1;i<points.length-1;i++){const p=points[i],before=points[i-1],after=points[i+1],trim=Math.min(6,p.distanceTo(before)*.35,p.distanceTo(after)*.35),entry=p.clone().addScaledVector(before.clone().sub(p).normalize(),trim),exit=p.clone().addScaledVector(after.clone().sub(p).normalize(),trim);if(cursor.distanceTo(entry)>1e-7)curve.add(new LineCurve3(cursor,entry));curve.add(new QuadraticBezierCurve3(entry,p,exit));cursor=exit;}curve.add(new LineCurve3(cursor,points.at(-1)!));return curve;}
function route(id:SolarWireId,load:SolarLoad,m:SolarWireMotion,slack:number,returnContact?:number){let wire=solarMeterWires(load).find(w=>w.id===id);if(!wire)throw new RangeError('Unknown solar wire '+id);if(id==='load-return'&&returnContact!==undefined)wire={...wire,from:solarLoadReturnPort(returnContact)};const a=solarWirePortAt(wire.from,m.from),b=solarWirePortAt(wire.to,m.to),f=escape(wire.from,a),t=escape(wire.to,b);let middle:P[];
 switch(id){
 case'panel-positive':middle=[[42+slack,14,solarBench.adapter[2]],[46+slack,18,solarBench.adapter[2]-12],[34+slack,18,solarBench.adapter[2]-22],[22,18,-84]];break;
 case'panel-return':middle=[[44,18,-82],[50+slack,20,-82],[50+slack,48,-18],[12,48,20],[b.x+8,48,b.z],[b.x,48,b.z]];break;
 case'load-feed':middle=[[12,23,-66],[10,28,-18],[10,28,28],[10,28,80+slack],[b.x,28,80+slack],[b.x,b.y+16,b.z]];break;
 case'load-return':middle=[[a.x-4,Math.max(26,a.y+16),34],[-48,26,34],[-48,50,88+slack],[-8,50,88+slack],[-8,50,b.z],[b.x,50,b.z]];break;
 case'logic-vcc':middle=[[a.x,52,58],[16,52,58],[8+slack,52,26],[8+slack,52,-18],[b.x,52,-18],[b.x,52,b.z]];break;
 case'logic-reference':middle=[[a.x,36,66],[20,36,66],[18,34,80+slack],[6,34,90+slack],[-18,34,80+slack],[-18,b.y+24,b.z],[b.x,b.y+24,b.z]];break;
 case'sensor-reference':middle=[[a.x,76,-20],[4,34,0],[4+slack,34,24],[12,34,72],[b.x,34,72],[b.x,b.y+24,b.z]];break;
 case'sda':middle=[[a.x,a.y+16,a.z],[a.x,68,66],[108+slack,68,66],[108+slack,68,-8],[b.x,68,-8],[b.x,68,b.z]];break;
 case'scl':middle=[[a.x,a.y+16,a.z],[a.x,60,74],[116+slack,60,74],[116+slack,60,-16],[b.x,60,-16],[b.x,60,b.z]];break;
 }
 const points=[a,f,...middle.map(p=>new Vector3(...p)),t,b].filter((p,i,v)=>i===0||p.distanceTo(v[i-1])>1e-7);return rounded(points);}
/** Each service length is authored for this bench, not a cable vendor rating.
 * It reserves length for independent connector travel and both supported loads. */
export const solarWireLengths=Object.fromEntries(solarMeterWires().map(w=>{let max=0;for(const load of[440,660] as const)for(const from of(w.from.kind==='fixed'?[0]:[0,12]))for(const to of[0,12])max=Math.max(max,route(w.id,load,{from,to},0).getLength());return[w.id,Math.ceil((max+20)/5)*5];})) as Record<SolarWireId,number>;
export function solarWireCurve(id:SolarWireId,load:SolarLoad=440,m:SolarWireMotion=solarWireFitted,returnContact?:number){let low=0,high=300;const length=solarWireLengths[id];if(!length||route(id,load,m,low,returnContact).getLength()>length||route(id,load,m,high,returnContact).getLength()<length)throw new RangeError('Solar wire service loop cannot reach');for(let i=0;i<28;i++){const slack=(low+high)/2;if(route(id,load,m,slack,returnContact).getLength()<length)low=slack;else high=slack;}return route(id,load,m,(low+high)/2,returnContact);}
