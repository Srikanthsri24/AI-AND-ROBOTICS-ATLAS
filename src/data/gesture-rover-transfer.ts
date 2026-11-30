/** Authored two-way stand handoff, in the existing millimetre fixture frame. */
export const gestureTransferDimensions={raisedY:20,clearY:60,homeX:95,parkedX:-85,standTop:58.5,stageMs:1200};
export type GestureTransferPhase='raised'|'lift-off'|'remove-stand'|'lower-to-surface'|'surface'|'lift-to-align'|'align-back'|'lift-back'|'replace-stand'|'lower-to-stand';
export interface GestureTransfer {phase:GestureTransferPhase;elapsedMs:number;origin?:{x:number;z:number;yaw:number};reposition?:boolean}
export interface GestureTransferGates {usb:boolean;aa:boolean;enable:boolean;clampsOpen:boolean;assembly:boolean;level:boolean;leftRate:number;rightRate:number}
export const gestureTransferInitial=():GestureTransfer=>({phase:'raised',elapsedMs:0});
export const gestureTransferBusy=(s:GestureTransfer)=>s.phase!=='raised'&&s.phase!=='surface';
export function gestureTransferAllowed(g:GestureTransferGates){return !g.usb&&!g.aa&&!g.enable&&!g.clampsOpen&&!g.assembly&&g.level&&Number.isFinite(g.leftRate)&&Number.isFinite(g.rightRate)&&Math.abs(g.leftRate)<.01&&Math.abs(g.rightRate)<.01;}
export function gestureTransferStart(s:GestureTransfer,g:GestureTransferGates,origin={x:95,z:0,yaw:0}):GestureTransfer {
 if(!gestureTransferAllowed(g)||gestureTransferBusy(s))return s;
 if(s.phase==='raised')return{...s,phase:'lift-off',elapsedMs:0,reposition:false};
 const reposition=Math.abs(origin.x-95)>.001||Math.abs(origin.z)>.001||Math.abs(origin.yaw)>.00001;
 return{...s,phase:reposition?'lift-to-align':'lift-back',elapsedMs:0,reposition,origin:reposition?{...origin}:s.origin};
}
const next:Partial<Record<GestureTransferPhase,GestureTransferPhase>>={'lift-off':'remove-stand','remove-stand':'lower-to-surface','lower-to-surface':'surface','lift-to-align':'align-back','align-back':'lift-back','lift-back':'replace-stand','replace-stand':'lower-to-stand','lower-to-stand':'raised'};
export function gestureTransferAdvance(s:GestureTransfer,ms:number):GestureTransfer {
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Transfer time must be finite and non-negative');
 let phase=s.phase,elapsedMs=s.elapsedMs+ms;if(!gestureTransferBusy(s))return s;
 while(elapsedMs>=gestureTransferDimensions.stageMs){elapsedMs-=gestureTransferDimensions.stageMs;phase=next[phase]!;if(phase==='surface'||phase==='raised')return{...s,phase,elapsedMs:0,...(phase==='raised'&&s.origin?{origin:{x:95,z:0,yaw:0},reposition:false}:{})};}return{...s,phase,elapsedMs};
}
export function gestureTransferPose(s:GestureTransfer){
 const d=gestureTransferDimensions,t=Math.min(1,Math.max(0,s.elapsedMs/d.stageMs)),p=t*t*(3-2*t),mix=(a:number,b:number)=>a+(b-a)*p;
 const origin=s.origin,aligned=origin?{carX:95,carZ:0,carYaw:0}:{},start=origin?{carX:origin.x,carZ:origin.z,carYaw:origin.yaw}:{};
 switch(s.phase){case'raised':return{...aligned,carY:d.raisedY,standX:d.homeX};case'lift-off':return{...aligned,carY:mix(d.raisedY,d.clearY),standX:d.homeX};case'remove-stand':return{...aligned,carY:d.clearY,standX:mix(d.homeX,d.parkedX)};case'lower-to-surface':return{...aligned,carY:mix(d.clearY,0),standX:d.parkedX};case'surface':return{...aligned,carY:0,standX:d.parkedX};case'lift-to-align':return{...start,carY:mix(0,d.raisedY),standX:d.parkedX};case'align-back':return{carX:mix(origin?.x??95,95),carZ:mix(origin?.z??0,0),carYaw:mix(origin?.yaw??0,0),carY:d.raisedY,standX:d.parkedX};case'lift-back':return{...aligned,carY:mix(s.reposition?d.raisedY:0,d.clearY),standX:d.parkedX};case'replace-stand':return{...aligned,carY:d.clearY,standX:mix(d.parkedX,d.homeX)};case'lower-to-stand':return{...aligned,carY:mix(d.clearY,d.raisedY),standX:d.homeX};}
}
export const gestureTransferInstructions:Record<GestureTransferPhase,string>={raised:'Level the pad, release Enable, switch both supplies off and wait for wheel coast to finish. The rover is supported with its wheels raised.','lift-off':'Lift the complete rover vertically until all tyres clear the top of the stand. The connected tether keeps its prepared length.','remove-stand':'Keep the rover lifted. Slide the support sideways only after the lowest tyre clears its top.','lower-to-surface':'The support is parked clear. Lower the rover until the tyres and caster touch the test surface.',surface:'The rover rests on the tabletop test surface. Choose a direction and run the short guided operator trial below.','lift-to-align':'Lift the rover just clear of the test surface before repositioning. Keep the tether slack.','align-back':'While holding the rover above the surface, align it with the stand position. This is an operator action, not wheel-driven steering.','lift-back':'With supplies still off, lift the rover until its tyres clear the support height.','replace-stand':'Keep the rover lifted while sliding the support back beneath the chassis.','lower-to-stand':'Lower the chassis onto the support pad. The tyres remain clear of the surface for raised-wheel checks.'};
