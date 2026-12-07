import{gpsGsm}from'./gps-gsm';
/** BOM order is also the Assembly selected-component index. References use the
 * exact detailed geometry from the workshop, with supplies disconnected. */
export const locatorGuideReferences=[
 {id:'mega',part:'locator-mega-pcb',label:'Mega2560 Rev3 with its source-layout ATmega2560, USB interface, sockets and drilled board'},
 {id:'gps',part:'gps-antenna',label:'Ultimate GPS serial carrier with upward ceramic patch, receiver and nine labelled contacts'},
 {id:'modem',part:'gsm-fona-U1',label:'FONA800, fitted test SIM and the matching patch antenna with its actual coaxial connection'},
 {id:'battery',part:'locator-battery',label:'Protected3.7V modem pack, supplied keyed extension and matching two-pole plug'},
 {id:'switch',part:'locator-button-cap',label:'The four-leg Send switch with separate cap, pierced cover and contact banks'},
 {id:'breadboard',part:'locator-bread',label:'The same170-contact breadboard and representative prepared logic jumpers'},
 {id:'usb',part:'locator-usb-b-grip',label:'The matching500mm USB-A/B data lead, its separate grips, shields and contacts'},
 {id:'bank',part:'locator-bank',label:'Optional disconnected USB bank, used only after the computer bench checks'},
]as const;
export type LocatorGuideMode=typeof locatorGuideReferences[number]['id']|'cover';
export function locatorGuidePhotos(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]{const index=gpsGsm.parts.findIndex(p=>p[0]===name),ref=locatorGuideReferences[index];return ref?[{path:`./images/locator-guide-kit/${ref.id}.png`,label:'Authored3D reference · '+ref.label,reference:true}]:[];}
export function locatorGuideKeep(mode:LocatorGuideMode,id:string){switch(mode){
 case'mega':return id.startsWith('locator-mega-');
 case'gps':return id.startsWith('gps-');
 case'modem':return id.startsWith('gsm-fona-')||['locator-sim','locator-antenna','locator-antenna-coax','locator-antenna-plug'].includes(id);
 case'battery':return ['locator-battery','locator-battery-leads','locator-battery-plug'].includes(id);
 case'switch':return id.startsWith('locator-button-');
 case'breadboard':return id==='locator-bread'||['logic-feed','logic-ground'].some(w=>id==='locator-wire-'+w||id.startsWith('locator-wire-'+w+'-'));
 case'usb':return id==='locator-usb-cable'||/^locator-usb-[ab]-(shield|grip|contacts)$/.test(id);
 case'bank':return id==='locator-bank';
 default:return true;
}}
