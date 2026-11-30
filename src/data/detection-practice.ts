import {detectionWorldInitial,type DetectionWorld} from './detection-bench-world';
import {detectionWorkshopGuide} from './detection-workshop-guide';
type Snapshot={world:DetectionWorld;step:number};
// Keep immutable controller state in this tab's module session. JSON would
// convert Infinity event deadlines to null and break the resumed scheduler.
const memory=new Map<boolean,Snapshot>();
export function detectionPracticeLoad(finishedDemo:boolean):Snapshot {
 return memory.get(finishedDemo)??{world:detectionWorldInitial(finishedDemo),step:finishedDemo?detectionWorkshopGuide.length-1:0};
}
export function detectionPracticeRemember(finishedDemo:boolean,world:DetectionWorld,step:number){
 if(!Number.isInteger(step)||step<0||step>=detectionWorkshopGuide.length)throw new RangeError('Invalid detection practice step');
 memory.set(finishedDemo,{world,step});
}
