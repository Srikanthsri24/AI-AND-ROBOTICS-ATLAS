import{roomController}from'./room-controller';
export const roomGuideReferences=[
 {id:'uno',part:'room-uno-pcb',label:'Source-layout Uno R3, drilled PCB, actual sockets and USB interface'},
 {id:'sensor',part:'tracker-sht-filter',label:'The actual SHT31-D breakout and its seven separate header pins'},
 {id:'dial',part:'room-dial-knob',label:'Target dial, bracket, keyed knob and three intact prepared pigtails'},
 {id:'driver',part:'room-driver-mosfet',label:'The actual MOSFET breakout with the prepared single GND reference header'},
 {id:'fan',part:'room-fan-case',label:'The 40 mm fan body, rotor and two intact 200 mm factory leads'},
 {id:'power',part:'room-supply-case',label:'Enclosed 5 V source, fixed-length cord and separate barrel-to-terminal adapter'},
 {id:'shell',part:'room-rear-wall',label:'Prepared cutaway room and guarded exhaust shown in their mounting positions'},
 {id:'breadboard',part:'room-distribution-housing',label:'The same five-socket clips and insulating distribution housing'},
 {id:'usb',part:'room-usb-b-grip',label:'The actual 500 mm USB-A/B cord, hollow shields and separate contacts'},
 {id:'fixings',part:'room-fan-screw-0',label:'All 42 supplied mounting pieces, separated for identification'},
 {id:'harness',part:'room-harness-plug',label:'The three-channel keyed input harness and its intact 200 mm leads'},
 {id:'wires',part:'room-feed-5v-uno-grip',label:'Seven complete prepared logic/reference leads, arranged separately'},
]as const;
export type RoomGuideMode=typeof roomGuideReferences[number]['id']|'cover';
export function roomGuidePhotos(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]{const i=roomController.parts.findIndex(p=>p[0]===name),primary=roomGuideReferences[i];return primary?[primary,...(i===3?[roomGuideReferences[10]]:i===7?[roomGuideReferences[11]]:[])].map(p=>({path:'./images/room-guide-kit/'+p.id+'.png',label:'Matched workshop render · '+p.label,reference:true})):[];}
export const roomGuideFixing=(id:string)=>/^room-(fan|sensor)-(spacer|screw|washer|nut)-\d+$/.test(id)||/^room-(uno|driver)-(pad|post|screw)-\d+$/.test(id);
export function roomGuideKeep(mode:RoomGuideMode,id:string){switch(mode){
 case'uno':return id.startsWith('room-uno-')&&!roomGuideFixing(id);
 case'sensor':return id.startsWith('tracker-sht-');
 case'dial':return id.startsWith('room-dial-');
 case'driver':return id.startsWith('room-driver-')&&!roomGuideFixing(id)||id.startsWith('room-reference-header');
 case'fan':return /^room-fan-(case|motor|rotor)$/.test(id)||id.startsWith('room-fan-output-');
 case'power':return id.startsWith('room-supply-');
 case'shell':return['room-floor','room-rear-wall','room-inlet-wall','room-side-wall'].includes(id)||id.startsWith('room-fan-')&&!id.startsWith('room-fan-output-');
 case'breadboard':return id.startsWith('room-distribution-');
 case'usb':return id==='room-usb-cord'||/^room-usb-[ab]-/.test(id);
 case'fixings':return roomGuideFixing(id);
 case'harness':return id.startsWith('room-harness-');
 case'wires':return id.startsWith('room-feed-')||id.startsWith('room-sensor-wire-')||id.startsWith('room-reference-')&&!id.startsWith('room-reference-header');
 default:return!!id;
}}
