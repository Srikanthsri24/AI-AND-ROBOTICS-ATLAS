import{greenhousePipeCapacityMl,greenhouseIntakeMinimumMl,greenhouseTankCapacityMl,greenhouseCatchCapacityMl,greenhouseTrayCapacityMl,greenhousePotRetentionMl,greenhousePlumbing,greenhouseLumenArea}from'./greenhouse-plumbing';
export type GreenhouseReceiver='pot'|'catch';
export type GreenhouseSlug={water:boolean;ml:number};
export type GreenhouseDrop={id:number;ml:number;bornMs:number;speed:number;receiver:GreenhouseReceiver};
export type GreenhouseFluid={clockMs:number;remainderMs:number;receiver:GreenhouseReceiver;reservoirMl:number;initialMl:number;drawnMl:number;slugs:readonly GreenhouseSlug[];outletPoolMl:number;drops:readonly GreenhouseDrop[];potMl:number;catchMl:number;trayMl:number;overflowMl:number;phase:number;nextId:number};
export type GreenhouseFluidInput={powered:boolean;flowMlPerSecond?:number};
export const greenhouseExampleFlowMlPerSecond=1;
export const greenhouseDropMl=.025;
export function greenhouseFluidInitial(reservoirMl=0,receiver:GreenhouseReceiver='catch'):GreenhouseFluid{if(!Number.isFinite(reservoirMl)||reservoirMl<0||reservoirMl>greenhouseTankCapacityMl)throw new RangeError('Invalid greenhouse reservoir fill');if(!['pot','catch'].includes(receiver))throw new RangeError('Invalid receiver');return{clockMs:0,remainderMs:0,receiver,reservoirMl,initialMl:reservoirMl,drawnMl:0,slugs:[{water:false,ml:greenhousePipeCapacityMl}],outletPoolMl:0,drops:[],potMl:0,catchMl:0,trayMl:0,overflowMl:0,phase:0,nextId:1};}
export const greenhouseDropRadius=(ml:number)=>Math.cbrt(ml*1000*3/(4*Math.PI));
export function greenhouseDropY(drop:GreenhouseDrop,clockMs:number){const t=Math.max(0,clockMs-drop.bornMs)/1000;return greenhousePlumbing.outlet[1]-greenhouseDropRadius(drop.ml)-drop.speed*t-9810*t*t/2;}
export function greenhouseReceiverY(s:GreenhouseFluid,receiver:GreenhouseReceiver){return receiver==='pot'?greenhousePlumbing.soilY:greenhousePlumbing.cupBottom+s.catchMl*1000/(Math.PI*greenhousePlumbing.cupInnerRadius**2);}
export const greenhouseFluidInventory=(s:GreenhouseFluid)=>s.reservoirMl+s.slugs.reduce((sum,p)=>sum+(p.water?p.ml:0),0)+s.outletPoolMl+s.drops.reduce((sum,p)=>sum+p.ml,0)+s.potMl+s.catchMl+s.trayMl+s.overflowMl;
function tick(s:GreenhouseFluid,input:GreenhouseFluidInput,rate:number):GreenhouseFluid{
 const clockMs=s.clockMs+1,displaced=input.powered?rate/1000:0,drawn=Math.min(displaced,Math.max(0,s.reservoirMl-greenhouseIntakeMinimumMl)),slugs=s.slugs.map(p=>({...p}));
 const prepend=(water:boolean,ml:number)=>{if(ml<=0)return;if(slugs[0]?.water===water)slugs[0].ml+=ml;else slugs.unshift({water,ml});};
 // Older intake water enters first; if the reservoir runs dry during this
 // interval, newer air follows it at the inlet end of the line.
 prepend(true,drawn);prepend(false,displaced-drawn);let remaining=displaced,outflow=0;
 while(remaining>1e-14){const last=slugs[slugs.length-1],take=Math.min(remaining,last.ml);if(last.water)outflow+=take;last.ml-=take;remaining-=take;if(last.ml<1e-14)slugs.pop();}
 let outletPoolMl=s.outletPoolMl+outflow,nextId=s.nextId;const drops=[...s.drops];while(outletPoolMl>=greenhouseDropMl-1e-12){drops.push({id:nextId++,ml:greenhouseDropMl,bornMs:clockMs,speed:rate*1000/greenhouseLumenArea,receiver:s.receiver});outletPoolMl-=greenhouseDropMl;}outletPoolMl=Math.max(0,outletPoolMl);
 let potMl=s.potMl,catchMl=s.catchMl,trayMl=s.trayMl;const airborne:GreenhouseDrop[]=[];for(const drop of drops){const surface=drop.receiver==='pot'?greenhousePlumbing.soilY:greenhousePlumbing.cupBottom+catchMl*1000/(Math.PI*greenhousePlumbing.cupInnerRadius**2);if(greenhouseDropY(drop,clockMs)-greenhouseDropRadius(drop.ml)>surface){airborne.push(drop);continue;}if(drop.receiver==='pot')potMl+=drop.ml;else{const accepted=Math.min(drop.ml,Math.max(0,greenhouseCatchCapacityMl-catchMl));catchMl+=accepted;trayMl+=drop.ml-accepted;}}
 const drained=Math.min(Math.max(0,potMl-greenhousePotRetentionMl),.4/1000);potMl-=drained;trayMl+=drained;const excess=Math.max(0,trayMl-greenhouseTrayCapacityMl);trayMl-=excess;
 return{...s,clockMs,overflowMl:s.overflowMl+excess,reservoirMl:s.reservoirMl-drawn,drawnMl:s.drawnMl+drawn,slugs,outletPoolMl,drops:airborne,potMl,catchMl,trayMl,phase:s.phase+displaced/(greenhouseLumenArea*17.5/1000),nextId};
}
/** Self-priming plug flow with explicit air/water segments and falling drops.
 * Rate is an example bench measurement, not a guaranteed motor specification. */
export function greenhouseFluidAdvance(s:GreenhouseFluid,input:GreenhouseFluidInput,ms:number){const rate=input.flowMlPerSecond??greenhouseExampleFlowMlPerSecond;if(!Number.isFinite(ms)||ms<0||!Number.isSafeInteger(Math.floor(ms)))throw new RangeError('Invalid water interval');if(!Number.isFinite(rate)||rate<=0||rate>100/60)throw new RangeError('Use a positive example flow no greater than the published maximum');const total=s.remainderMs+ms,whole=Math.floor(total+1e-9),remainderMs=Math.max(0,Math.round((total-whole)*1e9)/1e9);let next=s;for(let n=0;n<whole;n++)next=tick(next,input,rate);return{...next,remainderMs};}

/** Receiver movement is a sources-OFF operation after airborne water settles. */
export function greenhouseFluidSetReceiver(s:GreenhouseFluid,receiver:GreenhouseReceiver,powered:boolean){if(!['pot','catch'].includes(receiver))throw new RangeError('Invalid receiver');return powered||s.drops.length?s:{...s,receiver};}
