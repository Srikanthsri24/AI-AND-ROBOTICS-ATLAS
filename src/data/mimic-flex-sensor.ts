import {mimicDigitGeometry,type MimicPoint} from './mimic-hand-mechanics';
/** Supplier-sized teaching representation; lead breakdown is illustrative.
 * https://www.adafruit.com/product/1070
 * https://cdn-shop.adafruit.com/datasheets/SpectraFlex2inch.pdf
 * The short-sensor PDF is a different drawing from the linked long-sensor PDF. */
export const mimicFlex={overall:77.57,body:73.66,active:55.37,width:6.41,thickness:.48,lead:3.91,pitch:2.54,radius:3.3,nominalOhms:25000};
export const mimicFlexReach=(i:number)=>Math.min(35,mimicDigitGeometry[i].lengths[0]-5);
export const mimicFlexAnchor=(i:number)=>mimicFlex.body-mimicFlexReach(i);
/** Inextensible centerline: a sliding distal sleeve accommodates the knuckle arc. */
export function mimicFlexPoint(i:number,bend:number,distance:number,across=0,offset=0):MimicPoint{
 if(!mimicDigitGeometry[i]||!Number.isFinite(bend)||bend<0||bend>1||!Number.isFinite(distance)||distance<0||distance>mimicFlex.body)throw new RangeError('Invalid flex strip pose');
 const angle=bend*.9,anchor=mimicFlexAnchor(i),t=distance-anchor,r=mimicFlex.radius;
 let phi=0,y=r,z=anchor-distance;
 if(t>0){phi=Math.min(angle,t/r);const straight=Math.max(0,t-r*angle);y=r*Math.cos(phi)-straight*Math.sin(phi);z=-r*Math.sin(phi)-straight*Math.cos(phi);}
 return[across,y+offset*Math.cos(phi),z-offset*Math.sin(phi)];
}
