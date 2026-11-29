import {CubicBezierCurve3,CurvePath,LineCurve3,Vector3} from 'three';
import {greenhouseBench as b} from './greenhouse-bench-layout';
import type {GreenhousePoint as P} from './greenhouse-plumbing';
import type {GreenhousePart} from './greenhouse-ethernet';
import type {GreenhouseNetworkFitting} from './greenhouse-network';
export type GreenhouseNetworkEnd='shield'|'host';
/** Socket-local +X points into each receptacle, +Y is up. */
export const greenhouseNetworkPorts={shield:{at:[b.shield[0]-34.29-4.318,b.shield[1]+1.6,b.shield[2]+26.67-38.354] as P,rotation:0},host:{at:[-400,16.5,-87.5] as P,rotation:Math.PI/2}};
export const greenhouseNetworkCableLength=300;
export function greenhouseNetworkWithdrawal(phase:number){if(!Number.isFinite(phase)||phase<0||phase>1)throw new RangeError('Invalid Ethernet fitting phase');return 16*(1-phase*phase*(3-2*phase));}
export function greenhouseNetworkPose(cursor:number):GreenhouseNetworkFitting{if(!Number.isFinite(cursor)||cursor<0||cursor>2)throw new RangeError('Invalid network fitting progress');const p=(n:number)=>Math.max(0,Math.min(1,cursor-n));return{host:p(0),shield:p(1)};}
export function greenhouseNetworkWorld(end:GreenhouseNetworkEnd,p:P):P{const d=greenhouseNetworkPorts[end],c=Math.cos(d.rotation),s=Math.sin(d.rotation);return[d.at[0]+p[0]*c+p[2]*s,d.at[1]+p[1],d.at[2]-p[0]*s+p[2]*c];}
export function greenhouseNetworkPlug(end:GreenhouseNetworkEnd,state:GreenhouseNetworkFitting):P{return greenhouseNetworkWorld(end,[-greenhouseNetworkWithdrawal(state[end]),0,0]);}
export function greenhouseNetworkExit(end:GreenhouseNetworkEnd,state:GreenhouseNetworkFitting):P{return greenhouseNetworkWorld(end,[-28-greenhouseNetworkWithdrawal(state[end]),6.4,0]);}
export function greenhouseNetworkCable(state:GreenhouseNetworkFitting){
 const a=new Vector3(...greenhouseNetworkExit('shield',state)),b=new Vector3(...greenhouseNetworkExit('host',state)),start=a.clone().add(new Vector3(-6,0,0)),finish=b.clone().add(new Vector3(0,0,8)),route=(bow:number)=>{const c=new CurvePath<Vector3>();c.arcLengthDivisions=2400;const v=(x:number,y:number,z:number)=>new Vector3(x,y,z),p=v(-330,22,-50),q=v(-bow,18,-70),r=v(-bow-20,18,-50),t=v(-bow,18,-30);c.add(new LineCurve3(a,start));const bends=[new CubicBezierCurve3(start,start.clone().add(v(-12,0,0)),p.clone().add(v(15,0,5)),p),new CubicBezierCurve3(p,p.clone().add(v(-15,0,-5)),q.clone().add(v(15,0,0)),q),new CubicBezierCurve3(q,q.clone().add(v(-11.0457,0,0)),r.clone().add(v(0,0,-11.0457)),r),new CubicBezierCurve3(r,r.clone().add(v(0,0,11.0457)),t.clone().add(v(-11.0457,0,0)),t),new CubicBezierCurve3(t,t.clone().add(v(12,0,0)),finish.clone().add(v(0,0,12)),finish)];for(const bend of bends){bend.arcLengthDivisions=1600;c.add(bend);}c.add(new LineCurve3(finish,b));return c;};
 let lo=400,hi=445;if(route(lo).getLength()>greenhouseNetworkCableLength||route(hi).getLength()<greenhouseNetworkCableLength)throw new RangeError('Ethernet service loop cannot retain its cut length');for(let i=0;i<35;i++){const mid=(lo+hi)/2;if(route(mid).getLength()<greenhouseNetworkCableLength)lo=mid;else hi=mid;}return route((lo+hi)/2);
}
export const greenhouseNetworkParts:readonly GreenhousePart[]=[
 {id:'greenhouse-network-host-shell',label:'Computer Ethernet socket shell',description:'The hollow metal receptacle is mounted in the computer front panel. The network cable carries data; USB remains the separate Uno logic supply.'},
 {id:'greenhouse-network-host-insert',label:'Computer Ethernet insulating insert',description:'The moulded carrier keeps the eight spring contacts apart from one another and from the metal housing.'},
 {id:'greenhouse-network-host-springs',label:'Eight computer network contacts',description:'Each spring mates with one gold contact in the retained Ethernet plug. Both complete plugs, correct IPv4 setup and a loaded Uno page are required for current dashboard readings.'},
 ...(['host','shield'] as const).flatMap(end=>[
  {id:`greenhouse-network-${end}-plug`,label:`${end==='host'?'Computer':'Shield'} RJ45 plug body`,description:'Align the clear keyed body with the socket and push along its axis. Eight separate grooves keep the spring contacts apart. Hold the housing rather than pulling the cable.'},
  {id:`greenhouse-network-${end}-contacts`,label:`${end==='host'?'Computer':'Shield'} plug · eight gold contacts`,description:'The eight independent pads meet the socket springs. A partly inserted cable does not count as a retained network connection in this lesson.'},
  {id:`greenhouse-network-${end}-clip`,label:`${end==='host'?'Computer':'Shield'} plug release clip`,description:'Press the clip before withdrawing the plug. Its movement is an authored teaching animation, not a connector retention-force simulation.'},
  {id:`greenhouse-network-${end}-boot`,label:`${end==='host'?'Computer':'Shield'} strain relief`,description:'The flexible boot supports the cable where it leaves the plug. The continuous jacket remains attached as either connector is fitted.'},
 ]),
 {id:'greenhouse-network-cable',label:'Private Ethernet data cable',description:'A separate 300 mm jacket joins the shield and computer network sockets. Unplugging it makes the remote reading stale; the Uno continues its local pump and fan control.'},
];
