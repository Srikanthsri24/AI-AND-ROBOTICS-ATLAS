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


// Authored mating pads matched to the four existing rendered Uno socket springs.
// These corner names identify geometry, not USB electrical pin numbering.
export const classroomUsbPads=([-1,1]as const).flatMap(side=>([-1,1]as const).map(row=>({
 id:(row<0?'lower':'upper')+'-'+(side<0?'left':'right'),
 centre:[3.5,row<0?-2.85:1.85,side*2]as const,
 size:[5,.2,.9]as const,
 backing:[3.5,row<0?-3.1:2.1,side*2]as const,
})));
export const classroomUsbContactParts=(['switch','range']as const).flatMap(station=>classroomUsbPads.map(p=>({
 id:'class-'+station+'-usb-contact-'+p.id,
 label:(station==='switch'?'Switch':'Range')+' USB plug · '+p.id.replace('-',' ')+' contact',
 description:'A gold-coloured mating pad on an insulating support inside the prepared USB-B plug. Use the housing cutaway before insertion to inspect it.',
 connection:'This pad meets one existing Uno socket spring when the plug is fully seated. The corner name is a geometric label, not an electrical pin number. USB carries power and sketch-upload data; this browser reference does not access real USB hardware.',
})));
