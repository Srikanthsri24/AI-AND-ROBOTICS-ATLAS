import {greenhouseWallRetainers,type GreenhouseWall} from './greenhouse-wall-retainers';
type Point=[number,number,number];
const clamp=(v:number)=>Math.max(0,Math.min(1,v)),smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
const panel=(wall:GreenhouseWall)=>({id:'greenhouse-panel-'+wall,title:'Place the '+wall+' clear wall',kind:'panel' as const,wall,durationMs:5200,why:wall==='back'?'The high guarded opening provides an exhaust route. Install this wall first so its retainers remain accessible.':wall==='left'?'The prepared holes keep water tubing and the sensor and fan cables in separate entries.':'The low slots admit replacement air. Keep them clear of leaves and cable.',how:'Lift the panel from its staging rest, align its prepared edges and bring its inner face against the frame. Hold it until all four retainers are fitted.'});
const clips=(wall:GreenhouseWall)=>greenhouseWallRetainers.filter(p=>p.wall===wall).map(p=>({id:p.id,title:'Fit '+p.label.toLowerCase(),kind:'clip' as const,wall,durationMs:2800,why:'The open retainer channel holds the wall and frame together. The back-wall clips sit at different heights from the side-wall clips.',how:'Keep the panel aligned. Press the open jaws over the frame and panel together until the closed back of the clip meets the frame edge.'}));
export const greenhouseEnclosureSteps=[panel('back'),...clips('back'),panel('left'),...clips('left'),panel('right'),...clips('right'),
 {id:'greenhouse-door-right',title:'Slide in the right service pane',kind:'door' as const,wall:'right' as const,durationMs:5200,why:'The two separate grooves prevent the clear panes rubbing together. This pane uses the rear groove.',how:'Lift the pane outside the open end of the tracks. Align its upper and lower edges with the rear groove, then slide it horizontally into place.'},
 {id:'greenhouse-door-left',title:'Slide in the left service pane',kind:'door' as const,wall:'left' as const,durationMs:5200,why:'The finger opening lets the front pane slide behind the other pane for plant and sensor access.',how:'Align both edges with the front groove outside the end of the tracks, then slide the pane across. Keep its two small support pads on the lower track.'},
] as const;
function path(points:Point[],t:number):Point{const cursor=clamp(t)*(points.length-1),n=Math.min(points.length-2,Math.floor(cursor)),u=smooth(cursor-n);return points[n].map((v,i)=>v+(points[n+1][i]-v)*u) as Point;}
export function greenhouseEnclosurePose(progress:number){
 if(!Number.isFinite(progress)||progress<0||progress>greenhouseEnclosureSteps.length)throw new RangeError('Invalid enclosure assembly progress');
 const panels:Record<GreenhouseWall,Point>={back:[0,-21,-108.5],left:[-378.5,-21,0],right:[120,-21,0]},doors:Record<'left'|'right',Point>={left:[300,-23,0],right:[300,-23,0]},fit:Record<string,number>={},introduced=new Set<string>();
 greenhouseEnclosureSteps.forEach((step,i)=>{const t=clamp(progress-i);if(step.kind==='panel'){const start=panels[step.wall],lift:[number,number,number]=[start[0],80,start[2]];panels[step.wall]=path([start,lift,[0,80,0],[0,0,0]],t);}else if(step.kind==='clip'){fit[step.id]=smooth(t);if(progress>=i)introduced.add(step.id);}else doors[step.wall]=path([[300,-23,0],[300,0,0],[0,0,0]],t);});
 return{panels,doors,fit,introduced,complete:progress===greenhouseEnclosureSteps.length};
}
export type GreenhouseEnclosureAssembly={progress:number;reason:string|null};
export function greenhouseEnclosureAdvance(state:GreenhouseEnclosureAssembly,target:number,ms:number,isolation:{usbOn:boolean;loadOn:boolean;attachedCables:number}){
 greenhouseEnclosurePose(state.progress);if(!Number.isInteger(target)||target<0||target>greenhouseEnclosureSteps.length||!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid enclosure movement');
 if(isolation.usbOn||isolation.loadOn||isolation.attachedCables)return{...state,reason:'Keep both sources OFF and remove all cables before handling the enclosure walls.'};
 let progress=state.progress,budget=ms;const direction=Math.sign(target-progress);while(budget>0&&progress!==target){const index=direction>0?Math.floor(progress):Math.ceil(progress)-1,step=greenhouseEnclosureSteps[Math.max(0,Math.min(greenhouseEnclosureSteps.length-1,index))],boundary=direction>0?Math.min(target,index+1):Math.max(target,index),cost=Math.abs(boundary-progress)*step.durationMs;if(budget+1e-8>=cost){progress=boundary;budget=Math.max(0,budget-cost);}else{progress+=direction*budget/step.durationMs;budget=0;}}
 return{progress,reason:null};
}
