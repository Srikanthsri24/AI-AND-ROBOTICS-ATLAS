import {selfParking} from './self-parking';
export const parkingGuideKit=[
 {slug:'uno',label:'Uno R3 and its insulating mounts',note:'Populated Uno, real socket layout and four mounting stacks.',exact:[],prefix:['parking-unit-uno','parking-uno-','parking-mount-spacer-uno-','parking-mount-bolt-uno-','parking-mount-nut-uno-']},
 {slug:'sonars',label:'Three raised HC-SR04 assemblies',note:'Right, front and rear modules with their own fixtures and through-fixings.',exact:[],prefix:['parking-side-','parking-front-','parking-rear-']},
 {slug:'driver',label:'TB6612 driver and its two mounts',note:'The actual VCC, VM, control and motor-output contacts from this build.',exact:[],prefix:['parking-unit-driver','parking-driver-','parking-mount-spacer-driver-','parking-mount-bolt-driver-','parking-mount-nut-driver-']},
 {slug:'motors',label:'Matched motors, treaded wheels and cradles',note:'Both drive units shown in their installed relative positions; chassis hidden.',exact:[],prefix:['left-motor','right-motor','left-wheel','right-wheel','motor-cradle-','motor-nut-']},
 {slug:'chassis',label:'Prepared acrylic chassis, caster and anchors',note:'The same drilled plate, three counterbores, captive screws and swivel caster.',exact:['chassis','caster'],prefix:['caster-screw-','caster-nut-','motor-anchor-']},
 {slug:'aa-holder',label:'Switched AA motor supply and retaining strap',note:'Holder, cutoff switch, strap and prepared positive-to-switch pigtail.',exact:['aa-holder','aa-switch','aa-strap'],prefix:['parking-wire-aa-switch']},
 {slug:'start-carrier',label:'Prepared Start carrier and through-mounts',note:'Switch, carrier, spacers and fixings before the separate harness is fitted.',exact:[],prefix:['parking-start-']},
 {slug:'distribution',label:'Logic distribution and its two feed leads',note:'The real mini board with 5 V and GND feeds in their routing positions. The full 32-lead installation is in the workshop.',exact:['ground-strip'],prefix:['parking-wire-5v-feed','parking-wire-ground-feed']},
 {slug:'usb-bank',label:'USB bank, strap and the same data cable',note:'Both actual USB plug types, moulded boots and the retained-length cable.',exact:['usb-bank','usb-strap','parking-usb'],prefix:[]},
 {slug:'course',label:'Measured parking course and calibration setup',note:'130 cm bay and tall targets, plus a separate view of the workshop’s 20/40 cm calibration marks.',exact:[],prefix:[]},
] as const;
export function parkingGuideMeshVisible(index:number,ancestors:readonly string[],calibration=false,harness=false){
 if(index===10)return true;
 if(index===7&&harness)return ancestors.some(id=>id==='ground-strip'||id.startsWith('parking-wire-'));
 if(index===9)return calibration&&ancestors.some(id=>id.startsWith('parking-side-'));
 const entry=parkingGuideKit[index];if(!entry)throw new RangeError('Unknown parking component');
 return ancestors.some(id=>(entry.exact as readonly string[]).includes(id)||entry.prefix.some(prefix=>id.startsWith(prefix)));
}
export function parkingGuideKitPhotos(name:string){const index=selfParking.parts.findIndex(p=>p[0]===name),entry=parkingGuideKit[index];if(!entry)return[];
 const base={reference:true as const};return[{...base,path:'./images/parking-kit/'+entry.slug+'.png',label:entry.label+' · rendered from this workshop kit'},...(index===7?[{...base,path:'./images/parking-kit/harness.png',label:'All 32 prepared leads in final routing positions · unrelated components hidden'}]:[]),...(index===9?[{...base,path:'./images/parking-kit/calibration.png',label:'40 cm calibration station · same sonar, target and measurement line as the workshop'}]:[])];
}
export const parkingCourseParts=[
 {id:'parking-course-road',label:'Marked bench lane',why:'The lane holds the start position beside the first curb. Broad targets must reach the 84 mm acoustic height; the dashed line is a visual guide, not a steering sensor.'},
 {id:'parking-course-first-curb',label:'First curb block',why:'The right sonar must first see this broad face within 18 cm. Only after finding that curb does the sketch look for an opening.'},
 {id:'parking-course-second-curb',label:'Second curb block',why:'Seeing the curb return ends the timed opening. The controller compares that duration with MIN_GAP_MS, not with a directly measured bay length.'},
 {id:'parking-course-outer-bay-wall',label:'Outer bay target wall',why:'This broad physical face returns echoes as the car turns. It is rendered at the same location used by the world’s acoustic ray test.'},
 {id:'parking-course-front-target',label:'Front clearance target',why:'The forward sonar reads this face while scanning. A reading below 16 cm or a missing front echo stops forward travel in the supplied source.'},
 {id:'parking-course-rear-target',label:'Rear clearance target',why:'The rear sonar checks the broad face behind the start. During reverse travel, a reading below 16 cm or a missing echo stops that direction.'},
 {id:'parking-course-bay',label:'130 cm parking opening',why:'The full car must finish between these two blocks and inside this painted area. A Parked message alone does not establish a successful physical fit.'},
 {id:'parking-course-calibration-target',label:'Movable calibration target',why:'Place this broad face at the chosen 20 cm or 40 cm mark from the actual acoustic faces. Check one sensor at a time with motor power off.'},
] as const;
