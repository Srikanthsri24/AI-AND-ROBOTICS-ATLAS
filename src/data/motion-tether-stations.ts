/** Authored split-retainer datums in native mm. Rover points move with the
 * chassis; pad points move with its support card, not with the header plugs. */
export const motionTetherLaneOrder=[2,3,4,0,5,1] as const;
export const motionTetherRoverCentre=104;
export const motionTetherRoverStation=(index:number)=>({x:-80,y:motionTetherRoverCentre-10+index*4,z:185});
export const motionTetherPadStation=(index:number)=>({x:[-10,10,30,-20,20,-30][index],y:index===3||index===4?-10:36.4,z:index===3||index===4?45:55,approach:index===3||index===4?75:95});
export const motionTetherDeckMounts=[180,190].map(z=>({x:-80,z,radius:1.1,key:'tether-'+z}));
export const motionTetherPadMounts=[-40,40,-35,35].map(x=>({x,z:24,r:1.1}));
