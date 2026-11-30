import {CubicBezierCurve3,Vector3} from 'three';
import uno from './uno-r3-board-layout.json';
import {refillUno} from './tank-refill-electronics';
import {refillDistributionPoint} from './tank-refill-distribution';
/** Millimetres; straight male contacts insert 3 mm below each actual socket top. */
export const refillSensorFeeds=(['5v','gnd'] as const).map(domain=>{
 const h=uno.headers.find(h=>h.name===(domain==='5v'?'5V':'GND-P1'))!;
 const from:[number,number,number]=[refillUno[0]+h.x-34.29,refillUno[1]+9.3,refillUno[2]+26.67-h.y],to=refillDistributionPoint(domain,0);
 const start=new Vector3(from[0],from[1]+7,from[2]),end=new Vector3(to[0],to[1]+7,to[2]);
 const curve=new CubicBezierCurve3(start,start.clone().add(new Vector3(0,30,0)),end.clone().add(new Vector3(0,30,0)),end);
 return{id:'refill-feed-'+domain,domain,color:domain==='5v'?'#d45b6a':'#344350',from,to,curve};
});
export const refillFeedParts=refillSensorFeeds.map(f=>({id:f.id,label:f.domain==='5v'?'Uno 5 V → sensor distribution':'Uno GND → sensor distribution',description:'A separate male-to-male jumper has exposed metal contacts inserted into the actual board sockets and insulated connector boots above them.',connection:f.domain==='5v'?'Uno 5 V socket → upper-bank column 1, row 1. The other four holes on this strip share the same internal clip.':'Uno GND-P1 socket → lower-bank column 17, row 1. This establishes the sensor reference once USB logic power is connected. Motor return wiring is separate.'}));
