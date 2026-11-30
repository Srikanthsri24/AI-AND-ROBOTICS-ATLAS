/** Shared microsecond grid for authored detection-bench motion. Comparing
 * integer ticks avoids leaving a completed animation at 0.9999999999999999. */
export function detectionClockStep(clockMs:number,ms:number){if(!Number.isFinite(clockMs)||clockMs<0||!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid detection motion clock');return(Math.round(clockMs*1000)+Math.round(ms*1000))/1000;}
export function detectionMotionFraction(clockMs:number,startMs:number,durationMs:number){if(!Number.isFinite(durationMs)||Math.round(durationMs*1000)<1)throw new RangeError('Invalid detection motion duration');return Math.max(0,Math.min(1,(Math.round(clockMs*1000)-Math.round(startMs*1000))/Math.round(durationMs*1000)));}
