import {Curve,Vector3,type CatmullRomCurve3} from 'three';
import type {CarPoint} from './bluetooth-car-layout';

export type ParkingFlexEnd={axis:CarPoint;withdrawal:number;direction:CarPoint;amplitude:number;windowMm:number};
/** A prepared cable bends only in its two free tails. The centre of the loom
 * retains its authored route. Falloff derivatives vanish at both ends, so the
 * physical connector exit direction is retained rather than acquiring a kink. */
export class ParkingCableFlex extends Curve<Vector3>{
  readonly lengthMm:number;
  constructor(readonly base:CatmullRomCurve3,readonly ends:readonly[ParkingFlexEnd,ParkingFlexEnd]){
    super();this.lengthMm=base.getLength();this.arcLengthDivisions=1024;
  }
  getPoint(t:number,target=new Vector3()){
    this.base.getPointAt(t,target);
    for(let end=0;end<2;end++){
      const p=this.ends[end],distance=(end?1-t:t)*this.lengthMm;
      if(distance>=p.windowMm)continue;
      const u=Math.max(0,distance/p.windowMm),falloff=1-u*u*(3-2*u),bow=Math.sin(Math.PI*u)**2;
      target.x+=p.axis[0]*p.withdrawal*falloff+p.direction[0]*p.amplitude*bow;
      target.y+=p.axis[1]*p.withdrawal*falloff+p.direction[1]*p.amplitude*bow;
      target.z+=p.axis[2]*p.withdrawal*falloff+p.direction[2]*p.amplitude*bow;
    }
    return target;
  }
}
