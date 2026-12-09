import {lineOpticalSites,linePointOnTape,type LineRobotPose,type LineTapeBand} from './line-workshop-plant';
export type LineReferenceSide='light'|'dark';
export type LineReferenceCards={lightX:number;darkX:number};
export const lineReferenceCardDimensions={width:64,length:40,thickness:.2,blackWidth:32,blackLength:20,parking:85} as const;
export const lineReferenceCardsInitial=():LineReferenceCards=>({lightX:-85,darkX:85});
/** Both the rendered swatch and the sampler consume this same quadrilateral.
 * Coordinates follow the calibration station pose, not the moving rover's
 * later driving pose. Sliding the physical card changes the sampled field. */
export function lineReferencePolygon(station:LineRobotPose,slide:number,width:number,length:number):LineTapeBand{
 if([station.x,station.z,station.heading,slide,width,length].some(n=>!Number.isFinite(n))||width<=0||length<=0)throw new RangeError('Invalid reference-card placement.');
 const sites=lineOpticalSites(station),cx=sites[1].x+slide*Math.cos(station.heading),cz=sites[1].z-slide*Math.sin(station.heading),cos=Math.cos(station.heading),sin=Math.sin(station.heading);
 const corners=[[-width/2,-length/2],[width/2,-length/2],[width/2,length/2],[-width/2,length/2]].map(([x,z])=>[cx+x*cos+z*sin,cz-x*sin+z*cos]as[number,number]);
 return{from:Math.min(...corners.map(p=>p[1])),to:Math.max(...corners.map(p=>p[1])),corners:corners as LineTapeBand['corners']};
}
export function lineReferenceDarkBands(station:LineRobotPose,cards:LineReferenceCards){const d=lineReferenceCardDimensions;return[lineReferencePolygon(station,cards.darkX,d.blackWidth,d.blackLength)];}
/** Capture admission follows the actual card/spot footprints. In particular a
 * correct ADC value from the white floor alone does not count as placing the
 * reference sheet. Never use a selected tab as the optical-surface truth. */
export function lineReferenceUnderAllEyes(side:LineReferenceSide,station:LineRobotPose,rover:LineRobotPose,cards:LineReferenceCards,gap=4.8){
 if(!Number.isFinite(gap)||gap<0)throw new RangeError('Invalid sensor gap.');
 if(Math.abs(cards.lightX-cards.darkX)<lineReferenceCardDimensions.width+.5)return false;
 const d=lineReferenceCardDimensions,slide=side==='light'?cards.lightX:cards.darkX,band=lineReferencePolygon(station,slide,side==='dark'?d.blackWidth:d.width,side==='dark'?d.blackLength:d.length),spot=1.6+.16*Math.abs(gap-5),sin=Math.sin(rover.heading),cos=Math.cos(rover.heading);
 const samples=Array.from({length:7},(_,i)=>(i/6-.5)*2);return lineOpticalSites(rover).every(site=>samples.every(u=>samples.every(v=>{const x=site.x+u*spot*cos+v*spot*sin,z=site.z-u*spot*sin+v*spot*cos;return linePointOnTape(x,z,[band])&&(side==='dark'||!linePointOnTape(x,z,lineReferenceDarkBands(station,cards)));})));
}

/** Withdraw the other physical sheet before sliding this one under the nose.
 * Clamped frame travel preserves an observable animation after tab suspension. */
export function lineReferenceAdvance(cards:LineReferenceCards,target:LineReferenceSide,dt:number):LineReferenceCards{
 if(!Number.isFinite(dt)||dt<0||[cards.lightX,cards.darkX].some(n=>!Number.isFinite(n))||cards.lightX< -85||cards.lightX>0||cards.darkX<0||cards.darkX>85||Math.abs(cards.lightX-cards.darkX)<64.5)throw new RangeError('Invalid reference-card animation state.');
 const move=(from:number,to:number)=>from+Math.sign(to-from)*Math.min(Math.abs(to-from),42.5*Math.min(dt,.1));
 if(target==='light')return cards.darkX<85?{...cards,darkX:move(cards.darkX,85)}:{...cards,lightX:move(cards.lightX,0)};
 return cards.lightX> -85?{...cards,lightX:move(cards.lightX,-85)}:{...cards,darkX:move(cards.darkX,0)};
}
