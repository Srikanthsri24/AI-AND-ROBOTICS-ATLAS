import {useEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Box3,Vector3,Quaternion,type Mesh,type Group,type Object3D,type PerspectiveCamera} from 'three';
import {BleArmCompleteModel} from './BleArmWorkshopPreview';
import HarnessBench from './BleArmHarnessBench';
import TransferParts from './BleArmTransferParts';
import Lighting from './MimicStudioLighting';
import {bleArmBenchInitial} from '../data/ble-arm-bench';
import {bleArmTransferStations,type BleArmTransfer} from '../data/ble-arm-transfer';
import type {BleArmGuideMode} from '../data/ble-arm-guide-kits';
const noop=()=>{},bench=bleArmBenchInitial(),position=new Vector3(),rotation=new Quaternion();bleArmTransferStations[0].matrix.decompose(position,rotation,new Vector3());
/** Static component-reference poses, not learner progress or a playable trial. */
const reference:BleArmTransfer={bench,block:{place:'pickup',position:position.toArray() as [number,number,number],rotation:rotation.toArray() as [number,number,number,number],compression:1,velocity:0},mode:'ready',step:0,dwell:0,message:''};
const owner=(o:Object3D)=>{for(let p:Object3D|null=o;p;p=p.parent)if(p.userData.partId)return String(p.userData.partId);return'';};
function arm(id:string){return id.startsWith('ra-arm-')&&!/ra-arm-(usb|computer|anchor)/.test(id)||id.startsWith('ble-arm-servo-')&&(id.includes('-factory')||id.includes('-retainer'));}
function keep(mode:BleArmGuideMode,id:string){switch(mode){
 case'uno':return id.startsWith('ble-arm-uno-');case'radio':return id.startsWith('ble-arm-radio-');case'pca':return id.startsWith('ra-pca-');case'arm-kit':return arm(id);
 case'supply':return ['ra-supply-case','ra-supply-display','ra-supply-switch','ra-supply-positive-socket','ra-supply-negative-socket'].includes(id);
 case'logic':return id==='ble-arm-logic-tie'||/^ble-arm-wire-(five-feed|ground-feed)(?:-end-[01])?$/.test(id);
 case'usb':return id.startsWith('ra-arm-usb-');
 case'distribution':return id.startsWith('ble-arm-splice-')||id.startsWith('ble-arm-power-')||['ble-arm-servo-0-factory-socket','ble-arm-servo-0-extension-plug'].includes(id);
 case'fixture':return id==='ble-arm-benchplate'||id==='ra-arm-baseplate'||id.startsWith('ra-arm-anchor-')||/^ble-arm-(uno|pca|radio)-(spacers|fasteners|nuts)$/.test(id);
 case'targets':return id.startsWith('ble-arm-transfer-');case'computer':return id.startsWith('ra-arm-computer-');default:return true;
}}
export type BleArmGuideApi=ReturnType<typeof useThree>&{root:Group;visibleIDs:string[]};
export default function BleArmGuideKitScene({mode,selected='',choose=noop,interactive=false,onReady}:{mode:BleArmGuideMode;selected?:string;choose?:(id:string)=>void;interactive?:boolean;onReady?:(api:BleArmGuideApi,count:number)=>void}){
 const s=useThree(),root=useRef<Group>(null),frames=useRef(0),raycasts=useRef(new WeakMap<Mesh,Mesh['raycast']>()),ready=useRef(false),count=useRef(0),ids=useRef<string[]>([]);
 useEffect(()=>{frames.current=0;ready.current=false;},[mode,s.size.width,s.size.height]);
 useFrame(()=>{if(!root.current)return;if(ready.current){onReady?.({...s,root:root.current,visibleIDs:ids.current},count.current);return;}
  root.current.updateWorldMatrix(true,true);const points:Vector3[]=[],bounds=new Box3(),visibleIDs=new Set<string>();let textReady=true,n=0;
  root.current.traverse(o=>{const m=o as Mesh;if(!m.isMesh)return;const id=owner(m);m.visible=keep(mode,id);if(!raycasts.current.has(m))raycasts.current.set(m,m.raycast);m.raycast=m.visible?raycasts.current.get(m)!:()=>{};if(!m.visible)return;visibleIDs.add(id);if('text'in m){if(!(m as any).textRenderInfo)textReady=false;return;}n++;
   const forBounds=mode!=='cover'||arm(id)||id.startsWith('ble-arm-transfer-');if(!forBounds)return;m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;if(!b)return;bounds.union(b.clone().applyMatrix4(m.matrixWorld));for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z])points.push(new Vector3(x,y,z).applyMatrix4(m.matrixWorld));
  });if(bounds.isEmpty())return;const camera=s.camera as PerspectiveCamera,centre=bounds.getCenter(new Vector3()),direction=new Vector3(...(mode==='uno'||mode==='radio'||mode==='pca'?[-.2,1.8,.8]:mode==='cover'?[1,.75,1.2]:mode==='supply'?[-.6,.5,1.3]:[1,.8,1.3]) as [number,number,number]).normalize(),right=new Vector3(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right).normalize(),tan=Math.tan(camera.fov*Math.PI/360)*.88;let distance=10;
  for(const point of points){const v=point.sub(centre),depth=v.dot(direction);distance=Math.max(distance,depth+Math.abs(v.dot(right))/(tan*s.size.width/s.size.height),depth+Math.abs(v.dot(up))/tan);}
  camera.position.copy(centre).addScaledVector(direction,distance);camera.lookAt(centre);camera.updateMatrixWorld();(s.controls as any)?.target.copy(centre);(s.controls as any)?.update();ids.current=[...visibleIDs];count.current=n;
  if(++frames.current>=14&&textReady){ready.current=interactive;onReady?.({...s,root:root.current,visibleIDs:ids.current},n);}
 });
 return <><color attach="background" args={[mode==='cover'?'#242c43':'#f5f3fa']}/><Lighting/><group ref={root} name="ble-arm-guide-kit"><HarnessBench {...{selected,choose}}/><BleArmCompleteModel {...{bench,selected,choose}} cutaway={false} toggleServo={noop}/><TransferParts showLabels={false} trial={reference} {...{selected,choose}}/></group></>;
}
