import {CatmullRomCurve3,Vector3} from 'three';
import layout from './uno-r3-board-layout.json';
import {gestureRig,type GP} from './gesture-rover-rig-geometry';
/** Authored teaching cable in millimetres, with independent axial insertion ends. */
export const gestureUsbLength=500;
export function gestureUsbPose(aProgress=1,bProgress=1){
 const ease=(p:number)=>{const t=Math.max(0,Math.min(1,p));return t*t*(3-2*t);};
 const aOut=20*(1-ease(aProgress)),bOut=24*(1-ease(bProgress));
 const e=layout.elements.find(e=>e.name==='X2')!,x=gestureRig.uno[0]+(+e.x-34.29),y=gestureRig.uno[1]+6.3,z=gestureRig.uno[2]+26.67-(+e.y),bx=gestureRig.bank[0],by=gestureRig.bank[1]+6.5,bz=gestureRig.bank[2]+24;
 const aGrip:GP=[bx,by,bz+10+aOut],aPlug:GP=[bx,by,bz+aOut],grip:GP=[x-23-bOut,y,z],plug:GP=[x-10-bOut,y,z];
 const make=(slack:number)=>new CatmullRomCurve3([new Vector3(bx,by,bz+19+aOut),new Vector3(bx,by,bz+30+aOut),new Vector3(-125,76+slack,bz+40),new Vector3(-140,76+slack,-30),new Vector3(x-42-bOut,y,z),new Vector3(x-29-bOut,y,z)]);
 let lo=0,hi=400;if(make(lo).getLength()>gestureUsbLength)throw new Error('USB cable cannot reach without stretching');
 for(let i=0;i<28;i++){const m=(lo+hi)/2;if(make(m).getLength()<gestureUsbLength)lo=m;else hi=m;}
 return{aGrip,aPlug,grip,plug,curve:make((lo+hi)/2)};
}
