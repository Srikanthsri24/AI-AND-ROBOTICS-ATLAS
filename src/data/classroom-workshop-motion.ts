import{classroomProgress,type ClassroomWorkshop}from'./classroom-workshop-runtime';
export function classroomTargetCm(s:ClassroomWorkshop){return s.motion?.kind==='target'?s.motion.from+(s.motion.cm-s.motion.from)*classroomProgress(s):s.targetCm;}
export function classroomButtonTravel(s:ClassroomWorkshop){const p=classroomProgress(s);return .7*(s.motion?.kind==='switch'?(s.motion.closed?p:1-p):s.closed?1:0);}
export function classroomRoverPose(s:ClassroomWorkshop){
 const m=s.motion,p=classroomProgress(s),from=m?.kind==='route'?m.from:s.rover,to=m?.kind==='route'?m.to:s.rover;
 const delta=m?.kind==='route'?(m.command==='left'?Math.PI/2:m.command==='right'?-Math.PI/2:0):0;
 return{x:(from.col+(to.col-from.col)*p-1.5)*120,z:(from.row+(to.row-from.row)*p-1)*120,yaw:-from.direction*Math.PI/2+delta*p,roll:m?.kind==='route'?m.startRoll+(m.command==='forward'?120*p/18.9:0):s.wheelRoll};
}
export function classroomPulse(s:ClassroomWorkshop){if(s.motion?.kind!=='measure')return null;const p=classroomProgress(s);if(p<.15||p>.85)return null;const t=(p-.15)/.7;return{distanceCm:s.motion.distance*(s.motion.noEcho?t:1-Math.abs(2*t-1)),returning:!s.motion.noEcho&&t>.5};}

export function classroomTargetYaw(s:ClassroomWorkshop){const op=s.motion;if(op?.kind!=='target-facing')return s.targetEdgeOn?Math.PI/2:0;const t=classroomProgress(s),e=t*t*(3-2*t);return op.from+((op.edgeOn?Math.PI/2:0)-op.from)*e;}
