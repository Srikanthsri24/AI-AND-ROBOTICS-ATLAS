/** Authored classroom mechanism dimensions in millimetres, not a vendor CAD model. */
export const snakeMechanism = {
  linkLength:85,linkWidth:45,cardThickness:3,
  reinforcementLength:24,reinforcementThickness:3,
  centerPitch:96,shaftFromCenter:40,nextCenterFromShaft:56,
  benchFloor:-1.5,linkBottom:10,skidThickness:11.5,skidLength:18,skidWidth:30,
  servoCase:[23,23,12] as const,
  servoAxisHeight:38,hornRadius:4,hornReach:23,hornThickness:2,
  maxBendDegrees:18,
} as const;
export type SnakePlanPoint = readonly [number,number];
export type SnakeLinkPose = {center:SnakePlanPoint;heading:number;corners:SnakePlanPoint[]};
export function snakePlanOffset(origin:SnakePlanPoint,heading:number,along:number,across=0):SnakePlanPoint {
  const cos=Math.cos(heading),sin=Math.sin(heading);
  return [origin[0]+along*cos-across*sin,origin[1]+along*sin+across*cos];
}
/** Positive joint offset bends left in the top view. The head is supported, not translated. */
export function snakeLinkPoses(offsets:readonly number[]):SnakeLinkPose[] {
  if(offsets.length!==3||offsets.some(n=>!Number.isFinite(n)||Math.abs(n)>snakeMechanism.maxBendDegrees))throw new RangeError('Three joint offsets within ±18 degrees are required.');
  const poses:SnakeLinkPose[]=[];
  let center:SnakePlanPoint=[0,0],heading=0;
  for(let index=0;index<4;index++){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>snakePlanOffset(center,heading,x*snakeMechanism.linkLength/2,z*snakeMechanism.linkWidth/2));
    poses.push({center,heading,corners});
    if(index<3){const pivot=snakePlanOffset(center,heading,snakeMechanism.shaftFromCenter);heading+=offsets[index]*Math.PI/180;center=snakePlanOffset(pivot,heading,snakeMechanism.nextCenterFromShaft);}
  }
  return poses;
}
export function snakeJointPoses(offsets:readonly number[]) {
  const links=snakeLinkPoses(offsets);
  return links.slice(0,3).map((link,index)=>({
    pivot:snakePlanOffset(link.center,link.heading,snakeMechanism.shaftFromCenter),
    bodyHeading:link.heading,hornHeading:links[index+1].heading,
    // The rigid horn-to-card bridge reaches past the next link's leading edge.
    attachment:snakePlanOffset(links[index+1].center,links[index+1].heading,-snakeMechanism.linkLength/2+6),
    signalPin:[5,6,9][index],
  }));
}
