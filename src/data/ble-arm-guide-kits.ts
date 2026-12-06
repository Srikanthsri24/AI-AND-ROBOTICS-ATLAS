import {bleArm} from './ble-arm';
export const bleArmGuideReferences=[
 {id:'uno',part:'ble-arm-uno-pcb',label:'Authored 3D reference · this workshop Uno R3, with separate USB, sockets and controller components'},
 {id:'radio',part:'ble-arm-radio-pcb',label:'Authored 3D reference · Bluefruit UART breakout and its actual eight labelled contacts'},
 {id:'arm-kit',part:'ra-arm-baseplate',label:'Authored 3D reference · the same six-servo mechanism, horns, links, racks and factory leads used in the workshop'},
 {id:'pca',part:'ra-pca-board',label:'Authored 3D reference · this workshop PCA9685 board with separate logic and signal headers'},
 {id:'supply',part:'ra-supply-case',label:'Authored 3D reference · the matched virtual actuator source, set to 6.00 V with output off'},
 {id:'logic',part:'ble-arm-logic-tie',label:'Authored 3D reference · the 170-point logic board and two representative feed leads; prepare all ten named jumpers'},
 {id:'usb',part:'ra-arm-usb-a-grip',label:'Authored 3D reference · the actual Type-A/Type-B data cable and its two separate contact housings'},
 {id:'distribution',part:'ble-arm-splice-0-case',label:'Authored 3D reference · four distribution blocks, prepared feeder/bridge/reference leads and one coupling detail; use six servo extensions'},
 {id:'fixture',part:'ble-arm-benchplate',label:'Authored 3D reference · the drilled plate, base anchors and ten insulating controller-mount stacks'},
 {id:'targets',part:'ble-arm-transfer-foam',label:'Authored 3D reference · this foam block and the cyan/purple forked transfer fixtures'},
 {id:'computer',part:'ra-arm-computer-input',label:'Authored 3D reference · the workshop computer, USB host contact and keyboard'},
] as const;
export type BleArmGuideMode=typeof bleArmGuideReferences[number]['id']|'cover';
export const bleArmGuideKitPhotos=(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]=>{const index=bleArm.parts.findIndex(p=>p[0]===name),reference=bleArmGuideReferences[index];return reference?[{path:`./images/ble-arm-kit/${reference.id}.png`,label:reference.label,reference:true}]:[];};
