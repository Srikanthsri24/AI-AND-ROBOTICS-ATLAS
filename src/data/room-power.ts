import{CatmullRomCurve3,Vector3}from'three';import{tapPowerParts}from'./tap-power';
export const roomPowerPlacement={adapter:[70,2,55] as const,source:[160,0,115] as const};
export const roomPowerTravel=16;
export function roomPowerWorld(p:readonly[number,number,number]):[number,number,number]{const a=roomPowerPlacement.adapter;return[a[0]+p[2],a[1]+p[1],a[2]-p[0]];}
export function roomPowerContact(polarity:'positive'|'negative'):{centre:[number,number,number];entry:[number,number,number]}{const x=polarity==='positive'?-3.5:3.5;return{centre:roomPowerWorld([x,4.5,11]),entry:roomPowerWorld([x,4.5,16])};}
function route(withdrawal:number,slack:number){return new CatmullRomCurve3([[23-withdrawal,9,55],[10-withdrawal,9,55],[-2-withdrawal,9,86],[40,9,120+slack],[105,9,120+slack],[122,14,115],[139,14,115]].map(p=>new Vector3(...p as[number,number,number])),false,'centripetal');}
export const roomPowerCordLength=route(0,35).getLength();
export function roomPowerCord(withdrawal=0){if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>roomPowerTravel)throw new RangeError('Invalid room barrel travel');let low=0,high=80;for(let i=0;i<36;i++){const mid=(low+high)/2;if(route(withdrawal,mid).getLength()<roomPowerCordLength)low=mid;else high=mid;}return route(withdrawal,(low+high)/2);}
export function roomPowerPresent(enabled:boolean,withdrawal:number){if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>roomPowerTravel)throw new RangeError('Invalid room barrel travel');return enabled&&withdrawal===0;}
export const roomPowerParts=tapPowerParts.map(([id,label,description])=>({id:id.replace('tap-','room-'),label:label.replace('Pump supply','Fan supply'),description:description.replaceAll('pump','fan').replaceAll('Pump','Fan').replaceAll('D9','D6').replace('outside the wet apparatus','outside the model room').replace('around the dry outside of the apparatus','through the open room front and around its outside')}));
