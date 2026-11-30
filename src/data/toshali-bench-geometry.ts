import{CatmullRomCurve3,Vector3}from'three';
export const toshaliCordLengthMm=260;
export function toshaliPlugZ(progress:number){
 if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Invalid keyboard insertion progress');
 return 88-18*progress;
}
/** Authored prepared lead, fixed in length; this is not a gravity/elasticity simulation. */
export function toshaliCordCurve(progress:number){
 const plugZ=toshaliPlugZ(progress);
 const route=(height:number)=>{const c=new CatmullRomCurve3([new Vector3(-310,44,41),new Vector3(-418,height,10),new Vector3(-365,height,-15),new Vector3(-300,43,-110+plugZ+24)]);c.arcLengthDivisions=400;return c;};
 let low=55,high=260;
 if(route(low).getLength()>toshaliCordLengthMm)throw new RangeError('Prepared cable is too short for this route');
 for(let i=0;i<26;i++){const mid=(low+high)/2;if(route(mid).getLength()<toshaliCordLengthMm)low=mid;else high=mid;}
 return route((low+high)/2);
}
