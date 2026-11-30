/** Authored two-way stand handoff, in the existing millimetre fixture frame. */
export const gestureTransferDimensions={raisedY:20,clearY:60,homeX:95,parkedX:-85,standTop:58.5,stageMs:1200};
export type GestureTransferPhase='raised'|'lift-off'|'remove-stand'|'lower-to-surface'|'surface'|'lift-back'|'replace-stand'|'lower-to-stand';
export interface GestureTransfer {phase:GestureTransferPhase;elapsedMs:number}
export interface GestureTransferGates {usb:boolean;aa:boolean;enable:boolean;clampsOpen:boolean;assembly:boolean;level:boolean;leftRate:number;rightRate:number}
export const gestureTransferInitial=():GestureTransfer=>({phase:'raised',elapsedMs:0});
export const gestureTransferBusy=(s:GestureTransfer)=>s.phase!=='raised'&&s.phase!=='surface';
export function gestureTransferAllowed(g:GestureTransferGates){return !g.usb&&!g.aa&&!g.enable&&!g.clampsOpen&&!g.assembly&&g.level&&Number.isFinite(g.leftRate)&&Number.isFinite(g.rightRate)&&Math.abs(g.leftRate)<.01&&Math.abs(g.rightRate)<.01;}
export function gestureTransferStart(s:GestureTransfer,g:GestureTransferGates):GestureTransfer {return gestureTransferAllowed(g)&&!gestureTransferBusy(s)?{phase:s.phase==='raised'?'lift-off':'lift-back',elapsedMs:0}:s;}
const next:Partial<Record<GestureTransferPhase,GestureTransferPhase>>={'lift-off':'remove-stand','remove-stand':'lower-to-surface','lower-to-surface':'surface','lift-back':'replace-stand','replace-stand':'lower-to-stand','lower-to-stand':'raised'};
export function gestureTransferAdvance(s:GestureTransfer,ms:number):GestureTransfer {
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Transfer time must be finite and non-negative');
 let phase=s.phase,elapsedMs=s.elapsedMs+ms;if(!gestureTransferBusy(s))return s;
 while(elapsedMs>=gestureTransferDimensions.stageMs){elapsedMs-=gestureTransferDimensions.stageMs;phase=next[phase]!;if(phase==='surface'||phase==='raised')return{phase,elapsedMs:0};}return{phase,elapsedMs};
}
export function gestureTransferPose(s:GestureTransfer){
 const d=gestureTransferDimensions,t=Math.min(1,Math.max(0,s.elapsedMs/d.stageMs)),p=t*t*(3-2*t),mix=(a:number,b:number)=>a+(b-a)*p;
 switch(s.phase){case'raised':return{carY:d.raisedY,standX:d.homeX};case'lift-off':return{carY:mix(d.raisedY,d.clearY),standX:d.homeX};case'remove-stand':return{carY:d.clearY,standX:mix(d.homeX,d.parkedX)};case'lower-to-surface':return{carY:mix(d.clearY,0),standX:d.parkedX};case'surface':return{carY:0,standX:d.parkedX};case'lift-back':return{carY:mix(0,d.clearY),standX:d.parkedX};case'replace-stand':return{carY:d.clearY,standX:mix(d.parkedX,d.homeX)};case'lower-to-stand':return{carY:mix(d.clearY,d.raisedY),standX:d.homeX};}
}
export const gestureTransferInstructions:Record<GestureTransferPhase,string>={raised:'Level the pad, release Enable, switch both supplies off and wait for wheel coast to finish. The rover is supported with its wheels raised.','lift-off':'Lift the complete rover vertically until all tyres clear the top of the stand. The connected tether keeps its prepared length.','remove-stand':'Keep the rover lifted. Slide the support sideways only after the lowest tyre clears its top.','lower-to-surface':'The support is parked clear. Lower the rover until the tyres and caster touch the test surface.',surface:'The rover rests on the tabletop test surface. Driving is not enabled in this private transfer preview; the working travel demonstration is still pending.','lift-back':'With supplies still off, lift the rover until its tyres clear the support height.','replace-stand':'Keep the rover lifted while sliding the support back beneath the chassis.','lower-to-stand':'Lower the chassis onto the support pad. The tyres remain clear of the surface for raised-wheel checks.'};
