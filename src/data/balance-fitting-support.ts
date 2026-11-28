import{balanceReleasePose}from'./balance-rig-release';import{balanceRigPose,balanceRigAssembly}from'./balance-support-rig';
/** Reuse the checked manual release path in reverse to stage the wired robot.
 * Nothing is powered or balancing during this transfer. */
export const balanceSupportStaging=[
 {id:'lift',label:'Lift the wired robot above the parked jig',why:'Keep both sources OFF and support the chassis by hand. Raise the complete wired robot vertically by 100 mm. The empty jig remains parked 400 mm to the side with both carriers fully open.'},
 {id:'jig',label:'Slide the open jig beneath the held robot',why:'Continue holding the robot at the raised height. Move the complete open jig under it. The tyres clear the tallest retracted clamp; do not lower the body while the jig is moving sideways.'},
]as const;
export function balanceFittingSupportPose(kind:string,index:number,progress:number){if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Invalid support staging progress');if(kind==='staging'){if(!Number.isInteger(index)||index<0||index>1)throw new RangeError('Invalid support staging step');return balanceReleasePose(8-index,1-progress);}if(kind==='support'){if(!Number.isInteger(index)||index<0||index>=balanceRigAssembly.length)throw new RangeError('Invalid support clamping step');if(index===0)return balanceReleasePose(6,1-progress);const p=balanceRigPose(index,progress);return{...p,rigStep:index,rigProgress:progress,jigX:0,heldByHand:true,sourcesOff:true};}return balanceReleasePose(8,1);}
