import type{Object3D}from'three';import{recycling82OpticalUnits}from'../data/recycling82-optical-layout';import{vending81ObserveOpticalPigtail}from'./vending81-optical-pigtail-observation';
/** Reuses the actual triangle/ring contact meter with this kit's own twenty
 * prepared conductors. No fitted flag or controller state is an input. */
export function recycling82ObserveOpticalPigtails(root:Object3D){root.updateWorldMatrix(true,true);return recycling82OpticalUnits.flatMap(u=>Array.from({length:u.count},(_,pin)=>vending81ObserveOpticalPigtail(root,u,pin)));}
