export type GreenhouseRoofAssembly={fit:[number,number];withdrawn:[boolean,boolean];earned:[boolean,boolean]};
export const greenhouseRoofAssemblyInitial=():GreenhouseRoofAssembly=>({fit:[1,1],withdrawn:[false,false],earned:[false,false]});
export type GreenhouseRoofHandlingInput={usbOn:boolean;loadOn:boolean;airborneDrops:number};
export function greenhouseRoofHandlingReason(i:GreenhouseRoofHandlingInput){if(i.usbOn||i.loadOn)return 'Turn both sources OFF before handling a roof retaining clip.';if(i.airborneDrops)return 'Let the last water drops settle before handling the roof clips.';return null;}
/** The prepared kit may already have clips in place. A fitted initial pose
 * earns nothing: inspect by fully withdrawing and then reinserting each clip.
 * The same fractional fit drives the actual rendered mesh translation. */
export function greenhouseRoofAssemblyAdvance(s:GreenhouseRoofAssembly,i:GreenhouseRoofHandlingInput,clip:0|1,target:0|1,ms:number):GreenhouseRoofAssembly{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid roof clip animation interval');
 if(![0,1].includes(clip)||![0,1].includes(target)||s.fit.some(v=>!Number.isFinite(v)||v<0||v>1))throw new RangeError('Invalid roof clip assembly state');
 if(greenhouseRoofHandlingReason(i))return s;
 const fit:[number,number]=[...s.fit],withdrawn:[boolean,boolean]=[...s.withdrawn],earned:[boolean,boolean]=[...s.earned];fit[clip]+=Math.sign(target-fit[clip])*Math.min(Math.abs(target-fit[clip]),ms/1800);
 if(fit[clip]===0)withdrawn[clip]=true;
 earned[clip]=fit[clip]===1&&withdrawn[clip];
 return{fit,withdrawn,earned};
}
