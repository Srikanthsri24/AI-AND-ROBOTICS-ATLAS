import {lineHarnessWires,lineHarnessFitInitial,type LineHarnessFit} from './line-harness';
import {lineHarnessPort} from './line-harness-ports';
/** All power sources remain off through this fitting chapter. Factory joints
 * are part of the prepared motor/holder kit, never removable socket actions.
 * The switched motor-positive connection is deliberately the final fitting. */
export function lineHarnessNodeLabel(node:string){const grounds:Record<string,string>={'uno:GND-P1':'Uno GND beside 5 V','uno:GND-P2':'Uno GND beside VIN','uno:GND-D':'Uno GND beside AREF'};if(grounds[node])return grounds[node];const bb=/^bb:(\d+):([A-J])$/.exec(node);if(bb)return 'Breadboard '+bb[2]+bb[1];return node.replace('uno:','Uno ').replace('sensor:','QTR sensor ').replace('driver:','Motor driver ');}
const ordered=[...lineHarnessWires.filter(w=>w.id!=='wheel-positive'),lineHarnessWires.find(w=>w.id==='wheel-positive')!];
export const lineHarnessSteps=ordered.flatMap(w=>w.nodes.flatMap((node,end)=>lineHarnessPort(node).family==='prepared'?[]:[{id:w.id+'-'+end,wire:w.id,end: end as 0|1,node,label:'Fit '+lineHarnessNodeLabel(node),what:w.label,why:w.why,check:'Match the printed contact name, hold the insulating grip and lower it straight onto this contact. Keep both power sources OFF.'}]));
export type LineHarnessAssembly={fit:LineHarnessFit;current:number;completed:number;progress:number;playing:boolean};
export const lineHarnessAssemblyInitial=():LineHarnessAssembly=>({fit:lineHarnessFitInitial(),current:0,completed:0,progress:0,playing:false});
export function lineHarnessPlay(state:LineHarnessAssembly){if(state.current>=lineHarnessSteps.length||state.completed>state.current)return state;return{...state,playing:true};}
export const lineHarnessPause=(state:LineHarnessAssembly)=>state.playing?{...state,playing:false}:state;
export function lineHarnessAdvance(state:LineHarnessAssembly,dt:number){if(!Number.isFinite(dt)||dt<0)throw new RangeError('Fitting elapsed time must be finite and nonnegative.');if(!state.playing||!dt)return state;const step=lineHarnessSteps[state.current];if(!step)return state;const progress=Math.min(1,state.progress+dt/2.6),smooth=progress*progress*(3-2*progress),ends=[...state.fit[step.wire]] as[number,number];ends[step.end]=12*(1-smooth);return{...state,fit:{...state.fit,[step.wire]:ends},progress,playing:progress<1,completed:progress===1?state.current+1:state.completed};}
export function lineHarnessNext(state:LineHarnessAssembly){if(state.playing||state.completed!==state.current+1||state.completed===lineHarnessSteps.length)return state;return{...state,current:state.current+1,progress:0};}
