const ease=(t:number)=>{const p=Math.max(0,Math.min(1,t));return p*p*(3-2*p)};
/** Prepared fixture lesson: slide the carrier vertically between padded jaws;
 * lower the IMU onto source-aligned sleeves before inserting upper screws and
 * raising lower washers/nuts. Fastener turns are illustrative, not thread physics. */
export function tiltMountAssembly(kind:'camera'|'imu',progress:number){if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Invalid mounting progress');if(kind==='camera')return{cameraLift:40*(1-ease(progress)),imuLift:0,screwLift:0,nutDrop:0,fixingsVisible:true,twist:0,stage:'seat-camera'};const retention=ease((progress-.45)/.55);return{cameraLift:0,imuLift:24*(1-ease(progress/.45)),screwLift:24*(1-retention),nutDrop:8*(1-retention),fixingsVisible:progress>=.45,twist:4*Math.PI*retention,stage:progress<.45?'seat-imu':'retain-imu'};}
