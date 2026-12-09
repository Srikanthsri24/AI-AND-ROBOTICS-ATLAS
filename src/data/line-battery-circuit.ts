import {CatmullRomCurve3,Vector3} from 'three';
/** Specific prepared holder pigtails, not shared project wiring. The rear wall
 * and switch are 1 mm farther back to leave a genuine insulated wire channel.
 * Values below are holder-local; the switch subassembly itself sits at Z+1. */
const curve=(points:number[][])=>new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z-1)),false,'catmullrom',.005);
export const lineBatteryCircuitPaths=[
 curve([[-26.4,11.4,23.25],[-26.4,12.3,23.25],[-26.4,12.3,31.4],[-3,12.3,31.4],[-3,11.5,31.4],[-3,11.5,33.6],[-3,9.7,33.6]]),
 curve([[3,9.7,33.6],[3,11.5,33.6],[3,11.5,31.4],[3,14.8,31.4],[-26.5,14.8,31.4],[-26.5,14.8,24.6],[-26.5,8.7,24.6]]),
];
