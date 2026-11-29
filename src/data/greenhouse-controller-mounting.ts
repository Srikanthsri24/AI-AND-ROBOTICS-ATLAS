import {greenhouseBench as b,greenhouseBenchMounts} from './greenhouse-bench-layout';
export type GreenhouseControllerTransform={position:[number,number,number];rotation:[number,number,number]};
export type GreenhouseControllerMounting={progress:number;reason:string|null};
export type GreenhouseControllerIsolation={usbOn:boolean;loadOn:boolean;attachedCables:number;airborneDrops:number};
export const greenhouseControllerHardware={postHeight:14.2,maleStudLength:6,upperSpacerHeight:14.75,screwLength:8,threadPitch:.4,washerThickness:.5,baseScrewHeadTop:10,topScrewHeadBase:47.73} as const;
const postSlots=greenhouseBenchMounts.map((_,i)=>[-260+i*15,15,225] as [number,number,number]);
const bottomSlots=greenhouseBenchMounts.map((_,i)=>[-260+i*15,16.9,200] as [number,number,number]);
const upperSlots=greenhouseBenchMounts.map((_,i)=>[-140+i*15,15,230] as [number,number,number]);
const topSlots=greenhouseBenchMounts.map((_,i)=>[-140+i*15,17,210] as [number,number,number]);
export const greenhouseControllerPark={uno:[-215,19.8,140],shield:[-125,27,140]} as const;
const steps=(kind:string,count:number,start:number,title:string,durationMs:number,why:string,how:string)=>Array.from({length:count},(_,i)=>({kind,index:i,order:start+i,part:kind==='post'?'greenhouse-controller-post-'+i:kind==='base-screw'?'greenhouse-controller-base-screw-'+i:kind==='upper'?'greenhouse-controller-upper-spacer-'+i:'greenhouse-stack-fastener-'+i,title:title+' '+(i+1),durationMs,why,how}));
export const greenhouseControllerMountingSteps=[
 ...steps('post',4,0,'Place insulating post',3200,'The board needs clearance above the base so its solder joints do not touch the worktop.','Lift the post from the parts area, align it with its prepared bore and lower its flat base onto the worktop.'),
 ...steps('base-screw',4,4,'Secure post from below',6400,'The wider underside recess holds the screw head. Only its shank enters the smaller upper bore and the lower post.','Use the supported base to access the underside. Bring the screw around the edge, align it from below, then turn it into the post.'),
 {kind:'uno',index:0,order:8,part:'greenhouse-uno-pcb',title:'Lower the Uno onto all four posts',durationMs:4800,why:'The mounting bores locate the board; sockets and solder joints must stay clear of the supports.',how:'Keep the Uno level. Carry it above the posts, align all four holes with the studs, then lower it gently.'},
 ...steps('upper',4,9,'Fit upper insulating spacer',6200,'The slim upper spacers retain the Uno and leave clearance between the RJ45 solder tails and the USB shell while both the main headers and SPI socket remain engaged.','Lower the spacer onto its exposed stud, then turn it down until its flat end rests on the Uno. Do not bend the PCB.'),
 {kind:'shield',index:0,order:13,part:'greenhouse-ethernet-pcb',title:'Align and seat Ethernet Shield 2',durationMs:5200,why:'Both the long headers and the six-pin SPI connector must align. The spacers support the shield at its real mounting holes.',how:'Keep the shield level and check every header row. Lower it straight down; do not force a pin beside a socket.'},
 ...steps('top-screw',4,14,'Retain shield with washer and screw',5600,'The washer spreads the force. The short upper screw ends inside its spacer without meeting the lower stud.','Carry the screw and washer together, lower the shank through the mounting hole, then tighten gently. Keep all cables unplugged.'),
] as const;
const clamp=(t:number)=>Math.max(0,Math.min(1,t)),smooth=(t:number)=>{const p=clamp(t);return p*p*(3-2*p);};
const blend=(a:readonly number[],z:readonly number[],t:number)=>a.map((v,i)=>v+(z[i]-v)*smooth(t)) as [number,number,number];
function follow(points:readonly(readonly number[])[],t:number){const p=clamp(t)*(points.length-1),i=Math.min(points.length-2,Math.floor(p));return blend(points[i],points[i+1],p-i);}
const transform=(position:[number,number,number],rotation:[number,number,number]=[0,0,0]):GreenhouseControllerTransform=>({position,rotation});
export function greenhouseControllerMountingPose(progress:number){
 if(!Number.isFinite(progress)||progress<0||progress>18)throw new RangeError('Invalid controller mounting progress');
 const phase=(step:number)=>clamp(progress-step);
 const posts=greenhouseBenchMounts.map((m,i)=>transform(follow([postSlots[i],[postSlots[i][0],90,postSlots[i][2]],[m.x,90,m.z],[m.x,15,m.z]],phase(i))));
 const baseScrews=greenhouseBenchMounts.map((m,i)=>{const p=phase(4+i),travel=clamp(p/.72),turn=smooth((p-.72)/.28),pos=follow([bottomSlots[i],[bottomSlots[i][0],90,bottomSlots[i][2]],[-315,90,bottomSlots[i][2]],[-315,-25,bottomSlots[i][2]],[m.x,-25,m.z],[m.x,7,m.z]],travel);pos[1]+=3*turn;return transform(pos,[Math.PI/2*(1-smooth((travel-.3)/.15)),2*Math.PI*(3/greenhouseControllerHardware.threadPitch)*turn,0]);});
 const uno=transform(follow([greenhouseControllerPark.uno,[-215,100,140],[b.uno[0],100,b.uno[2]],b.uno],phase(8)));
 const upperSpacers=greenhouseBenchMounts.map((m,i)=>{const p=phase(9+i),turn=smooth((p-.68)/.32),pos=follow([upperSlots[i],[upperSlots[i][0],90,upperSlots[i][2]],[m.x,90,m.z],[m.x,35.2,m.z]],clamp(p/.68));pos[1]-=4.35*turn;return transform(pos,[0,-2*Math.PI*(4.35/greenhouseControllerHardware.threadPitch)*turn,0]);});
 const shield=transform(follow([greenhouseControllerPark.shield,[-125,100,140],[b.shield[0],100,b.shield[2]],b.shield],phase(13)));
 const topScrews=greenhouseBenchMounts.map((m,i)=>{const p=phase(14+i),travel=clamp(p/.68),turn=smooth((p-.68)/.32),pos=follow([topSlots[i],[topSlots[i][0],100,topSlots[i][2]],[m.x,100,m.z],[m.x,b.shield[1]+8,m.z]],travel);pos[1]-=5.87*turn;return transform(pos,[Math.PI/2*(1-smooth(travel/.6)),-2*Math.PI*(5.87/greenhouseControllerHardware.threadPitch)*turn,0]);});
 return{posts,baseScrews,uno,upperSpacers,shield,topScrews};
}
export const greenhouseControllerMountingInitial=():GreenhouseControllerMounting=>({progress:0,reason:null});
export function greenhouseControllerMountingAdvance(s:GreenhouseControllerMounting,target:number,ms:number,i:GreenhouseControllerIsolation):GreenhouseControllerMounting{
 greenhouseControllerMountingPose(s.progress);
 if(!Number.isInteger(target)||target<0||target>18||!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid controller mounting movement');
 if(i.usbOn||i.loadOn)return{...s,reason:'Turn both sources OFF before mounting the controller.'};
 if(i.attachedCables)return{...s,reason:'Unplug the controller cables before moving its boards or fasteners.'};
 if(i.airborneDrops)return{...s,reason:'Let the last water drops settle before handling the kit.'};
 let progress=s.progress,budget=ms;const direction=Math.sign(target-progress);
 while(budget>0&&progress!==target){const n=direction>0?Math.floor(progress):Math.ceil(progress)-1,step=Math.max(0,Math.min(17,n)),boundary=direction>0?Math.min(target,step+1):Math.max(target,step),cost=Math.abs(boundary-progress)*greenhouseControllerMountingSteps[step].durationMs;if(budget+1e-8>=cost){progress=boundary;budget=Math.max(0,budget-cost);}else{progress+=direction*budget/greenhouseControllerMountingSteps[step].durationMs;budget=0;}}
 return{progress,reason:null};
}

export const greenhouseControllerMountingParts=greenhouseBenchMounts.flatMap((_,i)=>[
 {id:'greenhouse-controller-post-'+i,label:'Lower insulating post '+(i+1),description:'Supports the Uno above the dry base. Its lower fixing screw enters from the stepped underside bore; its upper stud passes through the Uno mounting hole.'},
 {id:'greenhouse-controller-stud-'+i,label:'Threaded post extension '+(i+1),description:'Passes through the Uno mounting bore. The upper spacer turns onto this extension and retains the board without touching its solder joints.'},
 {id:'greenhouse-controller-base-screw-'+i,label:'M2 underside post screw '+(i+1)+' · 8 mm shank',description:'Its head rests against the shoulder of the wider underside recess. The shank passes through the smaller upper bore and engages the insulating post.'},
 {id:'greenhouse-controller-upper-spacer-'+i,label:'Slim M2 insulating spacer '+(i+1),description:'Retains the Uno and sets the gap under Ethernet Shield 2. Its 4 mm round body clears the SCL and ICSP sockets. Its lower end bears on the mounting-pad ring; the two ends accept the lower stud and short upper screw without their tips meeting.'},
 {id:'greenhouse-stack-fastener-'+i,label:'M2 upper stack screw '+(i+1)+' · 8 mm shank',description:'Passes through the washer and shield mounting bore, then engages the upper spacer. Tighten gently; a longer screw can meet the lower stud or strain the stack.'},
 {id:'greenhouse-controller-washer-'+i,label:'Shield retaining washer '+(i+1),description:'Spreads the screw-head load around the shield mounting bore. It rests flat on the PCB while its centre clears the screw shank.'},
]);
