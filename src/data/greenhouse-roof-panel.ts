/** Authored removable roof in the classroom enclosure. Retaining clips are
 * separate parts; this motion does not simulate flex, force or friction. */
export type GreenhouseRoofPanel={fit:number;withdrawn:boolean;earned:boolean};
export type GreenhouseRoofPanelInput={usbOn:boolean;loadOn:boolean;airborneDrops:number;clips:readonly[number,number]};
export const greenhouseRoofPanelInitial=():GreenhouseRoofPanel=>({fit:1,withdrawn:false,earned:false});
export function greenhouseRoofPanelReason(i:GreenhouseRoofPanelInput){
 if(i.usbOn||i.loadOn)return 'Turn both sources OFF before lifting the roof panel.';
 if(i.airborneDrops)return 'Let the falling water settle before handling the roof panel.';
 if(i.clips.some(v=>v!==0))return 'Fully withdraw both roof retaining clips before lifting or lowering the roof panel.';
 return null;
}
export function greenhouseRoofPanelLift(fit:number){if(!Number.isFinite(fit)||fit<0||fit>1)throw new RangeError('Invalid roof panel fit');return 80*(1-fit*fit*(3-2*fit));}
/** The prepared initial fit earns nothing. A complete lift and return records
 * the actual placement instruction. Clip insertion is handled separately. */
export function greenhouseRoofPanelAdvance(s:GreenhouseRoofPanel,i:GreenhouseRoofPanelInput,target:0|1,ms:number):GreenhouseRoofPanel{
 greenhouseRoofPanelLift(s.fit);
 if(![0,1].includes(target)||!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid roof panel movement');
 if(greenhouseRoofPanelReason(i))return s;
 const next=s.fit+Math.sign(target-s.fit)*Math.min(Math.abs(target-s.fit),ms/2400),fit=Math.abs(next-target)<1e-10?target:next,withdrawn=s.withdrawn||fit===0;
 return{fit,withdrawn,earned:fit===1&&withdrawn};
}
/** Authored frame cap locations and 0.3 mm radial clearance around their
 * 2.3 mm outer radius. These are workshop-model dimensions, not a stock part. */
export const greenhouseRoofCapClearances=[[24,-86,2.6],[24,126,2.6],[226,-86,2.6],[226,126,2.6]] as const;
