import {interlockRuntimeOutput,type InterlockRuntime,type InterlockPhysical} from './light-interlock-runtime';
export type InterlockWatchKind='blocked'|'complete'|'interruption';
export type InterlockWatch={kind:InterlockWatchKind;phase:'prepare'|'press'|'running'|'open'|'reclose'|'finish'|'done';since:number;started:number};
export const interlockWatchStart=(kind:InterlockWatchKind):InterlockWatch=>({kind,phase:'prepare',since:0,started:0});
export function interlockWatchIntent(w:InterlockWatch){return{pressed:['press','running','open','reclose'].includes(w.phase),lid:w.kind==='blocked'||w.phase==='open'?65:0};}
export function interlockWatchAdvance(w:InterlockWatch,r:InterlockRuntime,p:InterlockPhysical&{angle:number}):InterlockWatch{
 if(w.phase==='done'||!p.usb||p.usbBusy||!r.programmed||r.uploading||!r.controller)return w;
 const o=interlockRuntimeOutput(r,p),next=(phase:InterlockWatch['phase'])=>({...w,phase,since:r.elapsed});
 if(w.phase==='prepare'&&Math.abs(p.angle-(w.kind==='blocked'?65:0))<.01&&!r.controller.stablePressed&&!p.startLow&&!o.running)return next('press');
 if(w.phase==='press'){
  if(w.kind==='blocked'&&p.startLow&&r.controller.stablePressed&&!p.lidLow&&!o.running&&!o.command)return next('finish');
  if(w.kind!=='blocked'&&o.running&&o.lit)return{...next('running'),started:r.controller.cycleStartedAt};
 }
 if(w.phase==='running'){
  if(w.kind==='interruption'&&r.elapsed-w.started>=1500)return next('open');
  if(w.kind==='complete'&&!o.running&&r.elapsed-w.started>=8000&&r.controller.lines.at(-1)==='Cycle complete')return next('finish');
 }
 if(w.phase==='open'&&p.angle>=30&&!p.lidLow&&!o.running&&!o.command&&r.controller.lines.includes('Cycle interrupted'))return next('reclose');
 if(w.phase==='reclose'&&p.angle===0&&p.startLow&&!o.running&&!o.command&&r.elapsed-w.since>=300)return next('finish');
 if(w.phase==='finish'&&!p.startLow&&!r.controller.stablePressed)return next('done');return w;
}
export function interlockWatchExplanation(w:InterlockWatch){
 if(w.phase==='prepare')return w.kind==='blocked'?'Open the lid and release Start. The input must settle before this fresh attempt.':'Release Start and close the lid. The actual reed contact must ground D2 before starting.';
 if(w.phase==='press')return'Press the actual Start switch. Its input must stay stable for 35 ms.';
 if(w.phase==='running')return w.kind==='complete'?'The visible LED is lit. The eight-second timer runs without stopping the lid checks.':'The visible LED is lit. After a short interval, the lid will open while Start stays held.';
 if(w.phase==='open')return'Open the actual lid. The magnet moves away, D2 goes HIGH and the controller cuts the LED off.';
 if(w.phase==='reclose')return'Close the lid while Start remains held. The light must stay off: closing alone is not a fresh Start press.';
 if(w.phase==='finish')return'Release Start and record the observed input, command and light states.';
 return w.kind==='blocked'?'Start was blocked with the lid open. Close the lid, then make a fresh press to authorize a cycle.':w.kind==='complete'?'The full cycle finished and the LED switched off after eight seconds.':'Opening interrupted the cycle. Reclosing while Start was held did not restart it.';
}
