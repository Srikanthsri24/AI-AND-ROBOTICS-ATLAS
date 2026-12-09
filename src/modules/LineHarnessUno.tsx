import {useLayoutEffect,useRef} from 'react';import {useFrame,type ThreeEvent} from '@react-three/fiber';import type {Group,Object3D} from 'three';
import Board from './RoomUnoSourceBoard';import {lineChassis} from '../data/line-chassis-layout';import {lineHarnessReferenceNodes,lineHarnessSpringHalf} from '../data/line-harness-ports';
const nodes=lineHarnessReferenceNodes.filter(n=>n.startsWith('uno:'));
/** Includes the actual elevated board position. All fifteen reference socket
 * pairs respond to their own pin; the five-wire lower bench remains separate. */
export default function LineHarnessUno({selected='',choose=()=>{},getWithdrawal,powered=false,usbContactPick=false}:{selected?:string;choose?:(id:string,e?:ThreeEvent<MouseEvent>)=>void;getWithdrawal:(node:string)=>number|null;powered?:boolean;usbContactPick?:boolean}){
 const root=useRef<Group>(null),leaves=useRef(new Map<string,Object3D[]>()),last=useRef(new Map<string,number>());
 useLayoutEffect(()=>{for(const node of nodes){const id='room-uno-socket-'+node.slice(4);leaves.current.set(node,[-1,1].map(side=>root.current!.getObjectByName(id+'-leaf-'+side)!));}},[]);
 useFrame(()=>{for(const node of nodes){const half=lineHarnessSpringHalf(node,getWithdrawal(node));if(last.current.get(node)===half)continue;const pair=leaves.current.get(node);if(!pair?.every(Boolean))throw new Error('Missing actual Uno fork contact '+node);pair[0].position.x=-(half+.1);pair[1].position.x=half+.1;last.current.set(node,half);}},-.2);
 return <group ref={root} name="lf-harness-uno" position={[...lineChassis.uno]}><Board {...{selected,choose,powered,usbContactPick}}/></group>;
}
