import {Shape,Path} from 'three';
import {raServo,raServoMounts} from './rover-arm-servo';
/** Only the two outboard tabs: a full overlapping flange duplicates the case's
 * front/back faces and causes z-fighting. Inner edges meet the housing boundary. */
export function raServoEarProfiles(){
 return([-1,1] as const).map(side=>{
  const inner=raServo.bodyCentreX+side*raServo.length/2,outer=raServo.bodyCentreX+side*raServo.earSpan/2,half=raServo.width/2,r=1,s=new Shape();
  s.moveTo(inner,-half);s.lineTo(outer-side*r,-half);s.quadraticCurveTo(outer,-half,outer,-half+r);s.lineTo(outer,half-r);s.quadraticCurveTo(outer,half,outer-side*r,half);s.lineTo(inner,half);s.closePath();
  for(const[x,,z]of raServoMounts.filter(p=>(p[0]-raServo.bodyCentreX)*side>0)){
   const w=raServo.slotLength,h=raServo.slotWidth,corner=h/2,left=x-w/2,bottom=-z-h/2,hole=new Path();
   hole.moveTo(left+corner,bottom);hole.lineTo(left+w-corner,bottom);hole.quadraticCurveTo(left+w,bottom,left+w,bottom+corner);hole.lineTo(left+w,bottom+h-corner);hole.quadraticCurveTo(left+w,bottom+h,left+w-corner,bottom+h);hole.lineTo(left+corner,bottom+h);hole.quadraticCurveTo(left,bottom+h,left,bottom+h-corner);hole.lineTo(left,bottom+corner);hole.quadraticCurveTo(left,bottom,left+corner,bottom);hole.closePath();s.holes.push(hole);
  }
  return s;
 });
}
