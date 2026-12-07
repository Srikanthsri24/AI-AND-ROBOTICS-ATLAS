import type{HorizonPoint}from'./horizon-optics';
/** Authored SG90-size and cardboard teaching hardware; panel envelope matches
 * the P123 dimensions retained in solar-tracker-mechanics.ts. No torque claim. */
export const horizonMechanics={shaft:[0,35,0]as HorizonPoint,servoBody:[23,21.8,12]as HorizonPoint,servoBodyCentre:[5.5,21.4,0]as HorizonPoint,mounts:[[-8.15,28,0],[19.15,28,0]]as HorizonPoint[],plateTop:44.2,panelCentre:[0,75,-4]as HorizonPoint,panelSize:[65.5,3.1,65.5]as HorizonPoint,panelTilt:36,carrier:[70,2,60]as HorizonPoint};
export const horizonMechanicalFits=[
 {id:'horizon-base',title:'Place the fixed base',why:'A flat base retains the servo and stays still when the carrier turns.'},
 {id:'horizon-servo-posts',title:'Fit the two insulating supports',why:'Their open bores align with the two micro-servo mounting ears.'},
 {id:'horizon-servo-case',title:'Place the tested servo',why:'Keep the shaft on the marked centre and the cable exit clear of the supports.'},
 {id:'horizon-servo-mount-screws',title:'Retain the servo case',why:'These screws hold the stationary ears, not the rotating output.'},
 {id:'horizon-horn',title:'Fit the horn at checked neutral',why:'The unloaded neutral check establishes the zero reference before the carrier is attached.'},
 {id:'horizon-horn-screw',title:'Retain the horn on its spline',why:'The short centre screw prevents the horn lifting off. It rotates with the shaft.'},
 {id:'horizon-carrier-posts',title:'Fit four carrier spacers',why:'The spacers keep the carrier clear of the central horn screw.'},
 {id:'horizon-carrier',title:'Seat the carrier plate',why:'The plate supports the tilted panel while rotating only in yaw.'},
 {id:'horizon-carrier-screws',title:'Retain the rotating carrier',why:'Four separate fasteners enter the corresponding horn-arm holes.'},
 {id:'horizon-strut-left',title:'Place the left angled support',why:'The fixed slope holds panel tilt; the servo changes only horizontal heading.'},
 {id:'horizon-strut-right',title:'Place the matching right support',why:'Two supports keep the lightweight panel balanced around the shaft.'},
 {id:'horizon-strut-tabs',title:'Secure the support feet',why:'Separate tape tabs retain the card supports on the carrier.'},
 {id:'horizon-panel-tape',title:'Place the panel mounting pads',why:'Four small pads attach the panel without covering its active cells.'},
 {id:'horizon-panel',title:'Mount the lightweight P123 panel',why:'Its centre stays close to the rotation axis. Its output does not power the Uno or servo.'},
 {id:'horizon-panel-pad-insulation',title:'Insulate the two unused rear pads',why:'The P123 has two solder pads, not a factory output connector. Insulate each separately.'},
 {id:'horizon-hood-pedestal',title:'Place the sensor pedestal',why:'It holds the light hood above the front panel edge with a clear forward view.'},
 {id:'horizon-hood',title:'Seat the opaque direction hood',why:'Off-axis light is shaded by its actual aperture, making heading differences visible.'},
 {id:'horizon-ldr',title:'Fit the single photoresistor',why:'The sensing face sits17mm behind the front aperture. Keep its two leads separate.'},
 {id:'horizon-hood-back',title:'Retain the sensor at the rear',why:'A separate cap supports the sensor and has two lead openings.'},
 {id:'horizon-hood-bands',title:'Secure the hood to its support',why:'The hood must turn with the panel and point along the same horizontal heading.'},
]as const;
export type HorizonMechanicalId=typeof horizonMechanicalFits[number]['id'];
export type HorizonAssembly={checked:boolean;done:number;active:boolean;progress:number};
export const horizonAssemblyInitial=():HorizonAssembly=>({checked:false,done:0,active:false,progress:0});
export const horizonAssemblyStart=(s:HorizonAssembly,powered=false,pose=0):HorizonAssembly=>s.checked&&!powered&&!s.active&&s.done<horizonMechanicalFits.length&&(horizonMechanicalFits[s.done].id!=='horizon-horn'||Math.abs(pose)<.001)?{...s,active:true,progress:0}:s;
export function horizonAssemblyAdvance(s:HorizonAssembly,ms:number,paused=false):HorizonAssembly{if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound assembly frames');if(!s.active||paused)return s;const progress=Math.min(1,s.progress+ms/1600);return progress===1?{...s,done:s.done+1,active:false,progress:0}:{...s,progress};}
export const horizonAssemblyUndo=(s:HorizonAssembly,powered=false):HorizonAssembly=>powered||s.active||!s.done?s:{...s,done:s.done-1,progress:0};
export function horizonFit(s:HorizonAssembly,id:HorizonMechanicalId){const i=horizonMechanicalFits.findIndex(f=>f.id===id);return i<s.done?1:i===s.done&&s.active?s.progress:0;}
export function horizonPreparedMechanics(){let s={...horizonAssemblyInitial(),checked:true};for(const fit of horizonMechanicalFits){s=horizonAssemblyStart(s);while(s.active)s=horizonAssemblyAdvance(s,100);}return s;}
export type HorizonNeutral={observed:boolean;heldMs:number};
export const horizonNeutralInitial=():HorizonNeutral=>({observed:false,heldMs:0});
export function horizonNeutralAdvance(s:HorizonNeutral,ms:number,valid:boolean){if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Bound neutral-check frames');return valid?{...s,heldMs:s.heldMs+ms}:{observed:s.observed,heldMs:0};}
export const horizonNeutralObserve=(s:HorizonNeutral,valid:boolean):HorizonNeutral=>valid&&s.heldMs>=500?{...s,observed:true}:s;
export const horizonNeutralRecord=(a:HorizonAssembly,n:HorizonNeutral,powered:boolean):HorizonAssembly=>!powered&&n.observed?{...a,checked:true}:a;
