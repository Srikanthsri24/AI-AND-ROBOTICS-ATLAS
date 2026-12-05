import {Vector3} from 'three';
export type LockerPoint=readonly[number,number,number];
/** Authored classroom cabinet in mm. Scanner envelope follows the pictured
 * older optical module; cabinet and latch dimensions are teaching fixtures. */
export const lockerRig={width:220,height:180,depth:180,card:3,hinge:[-95.5,0,92.5] as LockerPoint,servo:[98,90,76.5] as LockerPoint,reader:[170,15,160] as LockerPoint,contact:[99,150,82] as LockerPoint,magnetLocal:[178,150,-6.5] as LockerPoint,contactRange:18.1};
export function lockerDoorPoint(p:LockerPoint,degrees:number):LockerPoint{const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a),h=lockerRig.hinge;return[h[0]+p[0]*c-p[2]*s,p[1],h[2]+p[0]*s+p[2]*c];}
export function lockerContactGap(degrees:number){const a=lockerDoorPoint(lockerRig.magnetLocal,degrees),b=lockerRig.contact;return Math.hypot(...a.map((v,i)=>v-b[i]));}
export const lockerContactClosed=(angle:number)=>lockerContactGap(angle)<=lockerRig.contactRange;
export type LockerObb={centre:LockerPoint;half:LockerPoint;axes:readonly LockerPoint[]};
export const lockerKeeper=[{name:'rear bridge',centre:[79.25,90,82] as LockerPoint,half:[10.75,8.5,1] as LockerPoint},{name:'upper spacer',centre:[83,97,87] as LockerPoint,half:[7,1.5,4] as LockerPoint},{name:'lower spacer',centre:[70,83,87] as LockerPoint,half:[1.5,1.5,4] as LockerPoint}];
export function lockerTabBox(angle:number):LockerObb{const a=(angle-20)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return{centre:[98-14*c,90-14*s,85],half:[11,2.5,.75],axes:[[c,s,0],[-s,c,0],[0,0,1]]};}
export function lockerKeeperBoxes(door:number):LockerObb[]{const a=door*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return lockerKeeper.map(k=>({centre:lockerDoorPoint([k.centre[0]-lockerRig.hinge[0],k.centre[1],k.centre[2]-lockerRig.hinge[2]],door),half:k.half,axes:[[c,0,s],[0,1,0],[-s,0,c]]}));}
/** Separating-axis test on actual rectangular tab/keeper teaching geometry. */
export function lockerBoxesIntersect(a:LockerObb,b:LockerObb,allowance=0){const aa=a.axes.map(v=>new Vector3(...v)),bb=b.axes.map(v=>new Vector3(...v)),delta=new Vector3(...b.centre).sub(new Vector3(...a.centre)),axes=[...aa,...bb,...aa.flatMap(u=>bb.map(v=>u.clone().cross(v)))];for(const axis of axes){if(axis.lengthSq()<1e-12)continue;axis.normalize();const ra=aa.reduce((r,u,i)=>r+(a.half[i]+allowance)*Math.abs(u.dot(axis)),0),rb=bb.reduce((r,u,i)=>r+(b.half[i]+allowance)*Math.abs(u.dot(axis)),0);if(Math.abs(delta.dot(axis))>ra+rb)return false;}return true;}
/** The keeper can meet the tab only near the closed door. Sample its initial
 * five-degree sweep at 0.05° with a conservative 0.2 mm expansion per box. */
export function lockerLatchClear(angle:number){if(!Number.isFinite(angle)||angle<20||angle>85)throw new RangeError('Servo range is 20–85 degrees');const tab=lockerTabBox(angle);for(let n=0;n<=100;n++)if(lockerKeeperBoxes(n*.05).some(k=>lockerBoxesIntersect(tab,k,.2)))return false;return true;}
export const lockerSeamParts=[
 ...(['left','right'] as const).flatMap(side=>[
  {id:'locker-seam-'+side+'-base',label:side+' base retaining fold',does:'Retains the side wall against the base with two adhesive faces.',connects:'One patch bonds to the base top and one to the inside wall. Support the wall while pressing both faces.'},
  ...(['rear','front'] as const).map(edge=>({id:'locker-seam-'+side+'-'+edge,label:side+' '+edge+' corner retaining fold',does:'Keeps the adjacent upright panels aligned at this corner.',connects:'The two prepared tape faces meet the side wall and the '+edge+' panel. Keep the door opening and cable bores clear.'}))
 ]),
 ...(['rear','front'] as const).map(edge=>({id:'locker-seam-'+edge+'-base',label:edge+' base retaining fold',does:'Retains the upright '+edge+' panel against the base.',connects:'Press the two prepared adhesive faces onto the base and the inside panel, without covering the door opening.'}))
];
export const lockerMechanicalParts=[
 ...lockerSeamParts,
 {id:'locker-floor',label:'Corrugated cabinet base',does:'Supports the cabinet walls and small display object.',connects:'The 3 mm panel rests on the bench. Prepared tape seams retain the walls.'},
 {id:'locker-top',label:'Cabinet top',does:'Closes the top of the vertical-door locker.',connects:'Meets the side and rear panels without moving with the door.'},
 ...(['left','right','rear'] as const).map(side=>({id:'locker-'+side+'-wall',label:side[0].toUpperCase()+side.slice(1)+' cabinet wall',does:'Forms the stationary corrugated enclosure.',connects:'Retained at the base, top and neighbouring wall by prepared folded tape.'})),
 {id:'locker-cabinet-seams',label:'Folded cabinet seam strips',does:'Retains the four base joints and vertical cabinet/frame corners.',connects:'Each folded paper strip has one adhesive face on each adjoining panel. The actual floor and wall patches are shown; they carry no electrical signal.'},
 {id:'locker-frame',label:'Front door frame',does:'Provides a fixed stop and the contact/latch mounting edge.',connects:'The overlay door closes in front of the frame. The servo stays on the stationary side.'},
 {id:'locker-door',label:'Moving overlay door',does:'Opens outward about the left vertical hinge.',connects:'Carries the magnet, keeper and handle. It can open only after the actual tab clears the keeper.'},
 {id:'locker-hinge-upper',label:'Upper tape hinge',does:'Retains the upper part of the door while its paper span flexes.',connects:'One patch sticks to the fixed frame and one to the moving door.'},
 {id:'locker-hinge-lower',label:'Lower tape hinge',does:'Shares the door load and keeps the vertical axis aligned.',connects:'Works with the upper hinge; both follow the same physical door rotation.'},
 {id:'locker-handle',label:'Door pull',does:'Provides a grip on the free edge of the door.',connects:'Its two posts attach to the moving panel. It does not bypass the latch.'},
 {id:'locker-keeper',label:'Open keeper and retaining bridge',does:'Holds the locked tab behind a bridge while leaving its downward rotational path open.',connects:'An upper pad and offset lower-left pad bond the bridge to the door. The tab clears both supports while retracting; its locked position blocks door opening.'},
 {id:'locker-magnet',label:'Door magnet and pad',does:'Moves the magnetic field with the actual door.',connects:'Approaches the fixed contact only near the seated door. The range is an authored illustration.'},
 {id:'locker-contact',label:'Fixed magnetic door contact',does:'Reports the closed door to the eventual D4 pull-up circuit.',connects:'It stays on the frame while the magnet moves. Its two terminals will connect D4 and ground.'},
 {id:'locker-platform',label:'Dry interior shelf',does:'Supports the blue demonstration object.',connects:'Rests on two prepared card ledges and stays clear of the latch sweep.'},
 {id:'locker-object',label:'Display object',does:'Makes the locker interior easy to follow during the demonstration.',connects:'Rests on the shelf; it has no electrical role.'},
 {id:'locker-reader-stand',label:'Scanner ledge and supports',does:'Supports the optical reader to the right, outside the door sweep.',connects:'Its four feet rest on the bench; the reader base rests on its upper face.'},
 {id:'locker-servo-case',label:'Micro servo housing',does:'Holds the motor and gear train behind the fixed frame.',connects:'A separate regulated 5 V source will power the servo. USB does not replace its motor supply.'},
 {id:'locker-servo-ears',label:'Servo mounting ears and bracket',does:'Retains the servo without clamping the rotating output.',connects:'The bored ears align with the prepared stationary bracket and retainers.'},
 {id:'locker-servo-shaft',label:'Splined output shaft',does:'Transfers the reduced motor rotation to the horn.',connects:'The horn collar surrounds this shaft. The central screw retains the fitted horn.'},
 {id:'locker-servo-horn',label:'Servo horn and retaining screw',does:'Carries the short tab attachment and turns with the output shaft.',connects:'The teaching fixture indexes 20° to the locked tab direction and 85° to the clear direction.'},
 {id:'locker-latch-tab',label:'Cardboard latch tab',does:'Rotates into or clear of the keeper channel.',connects:'A prepared glued tab/horn subassembly keeps the tab aligned. Door opening is checked against the actual tab and keeper geometry.'},
 {id:'locker-servo-motor',label:'Illustrated servo motor',does:'Represents the small DC motor inside the micro servo.',connects:'The illustrated gear train transfers motor rotation to the output. Internal dimensions are teaching geometry.'},
 {id:'locker-servo-gears',label:'Illustrated reduction gears',does:'Shows why a small motor can turn a slower positional output.',connects:'The final shaft carries the horn. This cutaway is explanatory, not a manufacturer gear drawing.'},
 {id:'locker-reader-case',label:'Optical reader housing',does:'Holds the optical path in the pictured older 56 × 20 × 21.5 mm module envelope.',connects:'The base rests on the external ledge. The sloped face presents the scan window to the learner.'},
 {id:'locker-reader-bezel',label:'Sloped window bezel',does:'Surrounds a real 14 × 18 mm opening instead of covering it with a flat marker.',connects:'The optical window sits behind the opening; the surrounding plastic holds its edge.'},
 {id:'locker-reader-window',label:'Optical scan window',does:'Represents the glass/prism surface against which a finger is presented.',connects:'Illustrated optics inside the housing transfer the image to the reader electronics; no real print is captured here.'},
 {id:'locker-reader-optics',label:'Illustrated optical path',does:'Shows the lens and illumination beneath the window.',connects:'This is an explanatory cutaway. Only the module envelope/window proportions are source-based.'},
 {id:'locker-reader-board',label:'Illustrated reader processor board',does:'Explains that matching occurs on the reader module.',connects:'The eventual UART reports a stored ID to the Uno. The rendered internal PCB is not a vendor layout.'},
 {id:'locker-reader-adapter',label:'Prepared four-signal adapter',does:'Identifies power, ground and the two UART signals used by this guide.',connects:'Use the actual module cable pinout. Wire colours and connector variants are not interchangeable; wiring is introduced later.'},
] as const;
