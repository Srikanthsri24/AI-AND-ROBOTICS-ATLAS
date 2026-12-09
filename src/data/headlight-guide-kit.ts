import{smartHeadlights}from'./smart-headlights';
import{headlightParts}from'./headlight-layout';
import{headlightHarnessParts}from'./headlight-harness';
import{headlightUsbParts}from'./headlight-usb';
export const headlightGuideParts=new Map([...headlightParts,...headlightHarnessParts,...headlightUsbParts]);
export const headlightGuideReferences=[
 {id:'uno',part:'hl-uno-pcb',label:'Source-layout Uno R3 and its actual header sockets'},
 {id:'sensors',part:'hl-ldr-roof',label:'Roof and hood-mounted CdS sensors'},
 {id:'dividers',part:'hl-resistor-roof',label:'Two separately formed 10 kΩ divider resistors'},
 {id:'lamps',part:'hl-led-0',label:'Four individual white LEDs and four 220 Ω series resistors'},
 {id:'switch',part:'hl-start-cap',label:'Held low-beam override switch'},
 {id:'car',part:'hl-deck',label:'Prepared stationary chassis, body, four tyres and mounting hardware'},
 {id:'breadboard',part:'hl-bb-shell',label:'170-contact mini breadboard and connected project harness'},
 {id:'usb',part:'hl-usb-b-grip',label:'500 mm USB-A/B data cable and host'},
]as const;
export type HeadlightGuideMode=typeof headlightGuideReferences[number]['id']|'cover';
export function headlightGuideKeep(mode:HeadlightGuideMode,id:string){switch(mode){
 case'cover':return !!id;
 case'uno':return id.startsWith('hl-uno-');
 case'sensors':return /^hl-(ldr|hood)/.test(id);
 case'dividers':return /^hl-resistor-(roof|front)/.test(id);
 case'lamps':return /^hl-led-|^hl-resistor-(low|high)/.test(id);
 case'switch':return id.startsWith('hl-start-');
 case'car':return /^hl-(deck|body|roof|hood|axle|bearing|hub|tyre|board-post|board-screw)/.test(id);
 case'breadboard':return /^hl-bb-|^hl-wire-|^hl-end-/.test(id);
 case'usb':return id.startsWith('hl-usb-');
 }}
export function headlightGuidePhotos(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]{const i=smartHeadlights.parts.findIndex(p=>p[0]===name),r=headlightGuideReferences[i];return r?[{path:'./images/headlight-guide-kit/'+r.id+'.png',label:'Matched workshop render · '+r.label,reference:true}]:[];}
