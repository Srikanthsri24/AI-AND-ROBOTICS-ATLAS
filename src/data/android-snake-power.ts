import {CatmullRomCurve3,Vector3} from 'three';
export const snakeBusPositions={groundZ:-140,powerZ:-130,bottom:8,top:9,left:-15,right:230} as const;
export const snakePowerClamps={
 positive:{x:0,z:snakeBusPositions.powerZ,side:1},
 negative:{x:-10,z:snakeBusPositions.groundZ,side:-1},
 reference:{x:10,z:snakeBusPositions.groundZ,side:-1},
} as const;
export type SnakePowerClamp=keyof typeof snakePowerClamps;
export function snakePowerClampJacket(name:SnakePowerClamp):[number,number,number]{const c=snakePowerClamps[name];return[c.x,10.2,c.z+c.side*6];}
export const snakeSourceOutputs={positive:[-56,18,-207],negative:[-74,18,-207]} as const;
export function snakeSourceFeed(name:'positive'|'negative'){
 const start=snakeSourceOutputs[name],end=snakePowerClampJacket(name);
 const points=name==='positive'?[start,[-56,18,-203],[-30,20,-198],[-22,20,-145],[-22,18,-118],[0,10.2,-120],end]:[start,[-74,18,-203],[-105,22,-198],[-110,22,-150],[-40,20,-150],[-10,14,-154],[-10,10.2,-150],end];
 return new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,'centripetal');
}
