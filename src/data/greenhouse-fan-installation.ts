import {greenhouseBench} from './greenhouse-bench-layout';
export type GreenhouseFanInstallState={progress:number;earned:boolean;reason:string|null};
export type GreenhouseFanInstallIsolation={usbOn:boolean;loadOn:boolean;fanConnected:boolean;roofRemoved:boolean;compartmentEmpty:boolean;airborneDrops:number};
export const greenhouseFanInstallStock=[350,17.2,20] as const;
export const greenhouseFanInstallSteps=[
 {title:'Lift the guarded fan from its rests',why:'The guard and four fixing stacks travel with the fan. Lift by its fixed frame; the rotor and its two wires are not handles.',how:'Keep both sources disconnected. Raise the complete fan above the upper frame before moving it across the greenhouse.',durationMs:3200},
 {title:'Carry the fan above the open roof',why:'The narrow service doorway is unsuitable for carrying this fan and its full pigtail sideways. The open roof gives the complete assembly a clear route.',how:'Keep the fan upright. Carry it above the central opening, with its plug and curved leads inside the frame footprint.',durationMs:3200},
 {title:'Lower the fan inside the enclosure',why:'Lowering in the clear central opening avoids the upper rails. The growing compartment stays empty during device installation.',how:'Lower to the height of the rear mounting cradle. Keep the frame level and the fixed red and black pigtail behind the rotor.',durationMs:3200},
 {title:'Slide the frame into its cradle',why:'The side channel clears the fixing nuts. Open floor slots let the rear washers travel into place while the fan frame rests flat; the upper lips retain it vertically.',how:'Move straight toward the rear wall until the frame is seated. Keep the guarded face toward the growing compartment and leave the connector unplugged for wiring.',durationMs:3200},
] as const;
const points=[greenhouseFanInstallStock,[350,320,20],[150,320,20],[150,210,20],greenhouseBench.fan] as const;
export function greenhouseFanInstallationPose(progress:number):{position:[number,number,number]}{
 if(!Number.isFinite(progress)||progress<0||progress>4)throw new RangeError('Invalid fan installation progress');
 const index=Math.min(3,Math.floor(progress)),t=progress-index,u=t*t*(3-2*t);
 return{position:points[index].map((v,i)=>v+(points[index+1][i]-v)*u) as [number,number,number]};
}
export const greenhouseFanInstallInitial=():GreenhouseFanInstallState=>({progress:0,earned:false,reason:null});
export function greenhouseFanInstallAdvance(state:GreenhouseFanInstallState,target:number,ms:number,isolation:GreenhouseFanInstallIsolation):GreenhouseFanInstallState{
 greenhouseFanInstallationPose(state.progress);if(!Number.isInteger(target)||target<0||target>4||!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid fan installation movement');
 const reason=isolation.usbOn||isolation.loadOn?'Turn both sources OFF before handling the fan.':isolation.fanConnected?'Disconnect the fan plug before moving its frame.':!isolation.roofRemoved?'Remove the roof before carrying a device through the upper opening.':!isolation.compartmentEmpty?'Clear the plant and loose equipment from the fan carrying path.':isolation.airborneDrops?'Let airborne water settle before handling the kit.':null;
 if(reason)return{...state,reason};
 let progress=state.progress,budget=ms;const direction=Math.sign(target-progress);
 while(budget>0&&progress!==target){const index=direction>0?Math.floor(progress):Math.ceil(progress)-1,boundary=direction>0?Math.min(target,index+1):Math.max(target,index),cost=Math.abs(boundary-progress)*greenhouseFanInstallSteps[Math.max(0,Math.min(3,index))].durationMs;if(budget+1e-8>=cost){progress=boundary;budget=Math.max(0,budget-cost);}else{progress+=direction*budget/greenhouseFanInstallSteps[index].durationMs;budget=0;}}
 return{progress,earned:progress===4&&(state.earned||progress!==state.progress),reason:null};
}
