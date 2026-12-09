import{blePadControls}from'./ble-pad-layout';
import type{BlePadKeys}from'./ble-pad-controller';
export type BlePadLead={id:string;from:string;to:string;conducting:boolean};
export type BlePadSwitchPath={id:string;signalTie:boolean;returnTie:boolean;signalLeg:boolean;returnLeg:boolean;closed:boolean};
/** Graph of observed prepared ties, switch contacts and conducting leads.
 * No fitting counters or requested press flags admit a circuit edge. */
export function blePadGroundPaths(leads:readonly BlePadLead[],switches:readonly BlePadSwitchPath[]):BlePadKeys{const graph=new Map<string,Set<string>>(),join=(a:string,b:string)=>{if(!graph.has(a))graph.set(a,new Set());if(!graph.has(b))graph.set(b,new Set());graph.get(a)!.add(b);graph.get(b)!.add(a);};for(const w of leads)if(w.conducting)join(w.from,w.to);for(const s of switches){if(s.returnTie)join(s.id+':H11',s.id+':I11');if(s.signalTie&&s.returnTie&&s.signalLeg&&s.returnLeg&&s.closed)join(s.id+':C11',s.id+':H11');}const seen=new Set(['ground']),queue=['ground'];for(let i=0;i<queue.length;i++)for(const next of graph.get(queue[i])??[])if(!seen.has(next)){seen.add(next);queue.push(next);}return blePadControls.map(c=>seen.has('gpio:'+c.pin))as unknown as BlePadKeys;}
export function blePadResolvedInputs(leads:readonly BlePadLead[],switches:readonly BlePadSwitchPath[],powered:boolean,programLoaded:boolean):BlePadKeys|null{return powered&&programLoaded?blePadGroundPaths(leads,switches):null;}
