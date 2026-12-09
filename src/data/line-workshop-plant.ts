import {lineChassis} from './line-chassis-layout';
import {lineQtrOptics,lineQtrLayout} from './line-qtr-layout';
import type {LineChannels} from './line-workshop-controller';

/** Teaching plant, mm/s/radians. Dimensions follow this robot's real modeled
 * contact/optical positions. Motor response and ADC reflectance are authored
 * approximations, not measured manufacturer response or tyre-force physics. */
export type LineRobotPose={x:number;z:number;heading:number};
export type LineTrackPoint=[number,number];
export type LineTapeBand={from:number;to:number;corners:[LineTrackPoint,LineTrackPoint,LineTrackPoint,LineTrackPoint]};
export type LineTrack={length:number;width:number;amplitude:number;wavelength:number;leadIn:number;gap:[number,number]|null};
export const lineTrackDefault=():LineTrack=>({length:2000,width:15,amplitude:55,wavelength:900,leadIn:320,gap:null});
export const lineRobotStart=():LineRobotPose=>({x:0,z:100,heading:0});
export const lineNominalLight:LineChannels=[180,170,190],lineNominalDark:LineChannels=[860,850,870];
export const lineDriveParameters={radius:lineChassis.wheelRadius,track:lineChassis.wheelX*2,maxRpm:200,driveTau:.10,coastTau:.18} as const;
function finite(...values:number[]){if(values.some(n=>!Number.isFinite(n)))throw new RangeError('Use finite physical inputs.');}
export function lineTrackCentre(z:number,track:LineTrack){
 const a=Math.max(0,z-track.leadIn),ramp=Math.min(1,a/180),smooth=ramp*ramp*(3-2*ramp);
 return track.amplitude*Math.sin(2*Math.PI*a/track.wavelength)*smooth;
}
/** Exports ribbon polygons for the future rendered course. The sensor sampler
 * already uses these exact polygons; a renderer must reuse them. Gap boundaries
 * are actual stations, so the absent band has real geometric extent. */
export function lineTapeBands(track:LineTrack):LineTapeBand[]{
 finite(track.length,track.width,track.amplitude,track.wavelength,track.leadIn);
 if(track.length<=0||track.width<=0||track.wavelength<=0||track.leadIn<0)throw new RangeError('Invalid track dimensions.');
 if(track.gap&&(track.gap.length!==2||track.gap.some(n=>!Number.isFinite(n))||track.gap[0]<0||track.gap[1]<=track.gap[0]||track.gap[1]>track.length))throw new RangeError('Gap must lie within the track.');
 const stations=[...new Set([0,track.length,...Array.from({length:Math.ceil(track.length/20)},(_,i)=>Math.min(track.length,i*20)),...(track.gap??[])])].sort((a,b)=>a-b);
 const edges=(z:number):[LineTrackPoint,LineTrackPoint]=>{const x=lineTrackCentre(z,track),slope=(lineTrackCentre(z+.01,track)-lineTrackCentre(z-.01,track))/.02,scale=track.width/(2*Math.hypot(1,slope));return[[x-scale,z+slope*scale],[x+scale,z-slope*scale]];};
 return stations.slice(1).flatMap((z,i)=>{const from=stations[i];if(track.gap&&from>=track.gap[0]&&z<=track.gap[1])return[];const[a,b]=edges(from),[d,c]=edges(z);return[{from,to:z,corners:[a,b,c,d]as LineTapeBand['corners']}];});
}
function triangle(p:LineTrackPoint,a:LineTrackPoint,b:LineTrackPoint,c:LineTrackPoint){const side=(u:LineTrackPoint,v:LineTrackPoint)=>(v[0]-u[0])*(p[1]-u[1])-(v[1]-u[1])*(p[0]-u[0]),s=[side(a,b),side(b,c),side(c,a)];return !s.some(n=>n<-1e-8)||!s.some(n=>n>1e-8);}
export function linePointOnTape(x:number,z:number,bands:readonly LineTapeBand[]){
 finite(x,z);const point:LineTrackPoint=[x,z];return bands.some(b=>{const[a,c,d,e]=b.corners;if(x<Math.min(a[0],c[0],d[0],e[0])-1e-8||x>Math.max(a[0],c[0],d[0],e[0])+1e-8||z<Math.min(a[1],c[1],d[1],e[1])-1e-8||z>Math.max(a[1],c[1],d[1],e[1])+1e-8)return false;return triangle(point,a,c,d)||triangle(point,a,d,e);});
}
export function lineOpticalSites(pose:LineRobotPose){
 finite(pose.x,pose.z,pose.heading);const sin=Math.sin(pose.heading),cos=Math.cos(pose.heading);
 return lineQtrOptics.map(p=>{const x=p.x,z=lineChassis.sensor[2]+p.y;return{channel:p.channel,x:pose.x+x*cos+z*sin,z:pose.z-x*sin+z*cos};});
}
export type LineOpticalField={bands:readonly LineTapeBand[];surface:'track'|'light-swatch'|'dark-swatch';gapMm?:number;emitters?:boolean};
export function lineOpticalAdc(pose:LineRobotPose,field:LineOpticalField):LineChannels{
 const gap=field.gapMm??lineQtrLayout.optimalOpticalGap;finite(gap);if(gap<0)throw new RangeError('Sensor gap cannot be negative.');
 // Higher gaps reduce useful reflected-light contrast; this is an explicit
 // authored approximation. A 7×7 optical spot averages the actual tape field.
 const contrast=field.emitters===false?0:Math.exp(-Math.max(0,gap-5)/6),spot=1.6+.16*Math.abs(gap-5),sin=Math.sin(pose.heading),cos=Math.cos(pose.heading);
 return lineOpticalSites(pose).map((site,i)=>{let black=0;for(let u=0;u<7;u++)for(let v=0;v<7;v++){const dx=(u/6-.5)*spot*2,dz=(v/6-.5)*spot*2,x=site.x+dx*cos+dz*sin,z=site.z-dx*sin+dz*cos;black+=field.surface==='dark-swatch'?1:field.surface==='light-swatch'?0:Number(linePointOnTape(x,z,field.bands));}black/=49;return Math.max(0,Math.min(1023,Math.round(lineNominalDark[i]-(lineNominalDark[i]-lineNominalLight[i])*(1-black)*contrast)));})as LineChannels;
}
export type LineDriveState={pose:LineRobotPose;velocity:[number,number];wheelAngles:[number,number];distance:[number,number]};
export const lineDriveInitial=(pose=lineRobotStart()):LineDriveState=>({pose:{...pose},velocity:[0,0],wheelAngles:[0,0],distance:[0,0]});
/** Differential-drive motion in the model's +Z-forward, +X-right frame.
 * Returns the body arc and tyre angles from the same integrated wheel travel.
 * STBY/VM off removes drive torque; it does not instantly erase momentum. */
export function lineDriveAdvance(s:LineDriveState,pwm:[number,number],enabled:boolean,seconds:number,voltage=6,polarity:[number,number]=[1,1]):LineDriveState{
 finite(seconds,voltage,...pwm,...polarity,...s.velocity,...s.wheelAngles,...s.distance,s.pose.x,s.pose.z,s.pose.heading);
 if(seconds<0||seconds>.1||voltage<0||voltage>6.6||pwm.some(n=>n<0||n>255)||polarity.some(n=>n!==1&&n!==-1))throw new RangeError('Invalid drive command or integration interval.');
 if(seconds===0)return s;
 const d=lineDriveParameters,tau=enabled&&voltage>0?d.driveTau:d.coastTau,decay=Math.exp(-seconds/tau),maxSpeed=2*Math.PI*d.radius*d.maxRpm/60;
 const target=pwm.map((p,i)=>enabled?maxSpeed*p/255*voltage/6*polarity[i]:0),velocity=target.map((v,i)=>v+(s.velocity[i]-v)*decay)as[number,number],travel=target.map((v,i)=>v*seconds+(s.velocity[i]-v)*tau*(1-decay)),angle=(travel[0]-travel[1])/d.track,heading=s.pose.heading+angle,mid=s.pose.heading+angle/2,body=(travel[0]+travel[1])/2,sinc=Math.abs(angle)<1e-8?1:Math.sin(angle/2)/(angle/2);
 return{pose:{x:s.pose.x+body*sinc*Math.sin(mid),z:s.pose.z+body*sinc*Math.cos(mid),heading},velocity,wheelAngles:s.wheelAngles.map((a,i)=>a+travel[i]/d.radius)as[number,number],distance:s.distance.map((v,i)=>v+travel[i])as[number,number]};
}

export type LineOpticalSurface={band:LineTapeBand;height:number;dark:boolean};
/** Flat-surface reflectance from the highest actual visible sheet at each
 * optical spot sample. Unknown/uncovered/intersecting geometry stays unknown. */
export function lineOpticalSurfaceAdc(sites:readonly{x:number;z:number;faceY:number}[],surfaces:readonly LineOpticalSurface[],heading=0,emitters=true):LineChannels|null{
 if(sites.length!==3)throw new RangeError('Three actual optical sites required');
 finite(heading,...sites.flatMap(p=>[p.x,p.z,p.faceY]),...surfaces.map(p=>p.height));
 const top=(x:number,z:number)=>surfaces.filter(s=>linePointOnTape(x,z,[s.band])).sort((a,b)=>b.height-a.height)[0];
 return lineSampleSurfaceAdc(sites,top,heading,emitters);
}
function lineSampleSurfaceAdc(sites:readonly{x:number;z:number;faceY:number}[],top:(x:number,z:number)=>LineOpticalSurface|undefined,heading:number,emitters:boolean):LineChannels|null{
 const sin=Math.sin(heading),cos=Math.cos(heading),out:number[]=[];
 for(const[i,site]of sites.entries()){
  const centre=top(site.x,site.z);if(!centre||centre.height>site.faceY)return null;
  const gap=site.faceY-centre.height,spot=1.6+.16*Math.abs(gap-5);let total=0;
  for(let u=0;u<7;u++)for(let v=0;v<7;v++){
   const dx=(u/6-.5)*spot*2,dz=(v/6-.5)*spot*2,surface=top(site.x+dx*cos+dz*sin,site.z-dx*sin+dz*cos);
   if(!surface||surface.height>site.faceY)return null;
   const contrast=emitters?Math.exp(-Math.max(0,site.faceY-surface.height-5)/6):0;
   total+=lineNominalDark[i]-(surface.dark?0:(lineNominalDark[i]-lineNominalLight[i])*contrast);
  }
  out.push(Math.max(0,Math.min(1023,Math.round(total/49))));
 }
 return out as LineChannels;
}

/** Static field index derived from observed polygons, rebuilt after a real
 * course edit. Sampling never walks every segment at every ADC conversion. */
export function lineIndexedOpticalField(surfaces:readonly LineOpticalSurface[]){const buckets=new Map<number,LineOpticalSurface[]>();for(const s of surfaces){const low=Math.floor(Math.min(...s.band.corners.map(p=>p[1]))/40),high=Math.floor(Math.max(...s.band.corners.map(p=>p[1]))/40);if(!Number.isFinite(low)||!Number.isFinite(high)||high-low>10000)throw new RangeError('Invalid optical field span');for(let k=low;k<=high;k++){if(!buckets.has(k))buckets.set(k,[]);buckets.get(k)!.push(s);}}return(sites:readonly{x:number;z:number;faceY:number}[],heading=0)=>{if(sites.length!==3||sites.some(s=>![s.x,s.z,s.faceY].every(Number.isFinite))||!Number.isFinite(heading))return null;const top=(x:number,z:number)=>{let best:LineOpticalSurface|undefined;for(const s of buckets.get(Math.floor(z/40))??[])if((!best||s.height>best.height)&&linePointOnTape(x,z,[s.band]))best=s;return best;};return lineSampleSurfaceAdc(sites,top,heading,true);};}
