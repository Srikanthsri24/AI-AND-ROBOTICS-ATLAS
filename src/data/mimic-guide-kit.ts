import {mimicHand} from './mimic-hand';
const digits=(kinds:string[])=>Array.from({length:5},(_,i)=>kinds.map(k=>'mimic-'+k+'-'+i)).flat();
export const mimicGuideKit=[
 {slug:'uno',title:'Arduino Uno R3',ids:['mimic-controller'],note:'The same CAD-based Uno used in the workbench, shown without power.'},
 {slug:'flex-resistors',title:'Five flex sensors and five 10 kΩ resistors',ids:digits(['glove','resistor']),note:'Loose sensor and resistor models use the same geometry as their fitted counterparts. The flex bend curve is illustrative, not measured.'},
 {slug:'servos',title:'Five positional micro servos',ids:digits(['servo','servo-mount','horn']),note:'Shown with the teaching brackets and centered horns used in this build.'},
 {slug:'servo-supply',title:'Independent regulated servo supply',ids:['mimic-supply','mimic-positive-bus','mimic-ground-bus','mimic-wire-supply-five','mimic-wire-supply-ground'],note:'Separate positive and return distribution. Choose electrical ratings for the actual servos.'},
 {slug:'card-hand',title:'Layered card hand and stand',ids:['mimic-palm','mimic-palm-clamps','mimic-stand',...digits(['proximal','distal','hinge-base','hinge-tip','return'])],note:'The same five two-link digits, dorsal tape hinges, guides, returns and crossbar fasteners.'},
 {slug:'calibration-button',title:'Momentary calibration switch',ids:['mimic-calibration-button'],note:'The switch is shown on its teaching carrier. D2 uses the internal pull-up.'},
 {slug:'input-assembly',title:'Glove, signal board and sensor tether',ids:['mimic-glove-support','mimic-breadboard',...digits(['resistor']),...Array.from({length:5},(_,i)=>['mimic-wire-flex-'+i,'mimic-wire-flex-ground-'+i]).flat()],note:'An assembled view of the glove, signal breadboard, divider resistors and ten sensor leads. The support is a viewing aid.'},
 {slug:'usb-cable',title:'USB-A to USB-B data cable',ids:['mimic-usb-cable'],note:'The same plugs and prepared cable shape shown connected in the workshop.'},
 {slug:'complete-hand',title:'Complete five-channel teaching rig',ids:['*'],note:'All five channels, the separate motor supply and USB logic connection.'},
] as const;
export function mimicKitVisible(index:number,ancestors:string[]){const entry=mimicGuideKit[index];if(!entry)throw new RangeError('Unknown hand component view');return entry.ids.some(id=>id==='*'||ancestors.includes(id));}
export function mimicGuideKitPhotos(name:string){const index=mimicHand.parts.findIndex(p=>p[0]===name),entry=mimicGuideKit[index];return entry?[{reference:true as const,path:'./images/mimic-hand-kit/'+entry.slug+'.png',label:entry.title+' · rendered from the matching workshop model'}]:[];}
