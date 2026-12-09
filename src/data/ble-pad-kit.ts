/** Exact component families used by the prepared tabletop workshop. Each image
 * is rendered from the same source geometry as its interactive component view. */
export const blePadKitItems=[
 {key:'board',name:'ESP32-DevKitC V4 (ESP32-WROOM-32E)',quantity:'1'},
 {key:'switches',name:'Prepared 6 mm four-leg tactile switches',quantity:'6'},
 {key:'minis',name:'170-contact mini breadboards',quantity:'6'},
 {key:'harness',name:'Prepared twelve-lead gamepad harness',quantity:'1 set'},
 {key:'base',name:'Prepared insulating tabletop base',quantity:'1'},
 {key:'carriers',name:'Insulating PCB-edge carriers',quantity:'2'},
 {key:'extensions',name:'Labelled button extensions',quantity:'6'},
 {key:'cover',name:'Prepared labelled gamepad faceplate',quantity:'1'},
 {key:'supports',name:'Faceplate supports and retainers',quantity:'4 pairs'},
 {key:'cable',name:'USB-A to Micro-B data cable',quantity:'1'},
 {key:'computer',name:'Programming computer',quantity:'1'},
]as const;
export const blePadKitImage=(index:number)=>'./images/ble-pad-kit/'+blePadKitItems[index].key+'.webp';
