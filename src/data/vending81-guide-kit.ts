import{vendingMachine}from'./four-slot-vending';import{vending81Parts}from'./vending81-layout';import{vending81UsbParts}from'./vending81-usb';import'./vending81-harness';
export const vending81GuideParts=vending81Parts;for(const[id,p]of vending81UsbParts)vending81GuideParts.set(id,p);
export const vending81GuideReferences=[
{id:'uno',part:'v81-uno-pcb',label:'Source-layout Uno R3, bored supports and actual socket contacts'},
{id:'optics',part:'v81-token-receiver',label:'Two prepared infrared break-beam pairs with separate pigtails and headers'},
{id:'servos',part:'v81-servo-0-servo-case',label:'Four positional micro servos with reduction gears and separately wired headers'},
{id:'buttons',part:'v81-button-0-cap',label:'Four tactile switches with actual moving bridges and separate fixed contacts'},
{id:'washer',part:'v81-token-washer',label:'Uniform bored classroom washer and its actual optical guide'},
{id:'cabinet',part:'v81-lane-0-link',label:'Slotted cabinet, four ramps, two-stop rockers and eight dummy cans'},
{id:'supply',part:'v81-source-case',label:'Separate ideal regulated5V source and two6-pin motor distribution adapters'},
{id:'wiring',part:'v81-bb-shell',label:'170-contact mini breadboard and37 individually routed removable leads'},
{id:'usb',part:'v81-usb-b-grip',label:'500mm USB-A/B power/data cable and programming computer'},
]as const;
export type V81GuideMode=typeof vending81GuideReferences[number]['id']|'cover';
export function vending81GuideKeep(mode:V81GuideMode,id:string){switch(mode){case'cover':return!!id;case'uno':return id.startsWith('v81-uno-')||/^v81-controller-(pad|post|screw)-/.test(id);case'optics':return/^v81-(token|chute)-(emitter|receiver)/.test(id);case'servos':return /^v81-servo-/.test(id);case'buttons':return /^v81-button-/.test(id);case'washer':return/^v81-token-(washer|guide|floor)$/.test(id);case'cabinet':return/^v81-(base|side-|back$|top$|front-frame$|divider-|lane-|can-|pickup-|window$)/.test(id)&&!id.endsWith('-jam');case'supply':return/^v81-(source-|distribution-)/.test(id);case'wiring':return/^v81-(bb-|wire-|end-|mini-pad$)/.test(id);case'usb':return id.startsWith('v81-usb-');}}
export function vending81GuidePhotos(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]{const index=vendingMachine.parts.findIndex(p=>p[0]===name),r=vending81GuideReferences[index];return r?[{path:'./images/vending81-guide-kit/'+r.id+'.png',label:'Matched workshop render · '+r.label,reference:true}]:[];}
