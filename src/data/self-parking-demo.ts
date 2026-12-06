import {parkingWorldInitial,parkingWorldAdvance,parkingCourse,parkingInsideBay,type ParkingWorld} from './self-parking-world';
export type ParkingDemo={world:ParkingWorld;mode:'ready'|'running'|'finished';paused:boolean;cutoff:boolean;narrow:boolean;obstacle:boolean;missing:readonly number[];phases:string[]};
export function parkingDemoInitial(narrow=false,obstacle=false,missing:readonly number[]=[]):ParkingDemo{
 if(missing.some(i=>!Number.isInteger(i)||i<0||i>2))throw new RangeError('Unknown sonar');
 return{world:parkingWorldInitial(),mode:'ready',paused:false,cutoff:false,narrow,obstacle,missing:[...missing],phases:['IDLE']};
}
export function parkingDemoStart(s:ParkingDemo):ParkingDemo{return{...parkingDemoInitial(s.narrow,s.obstacle,s.missing),mode:'running'};}
export function parkingDemoAdvance(s:ParkingDemo,ms:number):ParkingDemo{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use bounded demo frames');
 if(s.mode!=='running'||s.paused)return s;
 const world=parkingWorldAdvance(s.world,ms,{logicPower:true,motorPower:true,pressed:s.world.now>=300&&s.world.now<450,course:parkingCourse(s.narrow,s.obstacle),missing:s.missing});
 const phases=s.phases.at(-1)===world.controller.phase?s.phases:[...s.phases,world.controller.phase];
 const finished=!!world.collision||(phases.length>1&&world.controller.phase==='IDLE')||(world.now>=1000&&phases.length===1);
 return{...s,world,phases,mode:finished?'finished':'running'};
}
/** This is the separate motor cutoff, not a fabricated firmware Stop message. */
export function parkingDemoCutoff(s:ParkingDemo):ParkingDemo{return s.mode==='running'?{...s,mode:'finished',paused:false,cutoff:true}:s;}
export function parkingDemoResult(s:ParkingDemo){
 if(s.mode==='ready')return'Ready · choose a course, then start';
 if(s.cutoff)return'Motor cutoff · wheels stopped';
 if(s.paused)return'Paused · inspect the actual car';
 if(s.world.collision)return'Contact detected · reset the course';
 if(s.mode==='running')return({IDLE:'Sampling all three sensors before Start',SCAN:'Scanning the curb and timing its opening',ARC_IN:'Reversing into the bay',ARC_OUT:'Countersteering to straighten',CENTER:'Centring between the targets'} as const)[s.world.controller.phase];
 if(s.world.controller.lines.at(-1)==='Parked')return parkingInsideBay(s.world.pose,parkingCourse(s.narrow,s.obstacle))?'Parked · whole car inside the bay':'Timed sequence ended outside the bay';
 return s.world.controller.lines.at(-1)??'Run ended';
}
