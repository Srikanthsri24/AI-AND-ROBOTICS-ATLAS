import {Quaternion,Vector3} from 'three';
import {gestureFrameFromAngles} from './gesture-rover-firmware';
/** Source-board silkscreen, not arbitrary Three.js Euler axes:
 * the Adafruit PCB's X arrow points toward decreasing Eagle Y (+scene Z),
 * Y toward increasing Eagle X (+scene X), and Z out of the board (+scene Y).
 * Board geometry uses mpuBoardPoint(x,y) = [x-12.7, height, 8.89-y]. */
export const gesturePadSensorAxes={X:[0,0,1],Y:[1,0,0],Z:[0,1,0]} as const;
/** Minimal-yaw authored pose consistent with the sketch's two atan2 ratios.
 * The measured acceleration in sensor coordinates must rotate into world up.
 * Use physical pose inputs, not fault-injected/zero-gravity sensor frames. */
export function gesturePadOrientation(pitch:number,roll:number):Quaternion {
 const frame=gestureFrameFromAngles(pitch,roll),measuredUp=new Vector3(frame.y,frame.z,frame.x).normalize();
 return new Quaternion().setFromUnitVectors(measuredUp,new Vector3(0,1,0));
}
