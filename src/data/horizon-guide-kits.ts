import {horizonTracker} from './horizon-tracker';
export const horizonGuideReferences=[
 {id:'uno',part:'horizon-uno-pcb',label:'The workshop Uno R3, including its actual sockets, processor and USB-B interface'},
 {id:'sensor',part:'horizon-ldr',label:'The prepared photoresistor and its separate trimmed leads'},
 {id:'resistor',part:'horizon-divider',label:'The same 10kΩ divider resistor with formed breadboard leads'},
 {id:'servo',part:'horizon-servo-case',label:'The positional micro servo with its intact three-conductor factory lead'},
 {id:'panel',part:'horizon-panel',label:'The authored P123-sized panel and individually insulated unused rear pads'},
 {id:'structure',part:'horizon-carrier',label:'The fixed base, indexed horn, carrier, supports and open directional hood'},
 {id:'supply',part:'horizon-source-cover',label:'The independent regulated 5V source and its D9/reference adapter'},
 {id:'button',part:'horizon-scan-cap',label:'The actual four-leg momentary Scan switch'},
 {id:'wiring',part:'horizon-mini-board',label:'The 170-contact board, seven jumpers and two prepared moving sensor extensions'},
 {id:'usb',part:'horizon-usb-b-grip',label:'The same 350mm USB-A/B cable with actual separate plug contacts'},
] as const;
export type HorizonGuideMode=typeof horizonGuideReferences[number]['id']|'cover';
export const horizonGuidePhotos=(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]=>{const i=horizonTracker.parts.findIndex(p=>p[0]===name),r=horizonGuideReferences[i];return r?[{path:`./images/horizon-tracker-kit/${r.id}.png`,label:'Authored 3D reference · '+r.label,reference:true}]:[];};
