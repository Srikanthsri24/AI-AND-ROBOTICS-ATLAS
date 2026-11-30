import{CatmullRomCurve3,Vector3}from'three';
import{classroomUsbPort,classroomUsbPose,type ClassroomElectronicStation}from'./classroom-workshop-usb';
import type{ClassroomWorkshop}from'./classroom-workshop-runtime';
type P=readonly[number,number,number];
function route(station:ClassroomElectronicStation,plug:P,height:number){
 const pc=station==='switch'?[70,-125]:[100,-260],end=[plug[0]-16,plug[1],plug[2]];
 const curve=new CatmullRomCurve3([new Vector3(pc[0]-66,3.4,pc[1]),new Vector3(-142,height,pc[1]-45),new Vector3(end[0]-14,height-2,end[2]-22),new Vector3(...end)]);
 curve.arcLengthDivisions=400;return curve;
}
const lengths=new Map<ClassroomElectronicStation,number>();
/** Fixed authored lead length from the complete allowed staged/lifted/seated envelope. */
export function classroomUsbCableLength(station:ClassroomElectronicStation){
 const cached=lengths.get(station);if(cached!==undefined)return cached;
 const port=classroomUsbPort(station);let longest=0;
 for(let i=0;i<=80;i++){
  const p=i/80,offset=p<.45?[-10,5+(port[1]-5)*p/.45-port[1],0]:[-10+10*(p-.45)/.55,0,0];
  const plug=port.map((v,j)=>v+offset[j])as[number,number,number];
  longest=Math.max(longest,route(station,plug,Math.max(32,plug[1]+6)).getLength());
 }
 const length=Math.ceil(longest/10)*10+10;lengths.set(station,length);return length;
}
/** Slack changes shape without changing this prepared cable's centreline length.
 * Geometric teaching path, not gravity, wire elasticity or a certified USB cable model. */
export function classroomUsbCable(s:ClassroomWorkshop,station:ClassroomElectronicStation){
 const port=classroomUsbPort(station),offset=classroomUsbPose(s,station),plug=port.map((v,i)=>v+offset[i])as[number,number,number],length=classroomUsbCableLength(station);
 let low=Math.max(plug[1],3.4)+6,high=length;
 if(route(station,plug,low).getLength()>length)throw new RangeError('USB cable cannot span its prepared route');
 for(let i=0;i<26;i++){const mid=(low+high)/2;if(route(station,plug,mid).getLength()<length)low=mid;else high=mid;}
 return route(station,plug,(low+high)/2);
}
