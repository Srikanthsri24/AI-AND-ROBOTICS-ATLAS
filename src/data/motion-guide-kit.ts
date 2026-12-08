import {motionPick} from './motion-pick';
import {motionChassisParts,motionElectronicsParts} from './motion-pick-rover-layout';
import {motionMechanismParts} from './motion-pick-mechanism';
import {motionPadParts} from './motion-pick-pad';
import {motionSonarParts} from './motion-pick-sonar';
import {motionSourceParts} from './motion-pick-sources';
import {motionWheelFeedParts} from './motion-pick-wheel-feed';
import {motionRetentionParts} from './motion-tether-retention';
const ids=(parts:readonly{id:string}[],test:(id:string)=>boolean)=>parts.filter(p=>test(p.id)).map(p=>p.id);
const chassis=ids(motionChassisParts,id=>id==='motion-rover-deck'||id.startsWith('motion-caster-'));
export const motionGuideKit=[
 {key:'uno',owners:ids(motionElectronicsParts,id=>id.startsWith('motion-uno-')),label:'Uno R3 with its actual sockets, mounting hardware and USB port'},
 {key:'imu',owners:ids(motionPadParts,id=>id.startsWith('motion-pad-imu-')),label:'Actual MPU-6050 board used on the handheld pad'},
 {key:'buttons',owners:ids(motionPadParts,id=>/^motion-pad-(enable|grip)(-|$)/.test(id)),label:'The two actual momentary switches, insulating tabs and prepared legs'},
 {key:'sonar',owners:motionSonarParts.map(p=>p.id),label:'HC-SR04 on its raised, retained mast'},
 {key:'driver',owners:ids(motionElectronicsParts,id=>id.startsWith('motion-driver-')),label:'TB6612 breakout with separate VM, VCC, command and motor-output contacts'},
 {key:'drive',owners:ids(motionChassisParts,id=>!chassis.includes(id)&&!id.startsWith('motion-lift-deck-')),label:'Paired wheel motors, supports, retained hubs and tyres'},
 {key:'chassis',owners:chassis,label:'Drilled deck and complete retained caster'},
 {key:'servos',owners:ids(motionMechanismParts,id=>id.includes('-servo-')),label:'The two positional micro servos used for lift and jaw motion'},
 {key:'lift-jaws',owners:ids(motionMechanismParts,id=>!id.includes('-servo-')&&!id.includes('tendon')&&!id.includes('return')),label:'Layered-card lift links, carrier, jaw pivots and soft contact pads'},
 {key:'servo-source',owners:ids(motionSourceParts,id=>id.startsWith('motion-servo-supply-')&&!id.includes('-mount-')),label:'Separate regulated 5 V servo enclosure, switch and output sockets'},
 {key:'aa-source',owners:ids(motionSourceParts,id=>id.startsWith('motion-wheel-')&&!id.includes('-mount-')),label:'Four alternating AA cells and the actual switched holder'},
 {key:'breadboard',owners:['motion-breadboard','motion-breadboard-mount'],label:'Actual 170-point low-current distribution board'},
 {key:'usb-source',owners:ids(motionSourceParts,id=>id.startsWith('motion-usb-')&&!id.includes('-mount-')),label:'USB logic bank and A-to-B cable with both connectors withdrawn'},
 {key:'power-leads',owners:motionWheelFeedParts.map(p=>p.id),label:'Actual fixed-length wheel leads, stored in separate coils with free plugs'},
 {key:'pad-card',owners:ids(motionPadParts,id=>!id.startsWith('motion-pad-imu-')&&!/^motion-pad-(enable|grip)(-|$)/.test(id)),label:'Drilled handheld card, four spacers and matched sensor fixings'},
 {key:'cord-routes',owners:ids(motionMechanismParts,id=>id.startsWith('motion-grip-')),label:'Two closing tendons, independent guide/reel grooves and elastic returns on the jaw frame'},
 {key:'targets',owners:['motion-guide-foam','motion-guide-target'],label:'Foam grasping payload and broad sonar target, arranged for inspection'},
 {key:'retainers',owners:motionRetentionParts.map(p=>p.id),label:'Three actual split tether supports, arranged for inspection'},
 {key:'mounting-strips',owners:ids(motionSourceParts,id=>id.includes('-mount-')),label:'Six insulating source mounting strips in their matched positions'},
] as const;
export const motionGuidePhotoFile=(key:string)=>`motion-${key}-reference${key==='retainers'?'-v2':''}.png`;
export function motionGuidePhotos(name:string):{path:string;label:string;reference:boolean;source?:string;product?:number}[]{const i=motionPick.parts.findIndex(p=>p[0]===name),kit=motionGuideKit[i];return kit?[{path:`./images/project-parts/${motionGuidePhotoFile(kit.key)}`,label:'Matched workshop render · '+kit.label,reference:true}]:[];}
