import {Shape} from 'three';
/** Floor carries the fan frame. Two open travel slots clear the lower guard
 * washers throughout insertion while the central strip supports the frame. */
export function greenhouseFanCradleFloorShape(){
 const shape=new Shape();const points=[[-18,-7],[-13.6,-7],[-13.6,4.85],[-10.4,4.85],[-10.4,-7],[10.4,-7],[10.4,4.85],[13.6,4.85],[13.6,-7],[18,-7],[18,7],[-18,7]];points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 return shape;
}
/** Side profile uses x = -local Z and y = local Y. The open front channel
 * admits the complete pigtail while a 3 mm rear rib joins both support bands. */
export function greenhouseFanCradleWireSideShape(){
 const shape=new Shape(),points=[[-4,-15],[10,-15],[10,16],[-4,16],[-4,13],[7,13],[7,-1],[-4,-1]];
 points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();return shape;
}
