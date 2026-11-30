import layout from'./uno-r3-board-layout.json';
import{classroomProgress,type ClassroomWorkshop}from'./classroom-workshop-runtime';
export type ClassroomElectronicStation='switch'|'range';
/** Native mm from the existing Uno mesh's USB shell, not an arbitrary board edge. */
export function classroomUsbPort(station:ClassroomElectronicStation):[number,number,number]{
 const usb=layout.elements.find(p=>p.name==='X2')!;
 const at=station==='switch'?[-70,10,-70]:[-110,10,-250];
 return[at[0]+Number(usb.x)-34.29-8,at[1]+.8+5.5,at[2]+26.67-Number(usb.y)];
}
export function classroomUsbPose(s:ClassroomWorkshop,station:ClassroomElectronicStation):[number,number,number]{
 const port=classroomUsbPort(station),op=s.motion;
 const p=s.powered.includes(station)?1:op?.kind==='usb'&&op.station===station?classroomProgress(s):0;
 if(p<.45)return[-10,5+(port[1]-5)*p/.45-port[1],0];
 return[-10+10*(p-.45)/.55,0,0];
}
