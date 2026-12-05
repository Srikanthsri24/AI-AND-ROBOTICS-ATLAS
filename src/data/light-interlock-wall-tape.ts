import type{InterlockPoint as P}from'./light-interlock-layout';
export const interlockBaseTape=[
 {id:'interlock-base-tape-left',label:'Left inside base seam',side:-1,axis:'x' as const,offset:[30,0,0] as P},
 {id:'interlock-base-tape-right',label:'Right inside base seam',side:1,axis:'x' as const,offset:[-30,0,0] as P},
 {id:'interlock-base-tape-rear',label:'Rear inside base seam',side:-1,axis:'z' as const,offset:[0,0,30] as P},
 {id:'interlock-base-tape-front',label:'Front inside base seam',side:1,axis:'z' as const,offset:[0,0,-30] as P},
];
export const interlockCornerTape=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([x,z])=>({id:`interlock-corner-tape-${x<0?'left':'right'}-${z<0?'rear':'front'}`,label:`${x<0?'Left':'Right'} ${z<0?'rear':'front'} corner tape`,x,z,offset:[x*22,0,z*22] as P}));
export const interlockWallTapeParts=[...interlockBaseTape.map(t=>({id:t.id,label:t.label,does:'A prepared folded paper-tape strip retains this wall against the cardboard base.',connects:'One face sticks to the inside wall and the other to the floor. Press both faces along the seam before adding the platform.'})),...interlockCornerTape.map(t=>({id:t.id,label:t.label,does:'A folded exterior paper-tape patch ties the two adjacent wall faces together.',connects:'The two adhesive faces meet the outside cardboard surfaces at this corner. It retains the upright walls without occupying any electrical passage.'}))];
