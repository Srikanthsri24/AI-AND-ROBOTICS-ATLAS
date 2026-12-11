export type R82Upload = { phase: 'idle'|'verify'|'transfer'|'restart'|'done'|'failed'; elapsed: number; stored: boolean; message: string };
export const recycling82UploadDurations = { verify: 300, transfer: 900, restart: 300 } as const;
export const recycling82UploadRest = (): R82Upload => ({ phase:'idle', elapsed:0, stored:false, message:'Fit USB power/data and enable computer output before loading the teaching program.' });
export function recycling82UploadStart(powered:boolean,data:boolean):R82Upload {
  return powered&&data
    ? { phase:'verify',elapsed:0,stored:false,message:'Teaching upload: verify the supplied Arduino C++ source.' }
    : { phase:'failed',elapsed:0,stored:false,message:'Loading requires observed logic power and both USB data contacts. Repair the connection and retry.' };
}
/** Explicit static-frontend teaching sequence. This neither invokes a compiler
 * nor speaks USB/programs a physical board. The actual download is tested offline. */
export function recycling82UploadStep(previous:R82Upload,dt:number,powered:boolean,data:boolean):R82Upload {
  if(!Number.isFinite(dt)||dt<0)throw new RangeError('Invalid upload elapsed time.');
  if(['idle','done','failed'].includes(previous.phase))return previous;
  if(!powered||!data)return { phase:'failed',elapsed:0,stored:false,message:'Teaching transfer interrupted. Restore power/data contacts, then explicitly retry.' };
  const next={...previous,elapsed:previous.elapsed+dt};
  while(next.phase==='verify'||next.phase==='transfer'||next.phase==='restart') {
    const duration=recycling82UploadDurations[next.phase];if(next.elapsed<duration)break;
    next.elapsed-=duration;
    if(next.phase==='verify'){next.phase='transfer';next.message='Teaching upload: transfer through the fitted D− and D+ contacts.';}
    else if(next.phase==='transfer'){next.phase='restart';next.message='Teaching upload: restart the browser controller with the stored program.';}
    else return {phase:'done',elapsed:0,stored:true,message:'Matched teaching program stored in this browser. Use Arduino IDE and the downloaded files for a physical Uno.'};
  }
  return next;
}
export function recycling82UploadProgress(s:R82Upload) {
  return s.phase==='done'?1500:s.phase==='restart'?1200+s.elapsed:s.phase==='transfer'?300+s.elapsed:s.phase==='verify'?s.elapsed:0;
}
