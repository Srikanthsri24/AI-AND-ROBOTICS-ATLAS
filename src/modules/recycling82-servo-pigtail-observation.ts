import type{Object3D}from'three';import{recycling82PreparedServos}from'../data/recycling82-servo-pigtails';import{vending81ObserveOpticalPigtail}from'./vending81-optical-pigtail-observation';
/** Same measured pad/solder/ring/post contact family; these are this kit's
 * six servo conductors, independently of the optical-unit wires. */
export function recycling82ObserveServoPigtails(root:Object3D){root.updateWorldMatrix(true,true);return recycling82PreparedServos.flatMap(u=>[0,1,2].map(pin=>vending81ObserveOpticalPigtail(root,u,pin)));}
