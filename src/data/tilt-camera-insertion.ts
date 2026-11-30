/** Authored micro-connector lesson: the ribbon stays in its socket plane and
 * withdraws 2 mm, fully clearing the mouth. Seat it before closing the bar.
 * Dimensions/hinge trajectory are teaching estimates, not connector CAD. */
const ease=(v:number)=>{const p=Math.max(0,Math.min(1,v));return p*p*(3-2*p)};
export function tiltCameraInsertion(progress:number,direction:'fit'|'remove'='fit'){if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Invalid camera insertion progress');const p=direction==='fit'?progress:1-progress;return{withdraw:2*(1-ease(p/.75)),latchOpen:1-ease((p-.75)/.25),connected:direction==='fit'?progress===1:false,stage:p<.75?'ribbon':'latch'};}
