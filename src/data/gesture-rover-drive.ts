/** No-slip teaching kinematics from the ACTUAL illustrated wheel phases.
 * Coordinates are millimetres; +Z is forward, positive yaw turns toward +X.
 * This is not a motor RPM prediction or a firmware navigation controller. */
export const gestureDriveDimensions={wheelRadius:32.5,track:190,axleZ:35};
export interface GestureDrivePose {x:number;z:number;yaw:number;leftPhase:number;rightPhase:number}
export const gestureDriveInitial=(leftPhase=0,rightPhase=0):GestureDrivePose=>({x:95,z:0,yaw:0,leftPhase,rightPhase});
const sinc=(x:number)=>Math.abs(x)<1e-5?1-x*x/6+x*x*x*x/120:Math.sin(x)/x;
export function gestureDriveFromPhases(s:GestureDrivePose,leftPhase:number,rightPhase:number,grounded:boolean):GestureDrivePose{
 if(!Number.isFinite(leftPhase)||!Number.isFinite(rightPhase))throw new RangeError('Wheel phases must be finite');
 if(!grounded)return{...s,leftPhase,rightPhase};
 const d=gestureDriveDimensions,dl=(leftPhase-s.leftPhase)*d.wheelRadius,dr=(rightPhase-s.rightPhase)*d.wheelRadius,angle=(dl-dr)/d.track,distance=(dl+dr)/2*sinc(angle/2),middle=s.yaw+angle/2,yaw=s.yaw+angle;
 // Integrate the axle centre, then recover the chassis origin. Pivoting about
 // the chassis origin would make the real axle slide sideways by 35 mm.
 const axleX=s.x+d.axleZ*Math.sin(s.yaw)+distance*Math.sin(middle),axleZ=s.z+d.axleZ*Math.cos(s.yaw)+distance*Math.cos(middle);
 return{x:axleX-d.axleZ*Math.sin(yaw),z:axleZ-d.axleZ*Math.cos(yaw),yaw,leftPhase,rightPhase};
}
export function gestureDrivePoint(p:[number,number],s:Pick<GestureDrivePose,'x'|'z'|'yaw'>):[number,number]{const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return[s.x+p[0]*c+p[1]*n,s.z-p[0]*n+p[1]*c];}
/** Geometric bounds for a separate, explicitly narrated operator trial.
 * The Arduino sketch does not contain tabletop or stand sensing. */
export function gestureDriveInsideTable(s:GestureDrivePose,margin=8){return[[-80,-110],[-80,110],[80,-110],[80,110]].every(p=>{const[x,z]=gestureDrivePoint(p as[number,number],s);return x>=-345+margin&&x<=265-margin&&z>=-345+margin&&z<=175-margin;});}
export function gestureDriveAboveStand(s:GestureDrivePose,margin=3){const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return[[-20,-30],[-20,30],[20,-30],[20,30]].every(([x,z])=>{const dx=95+x-s.x,dz=-10+z-s.z,lx=dx*c-dz*n,lz=dx*n+dz*c;return Math.abs(lx)<=80-margin&&Math.abs(lz)<=110-margin;});}
