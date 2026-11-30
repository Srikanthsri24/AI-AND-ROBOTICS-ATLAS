import{classAssemblySteps,classAssemblyNext,classAssemblyReady}from'./classroom-assembly';
export const classroomStations=['switch','range','route']as const;
export type ClassroomStation=typeof classroomStations[number];
export type ClassroomRover={row:number;col:number;direction:number};
export type ClassroomCommand='left'|'right'|'forward';
export type ClassroomMotion=
 |{kind:'assemble';id:string;startUs:number;durationUs:number}
 |{kind:'usb';station:'switch'|'range';startUs:number;durationUs:number}
 |{kind:'mount';station:ClassroomStation;startUs:number;durationUs:number}
 |{kind:'switch';closed:boolean;startUs:number;durationUs:number}
 |{kind:'target-facing';edgeOn:boolean;from:number;startUs:number;durationUs:number}
 |{kind:'target';cm:25|60;from:number;startUs:number;durationUs:number}
 |{kind:'measure';distance:number;noEcho:boolean;startUs:number;durationUs:number}
 |{kind:'route';command:ClassroomCommand;from:ClassroomRover;to:ClassroomRover;startRoll:number;startUs:number;durationUs:number};
export type ClassroomReading={distance:number;pulseUs:number;display:string};
export type ClassroomWorkshop={clockUs:number;fitted:ClassroomStation[];powered:('switch'|'range')[];assembled:string[];motion:ClassroomMotion|null;paused:boolean;closed:boolean;targetCm:number;targetEdgeOn:boolean;rover:ClassroomRover;wheelRoll:number;commands:ClassroomCommand[];readings:ClassroomReading[];seenSwitch:boolean[];seenRanges:number[];routeCompleted:boolean;notice:string};
export const classroomInitial=():ClassroomWorkshop=>({clockUs:0,fitted:[],powered:[],assembled:[],motion:null,paused:false,closed:false,targetCm:25,targetEdgeOn:false,rover:{row:0,col:0,direction:0},wheelRoll:0,commands:[],readings:[],seenSwitch:[],seenRanges:[],routeCompleted:false,notice:'Place the three prepared station kits. Electronic stations are USB-powered teaching references; the route chassis stays unpowered.'});
export const classroomProgress=(s:ClassroomWorkshop)=>s.motion?Math.max(0,Math.min(1,(s.clockUs-s.motion.startUs)/s.motion.durationUs)):0;
export function classroomContact(s:ClassroomWorkshop){if(s.motion?.kind!=='switch')return s.closed;const p=classroomProgress(s);return s.motion.closed?p>=.6:p<.4;}
export const classroomSwitchOutput=(closed:boolean)=>({d2:closed?'LOW':'HIGH',d9:closed?'HIGH':'LOW',led:closed});
export function classroomRangeReading(cm:number,noEcho=false):ClassroomReading{
 if(!Number.isFinite(cm)||cm<0)throw new RangeError('Invalid target distance');
 const pulseUs=noEcho?0:Math.round(cm/.01715);
 if(!pulseUs||pulseUs>12000)return{distance:cm,pulseUs:0,display:'No echo'};
 const measured=Math.fround(Math.fround(pulseUs)*Math.fround(.01715));
 return{distance:cm,pulseUs,display:measured.toFixed(1)+' cm'};
}
function blocked(s:ClassroomWorkshop,station:ClassroomStation,requiresPower=true):ClassroomWorkshop|null{
 return s.motion?{...s,notice:'Finish or stop the current movement first.'}:!s.fitted.includes(station)?{...s,notice:'Place the '+station+' station before using it.'}:requiresPower&&station!=='route'&&!classAssemblyReady(s,station)?{...s,notice:'Finish the '+station+' circuit assembly before running its sketch.'}:requiresPower&&station!=='route'&&!s.powered.includes(station)?{...s,notice:'Connect the '+station+' station USB supply before running its sketch.'}:null;
}
export function classroomMount(s:ClassroomWorkshop,station:ClassroomStation):ClassroomWorkshop{
 if(!classroomStations.includes(station))throw new RangeError('Unknown classroom station');
 if(s.motion)return{...s,notice:'Finish or stop the current movement first.'};
 if(s.fitted.includes(station))return s;
 return{...s,paused:false,motion:{kind:'mount',station,startUs:s.clockUs,durationUs:1800000},notice:'Positioning the prepared '+station+' station kit.'};
}
export function classroomAssemble(s:ClassroomWorkshop,id:string):ClassroomWorkshop{
 const step=classAssemblySteps.find(p=>p.id===id);if(!step)throw new RangeError('Unknown classroom assembly step');
 const guard=blocked(s,step.station,false);if(guard)return guard;
 if(s.powered.includes(step.station))return{...s,notice:'Keep USB disconnected while placing components or wiring.'};
 if(s.assembled.includes(id))return{...s,notice:'This part is already fitted.'};
 const next=classAssemblyNext(s,step.station);if(next?.id!==id)return{...s,notice:'Fit '+next!.label+' before this step.'};
 return{...s,paused:false,motion:{kind:'assemble',id,startUs:s.clockUs,durationUs:step.kind==='wire'?2400000:1800000},notice:step.instruction+' '+step.why};
}
export function classroomUsb(s:ClassroomWorkshop,station:'switch'|'range'):ClassroomWorkshop{
 if(!['switch','range'].includes(station))throw new RangeError('The route chassis has no USB supply');
 const guard=blocked(s,station,false);if(guard)return guard;
 if(s.powered.includes(station))return s;
 if(!classAssemblyReady(s,station))return{...s,notice:'Complete the '+station+' assembly before connecting USB. Next: '+classAssemblyNext(s,station)!.label+'.'};
 return{...s,paused:false,motion:{kind:'usb',station,startUs:s.clockUs,durationUs:1800000},notice:'Lift the prepared USB-B plug, align it with the Uno socket, then seat it. The browser does not connect to a real USB device.'};
}
export function classroomSwitch(s:ClassroomWorkshop,closed:boolean):ClassroomWorkshop{
 const guard=blocked(s,'switch');if(guard)return guard;
 return{...s,paused:false,motion:{kind:'switch',closed,startUs:s.clockUs,durationUs:500000},notice:closed?'Press the cap. D2 becomes LOW when the contact closes.':'Release the cap. The pull-up returns D2 HIGH.'};
}
export function classroomTarget(s:ClassroomWorkshop,cm:25|60):ClassroomWorkshop{
 if(cm!==25&&cm!==60)throw new RangeError('Use a marked target distance');
 const guard=blocked(s,'range',false);if(guard)return guard;
 return{...s,paused:false,motion:{kind:'target',cm,from:s.targetCm,startUs:s.clockUs,durationUs:2000000},notice:'Move the flat target to '+cm+' cm from the transducer face.'};
}
export function classroomTargetFacing(s:ClassroomWorkshop,edgeOn:boolean):ClassroomWorkshop{
 const guard=blocked(s,'range',false);if(guard)return guard;
 return{...s,paused:false,motion:{kind:'target-facing',edgeOn,from:s.targetEdgeOn?Math.PI/2:0,startUs:s.clockUs,durationUs:1800000},notice:edgeOn?'Turn the card edge-on. This reference trial models a missing return; actual echoes depend on the room, target and sensor.':'Turn the broad card face toward the transducers, then measure again.'};
}
export function classroomMeasure(s:ClassroomWorkshop,noEcho=false):ClassroomWorkshop{
 const guard=blocked(s,'range');if(guard)return guard;
 return{...s,paused:false,motion:{kind:'measure',distance:s.targetCm,noEcho:noEcho||s.targetEdgeOn,startUs:s.clockUs,durationUs:3000000},notice:'Send a 10 µs trigger and measure the return pulse. The visible sound marker is deliberately slowed; it is not sound-speed motion.'};
}
export function classroomRoute(s:ClassroomWorkshop,command:ClassroomCommand):ClassroomWorkshop{
 if(!['left','right','forward'].includes(command))throw new RangeError('Unknown route command');
 const guard=blocked(s,'route');if(guard)return guard;
 const to={...s.rover};
 if(command==='left')to.direction=(to.direction+3)%4;
 else if(command==='right')to.direction=(to.direction+1)%4;
 else{const[dc,dr]=[[1,0],[0,1],[-1,0],[0,-1]][to.direction];to.col+=dc;to.row+=dr;
 if(to.col<0||to.col>3||to.row<0||to.row>2||(to.row===0&&to.col===1))return{...s,notice:'Blocked command: the chassis stays in its current cell. Turn before moving forward.'};}
 return{...s,paused:false,motion:{kind:'route',command,from:{...s.rover},to,startRoll:s.wheelRoll,startUs:s.clockUs,durationUs:1000000},notice:'Manual placement: '+command+'. This chassis has no connected battery or motor controller.'};
}
export const classroomPause=(s:ClassroomWorkshop):ClassroomWorkshop=>s.motion?{...s,paused:!s.paused}:s;
export function classroomCancel(s:ClassroomWorkshop):ClassroomWorkshop{
 return s.motion?{...s,motion:null,paused:false,notice:'Movement stopped. Unfinished placements and observations were not recorded.'}:s;
}
export function classroomAdvance(s:ClassroomWorkshop,ms:number):ClassroomWorkshop{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid classroom animation interval');
 if(s.paused||!s.motion)return s;
 const clockUs=s.clockUs+ms*1000,op=s.motion;
 if(!op||clockUs+1e-6<op.startUs+op.durationUs)return{...s,clockUs};
 const next={...s,clockUs,motion:null,paused:false};
 if(op.kind==='assemble'){const step=classAssemblySteps.find(p=>p.id===op.id)!;return{...next,assembled:[...s.assembled,op.id],notice:'Fitted: '+step.label+'. '+step.why};}
 if(op.kind==='usb')return{...next,powered:[...s.powered,op.station],notice:'Prepared USB supply connected to the '+op.station+' Uno. Its reference sketch can now run.'};
 if(op.kind==='mount')return{...next,fitted:[...s.fitted,op.station],notice:'Prepared '+op.station+' station placed. Inspect its actual components.'};
 if(op.kind==='switch')return{...next,closed:op.closed,seenSwitch:s.seenSwitch.includes(op.closed)?s.seenSwitch:[...s.seenSwitch,op.closed],notice:op.closed?'Contact closed → D2 LOW → D9 HIGH → LED on.':'Contact open → pull-up makes D2 HIGH → D9 LOW → LED off.'};
 if(op.kind==='target-facing')return{...next,targetEdgeOn:op.edgeOn,notice:op.edgeOn?'Card edge-on: take a new reading to observe the reference timeout. No new reading has been recorded yet.':'Card faces the sensor again. Take a new reading to check recovery.'};
 if(op.kind==='target')return{...next,targetCm:op.cm,notice:'Target aligned at '+op.cm+' cm. Now take a reading; moving the target alone does not record one.'};
 if(op.kind==='measure'){const r=classroomRangeReading(op.distance,op.noEcho);return{...next,readings:[...s.readings,r].slice(-20),seenRanges:r.pulseUs>0&&!s.seenRanges.includes(op.distance)?[...s.seenRanges,op.distance]:s.seenRanges,notice:r.display+' · '+(r.pulseUs?r.pulseUs+' µs return pulse. The distance is half the round trip.':'Timeout produced no distance; it did not mean zero centimetres.')};}
 return{...next,rover:op.to,routeCompleted:s.routeCompleted||(op.to.row===2&&op.to.col===3),wheelRoll:op.startRoll+(op.command==='forward'?120/18.9:0),commands:[...s.commands,op.command],notice:op.to.row===2&&op.to.col===3?'Goal reached by manual commands. Explain why the blocked cell was avoided.':'Chassis placed at row '+(op.to.row+1)+', column '+(op.to.col+1)+'.'};
}
export function classroomEvidence(s:ClassroomWorkshop){return{switch:s.seenSwitch.includes(true)&&s.seenSwitch.includes(false),range:[25,60].every(cm=>s.seenRanges.includes(cm)),route:s.routeCompleted};}

export type ClassroomNotes=Record<ClassroomStation,{prediction:string;explanation:string}>;
export const classroomNotesInitial=():ClassroomNotes=>({switch:{prediction:'',explanation:''},range:{prediction:'',explanation:''},route:{prediction:'',explanation:''}});
export function classroomReport(s:ClassroomWorkshop,notes:ClassroomNotes){return{
 format:'atlas-classroom-observations-v1',
 scope:'Local classroom reference activity. These records describe browser actions and learner notes, not a certified laboratory or graded assessment.',
 completed:classroomEvidence(s),
 assembly:{completedSteps:[...s.assembled],switchReady:classAssemblyReady(s,'switch'),rangeReady:classAssemblyReady(s,'range')},
 observations:{targetEdgeOn:s.targetEdgeOn,switchStates:[...s.seenSwitch],successfulDistancesCm:[...s.seenRanges],recentRangeReadings:s.readings.map(r=>({...r})),routeCommands:[...s.commands],routeGoalReached:s.routeCompleted,currentRoute:{...s.rover}},
 notes:Object.fromEntries(classroomStations.map(id=>[id,{...notes[id]}]))
};}
