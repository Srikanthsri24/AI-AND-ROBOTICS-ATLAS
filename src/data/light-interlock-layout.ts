import{interlockWallTapeParts}from'./light-interlock-wall-tape';
export type InterlockPoint=[number,number,number];
/** Millimetres. Authored classroom fixture, not vendor mechanical CAD. */
export const interlockBox={width:200,depth:150,height:80,card:3,hinge:[0,81.5,-75] as InterlockPoint,magnet:[0,-5,139] as InterlockPoint,contact:[0,68,65] as InterlockPoint,contactRange:13.5};
export function interlockLidPoint(local:InterlockPoint,degrees:number):InterlockPoint{const a=-degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a),h=interlockBox.hinge;return[h[0]+local[0],h[1]+local[1]*c-local[2]*s,h[2]+local[1]*s+local[2]*c];}
export function interlockMagnetGap(degrees:number){const p=interlockLidPoint(interlockBox.magnet,degrees),q=interlockBox.contact;return Math.hypot(...p.map((v,i)=>v-q[i]));}
export function interlockContactClosed(degrees:number,connected=true){return connected&&interlockMagnetGap(degrees)<=interlockBox.contactRange;}
export const interlockEnclosureParts=[
 ...interlockWallTapeParts,
 {id:'interlock-floor',label:'Corrugated base · 200 × 150 mm',does:'Supports the removable platform and four walls.',connects:'Three-millimetre card meets the taped wall bottoms. Keep the electronics on the outside bench.'},
 {id:'interlock-left-wall',label:'Left wall · 150 × 77 mm',does:'Forms one side of the dry cardboard enclosure.',connects:'Meets the base, rear and front walls. The LED feed-through will use this side.'},
 {id:'interlock-right-wall',label:'Right wall · 150 × 77 mm',does:'Keeps the enclosure square and supports the lid edge.',connects:'Its top meets the underside of the closed lid; it does not move with the hinge.'},
 {id:'interlock-rear-wall',label:'Rear wall · fixed hinge support',does:'Supports the two paper-tape hinges.',connects:'Hinge tape sticks to its outside face and the top of the moving lid.'},
 {id:'interlock-front-wall',label:'Front wall · contact mounting face',does:'Carries the fixed magnetic contact inside the rim.',connects:'Its upper edge meets the lid, bringing the magnet close to the contact.'},
 {id:'interlock-lid',label:'Moving cardboard lid',does:'Opens the enclosure and carries the permanent magnet.',connects:'Rotates about the rear tape-hinge edge. The magnet moves with this actual panel.'},
 {id:'interlock-hinge-left',label:'Left paper-tape hinge',does:'Flexes as the lid rotates without a loose metal hinge.',connects:'One patch adheres to the rear wall and one to the lid; the middle span bends between them.'},
 {id:'interlock-hinge-right',label:'Right paper-tape hinge',does:'Shares the lid load and keeps its rear edge aligned.',connects:'Works with the left tape hinge around the same rear edge.'},
 {id:'interlock-platform',label:'Removable dry platform',does:'Keeps the demonstration object above the base.',connects:'Rests on four card pads. It stays clear of the contact and future LED wiring.'},
 {id:'interlock-object',label:'Dry demonstration block',does:'Provides an object to illuminate during the timed classroom cycle.',connects:'Rests on the platform. Visible illumination does not demonstrate disinfection.'},
 {id:'interlock-contact',label:'Fixed contact housing',does:'Holds the normally-open magnetic reed contact.',connects:'Fixed to the front wall with a paper-tape pad. Future leads connect D2 and GND; INPUT_PULLUP reads HIGH when open.'},
 {id:'interlock-reed',label:'Reed capsule · internal cutaway',does:'Two flexible metal reeds meet when the magnet is close enough.',connects:'The eventual signal path is D2 → closed reed → GND. Opening the contact breaks that path immediately.'},
 {id:'interlock-magnet',label:'Lid magnet and housing',does:'Closes the fixed reed contact only near the seated lid.',connects:'Moves rigidly with the lid. Centre-distance threshold is an illustrated teaching model, not a certified sensor range.'},
] as const;
