import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import Scene from '../../src/modules/BleArmGuideKitScene';
import type {BleArmGuideMode} from '../../src/data/ble-arm-guide-kits';
import {bleArmWorkshopParts} from '../../src/data/ble-arm-workshop-parts';
import {bleArmTransferParts} from '../../src/modules/BleArmTransferParts';
function Fixture(){const[mode,setMode]=useState<BleArmGuideMode>('uno'),[selected,choose]=useState('');Object.assign(window,{__bleKitSet:(next:BleArmGuideMode)=>{delete(window as any).__bleKitReady;setMode(next);choose('');}});return <Canvas shadows camera={{fov:35,near:.1,far:5000}} gl={{antialias:true}} dpr={1}><Scene key={mode} {...{mode,selected,choose}} interactive onReady={(api,count)=>Object.assign(window,{__bleKitReady:mode,__bleKitMeshCount:count,__bleKitApi:api,__bleArmAssemblyFlow:{...api,selected,parts:new Map([...bleArmWorkshopParts,...bleArmTransferParts].map(p=>[p.id,p]))}})}/><OrbitControls makeDefault/></Canvas>;}
createRoot(document.getElementById('root')!).render(<Fixture/>);
