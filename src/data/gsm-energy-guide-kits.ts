import{gsmEnergy}from'./gsm-energy';
export const gsmGuideReferences=[
 {id:'uno',part:'gsm-uno-pcb',label:'Workshop Uno R3 with separate controller, sockets and USB-B interface'},
 {id:'ina',part:'solar-ina-pcb',label:'The same source-layout INA219 board, shunt and measured-current clamps'},
 {id:'fona',part:'gsm-fona-pcb',label:'FONA800 with its actual source-layout UART contacts, SIM holder and u.FL antenna'},
 {id:'battery',part:'gsm-battery',label:'Matched protected3.7V modem pack and its separate keyed lead'},
 {id:'supply',part:'gsm-supply',label:'The separate regulated5V bench source used for the measured loop'},
 {id:'resistors',part:'gsm-r1',label:'Two220Ω resistors with red-red-brown-gold bands and bent leads'},
 {id:'breadboard',part:'gsm-breadboard',label:'The170-point board and representative prepared jumper leads'},
 {id:'usb',part:'gsm-usb-b',label:'The same four-contact USB-A/USB-B cable used for the Uno host link'},
]as const;
export type GsmGuideMode=typeof gsmGuideReferences[number]['id']|'cover';
export const gsmGuidePhotos=(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]=>{const i=gsmEnergy.parts.findIndex(p=>p[0]===name),r=gsmGuideReferences[i];return r?[{path:`./images/gsm-energy-kit/${r.id}.png`,label:'Authored 3D reference · '+r.label,reference:true}]:[];};
