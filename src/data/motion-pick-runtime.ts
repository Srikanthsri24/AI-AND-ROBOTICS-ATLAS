import {motionPickBoot,motionPickLoop,type MotionPickController,type MotionPickInput} from './motion-pick-controller';

export type MotionPickFrame={atUs:number;state:MotionPickController};
/** Wall-clock bridge for the workshop. The sketch remains the authority for
 * decisions. Echo/bus waits finish before output writes; the trailing delay
 * holds those outputs. Rendering frequency never determines servo steps.
 * Startup/calibration must already have completed before creating this bridge. */
export class MotionPickRuntime {
  state:MotionPickController;
  private pending:MotionPickFrame|null=null;
  private nextStartUs:number;
  private lastAdvanceUs:number;
  constructor(boot:MotionPickController=motionPickBoot()){
    this.state=boot;
    this.nextStartUs=boot.nowUs;
    this.lastAdvanceUs=boot.nowUs;
  }
  /** Supply the scene inputs at each source-loop start, not once per frame.
   * A hidden tab should pause its scene clock instead of dropping source loops.
   * Returned events are new writes only; state retains the last applied result. */
  advance(toUs:number,inputAt:(startUs:number,state:MotionPickController)=>MotionPickInput,onWrite?:(frame:MotionPickFrame)=>void):MotionPickFrame[]{
    if(!Number.isSafeInteger(toUs)||toUs<this.lastAdvanceUs)throw new RangeError('Advance the workshop clock monotonically');
    const events:MotionPickFrame[]=[];
    while(true){
      if(this.pending){
        if(this.pending.atUs>toUs)break;
        this.state=this.pending.state;
        onWrite?.(this.pending);
        events.push(this.pending);
        this.pending=null;
      }
      if(this.nextStartUs>toUs)break;
      const result=motionPickLoop(this.state,inputAt(this.nextStartUs,this.state),this.nextStartUs);
      this.nextStartUs=result.nowUs;
      this.pending={atUs:result.nowUs-18000,state:result};
    }
    this.lastAdvanceUs=toUs;
    return events;
  }
}
