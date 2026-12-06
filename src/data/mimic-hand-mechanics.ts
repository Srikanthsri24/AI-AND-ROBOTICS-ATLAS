/** Millimetres. Modelled classroom card linkage, not human anatomy.
 * Hinges lie on the dorsal card face; pull guides run 3 mm below the axes. */
export type MimicPoint=[number,number,number];
export const mimicDigitGeometry=[
 {name:'Thumb',at:[-46,125,-10] as MimicPoint,yaw:.68,lengths:[28,25] as const,width:18},
 {name:'Index',at:[-30,125,-45] as MimicPoint,yaw:.04,lengths:[45,36] as const,width:17},
 {name:'Middle',at:[-9,125,-48] as MimicPoint,yaw:0,lengths:[50,41] as const,width:18},
 {name:'Ring',at:[13,125,-45] as MimicPoint,yaw:-.035,lengths:[47,37] as const,width:17},
 {name:'Little',at:[33,125,-37] as MimicPoint,yaw:-.08,lengths:[35,29] as const,width:15},
] as const;
export const mimicMechanics={cardThickness:2,tendonOffset:3,hornRadius:12,maxJoint:55*Math.PI/180,robotAt:[145,0,-45] as MimicPoint,servoZ:180,servoY:39.2,servoSpacing:38};
export const mimicServoX=(i:number)=>145+(i-2)*mimicMechanics.servoSpacing;
export const mimicServoCase={width:23,height:17.8,depth:12,y:22,mountWidth:35,flangeWidth:32};
const add=(a:MimicPoint,b:MimicPoint):MimicPoint=>a.map((v,i)=>v+b[i]) as MimicPoint;
export const mimicRotatePoint=(p:MimicPoint,angle:number):MimicPoint=>[p[0],p[1]*Math.cos(angle)-p[2]*Math.sin(angle),p[1]*Math.sin(angle)+p[2]*Math.cos(angle)];
const rotate=mimicRotatePoint;
function world(i:number,p:MimicPoint):MimicPoint{const d=mimicDigitGeometry[i],c=Math.cos(d.yaw),s=Math.sin(d.yaw);return add(mimicMechanics.robotAt,add(d.at,[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]));}
function length(points:readonly MimicPoint[]){let total=0;for(let i=1;i<points.length;i++)total+=Math.hypot(...points[i].map((v,k)=>v-points[i-1][k]));return total;}
export function mimicHorn(i:number,angle:number):MimicPoint{if(!mimicDigitGeometry[i]||!Number.isFinite(angle)||angle<90||angle>115)throw new RangeError('Use an actual configured servo angle');const t=(angle-90)*Math.PI/180;return[mimicServoX(i)+12*Math.cos(t),mimicMechanics.servoY,180+12*Math.sin(t)];}
export function mimicTendon(i:number,joint:number,angle:number){
 const d=mimicDigitGeometry[i];if(!d||!Number.isFinite(joint)||joint<0||joint>mimicMechanics.maxJoint)throw new RangeError('Invalid model joint');const first=(p:MimicPoint)=>rotate(p,-joint),second=(p:MimicPoint)=>first(add([0,0,-d.lengths[0]],rotate(p,-joint)));
 return[mimicHorn(i,angle),world(i,[0,-3,i===0?16:8]),world(i,first([0,-3,-6])),world(i,first([0,-3,-d.lengths[0]+6])),world(i,second([0,-3,-6])),world(i,second([0,-3,-d.lengths[1]+4]))];
}
export function mimicJointFromServo(i:number,angle:number){
 const rest=length(mimicTendon(i,0,90)),open=length(mimicTendon(i,0,angle));if(open<=rest)return{joint:0,travel:open-rest,residual:open-rest,slack:rest-open};
 let low=0,high=mimicMechanics.maxJoint;const limit=length(mimicTendon(i,high,angle));if(limit>rest)return{joint:high,travel:open-rest,residual:limit-rest,slack:0};
 for(let n=0;n<52;n++){const mid=(low+high)/2;if(length(mimicTendon(i,mid,angle))>rest)low=mid;else high=mid;}
 const joint=(low+high)/2;return{joint,travel:open-rest,residual:length(mimicTendon(i,joint,angle))-rest,slack:0};
}
export function mimicFingerPoints(i:number,joint:number){const d=mimicDigitGeometry[i],first=(p:MimicPoint)=>rotate(p,-joint);if(!d)throw new RangeError('Unknown digit');return{base:world(i,[0,0,0]),hinge:world(i,first([0,0,-d.lengths[0]])),tip:world(i,first(add([0,0,-d.lengths[0]],rotate([0,0,-d.lengths[1]],-joint))))};}
export function mimicReturnBand(i:number,joint:number){const d=mimicDigitGeometry[i],first=(p:MimicPoint)=>rotate(p,-joint),second=(p:MimicPoint)=>first(add([0,0,-d.lengths[0]],rotate(p,-joint)));return[world(i,[0,2,i===0?16:8]),world(i,[0,2,0]),world(i,first([0,2,-6])),world(i,first([0,2,-d.lengths[0]+6])),world(i,first([0,2,-d.lengths[0]])),world(i,second([0,2,-6])),world(i,second([0,2,-d.lengths[1]+4]))];}
export const mimicPolylineLength=length;
