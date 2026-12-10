import{gestureLamp}from'./gesture-lamp';import{gestureLampParts}from'./gesture-lamp-layout';import{gestureLampHarnessParts}from'./gesture-lamp-harness';import{gestureLampUsbParts}from'./gesture-lamp-usb';
export const gestureLampGuideParts=new Map([...gestureLampParts,...gestureLampHarnessParts,...gestureLampUsbParts]);
export const gestureLampGuideReferences=[
 {id:'uno',part:'gl80-uno-pcb',label:'Source-layout Arduino Uno R3 and actual sockets'},
 {id:'sensors',part:'gl80-left-receiver-lens',label:'Two molded 3 mm optical pairs with prepared pigtail adapters'},
 {id:'lamps',part:'gl80-led-0',label:'Three individual white LEDs and three separately formed 220 Ω resistors'},
 {id:'structure',part:'gl80-stand-foot',label:'Prepared slotted base, card lamp structure, mounting rails and fixings'},
 {id:'breadboard',part:'gl80-bb-shell',label:'170-contact mini breadboard with 34 separate five-hole ties'},
 {id:'usb',part:'gl80-usb-b-grip',label:'500 mm USB-A/B power/data cable and programming host'},
]as const;
export type GestureLampGuideMode=typeof gestureLampGuideReferences[number]['id']|'wiring'|'cover';
export function gestureLampGuideKeep(mode:GestureLampGuideMode,id:string){switch(mode){case'cover':return!!id;case'uno':return id.startsWith('gl80-uno-');case'sensors':return/^gl80-(left|right)-/.test(id);case'lamps':return/^gl80-led-|^gl80-resistor-/.test(id);case'structure':return/^gl80-(base|post-|screw-|stand-|shade|diffuser|rail-|cable-guide-)/.test(id);case'breadboard':return id.startsWith('gl80-bb-');case'wiring':return/^gl80-(bb-|wire-|end-)/.test(id);case'usb':return id.startsWith('gl80-usb-');}}
export function gestureLampGuidePhotos(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]{const index=gestureLamp.parts.findIndex(p=>p[0]===name),r=gestureLampGuideReferences[index];return r?[{path:'./images/gesture-lamp-guide-kit/'+r.id+'.png',label:'Matched workshop render · '+r.label,reference:true},...(index===4?[{path:'./images/gesture-lamp-guide-kit/wiring.png',label:'Matched workshop render · the 23 separate routed conductors and their actual matching ends',reference:true}]:[])]:[];}
