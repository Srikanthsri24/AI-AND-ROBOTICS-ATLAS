import {useLayoutEffect,useRef} from 'react';
import type {Group} from 'three';
import Base from './GreenhouseControllerBase';
import Cabinet from './GreenhouseCabinet';
import Fan from './GreenhouseFan';
import {greenhouseFanInstallationPose} from '../data/greenhouse-fan-installation';
export const greenhouseFanInstallPreparationParts=[
 {id:'greenhouse-fan-install-table',label:'Dry assembly worktop',description:'Supports the greenhouse base and the separate staging mat. Keep the growing compartment empty and both sources disconnected during device installation.'},
 {id:'greenhouse-fan-install-mat',label:'Fan staging mat',description:'Supports the fan rests outside the enclosure. The ready-to-use guarded fan is brought here before lifting it above the roof opening.'},
 {id:'greenhouse-fan-install-rests',label:'Two fan-frame staging rests',description:'These two pads bear under the fixed square frame. The rear washers and curved pigtail remain free. Lift by the frame, never by the rotor, guard mesh or wires.'},
];
export default function GreenhouseFanInstallationWorkbench({progress,selected,choose}:{progress:number;selected:string;choose:(id:string)=>void}){
 const cabinet=useRef<Group>(null),pose=greenhouseFanInstallationPose(progress);
 useLayoutEffect(()=>{const roof=cabinet.current?.getObjectByName('greenhouse-panel-roof');if(roof)roof.visible=false;});
 const box=(id:string,position:[number,number,number],size:[number,number,number],color:string)=><mesh name={id} userData={{partId:id}} position={position} castShadow receiveShadow onClick={e=>{e.stopPropagation();choose(id);}}><boxGeometry args={size}/><meshStandardMaterial color={selected===id?'#c4a2ff':color} roughness={.7}/></mesh>;
 return <group name="greenhouse-fan-install-world" scale={.01}><Base {...{selected,choose}}/><group ref={cabinet}><Cabinet {...{selected,choose}}/></group><group name="greenhouse-installable-fan" position={pose.position}><Fan {...{selected,choose}}/></group>
 {box('greenhouse-fan-install-table',[100,-9,30],[1200,10,650],'#e3ddeb')}{box('greenhouse-fan-install-mat',[450,-2,20],[330,4,300],'#b8aacb')}
 <group name="greenhouse-fan-install-rests" userData={{partId:'greenhouse-fan-install-rests'}} onClick={e=>{e.stopPropagation();choose('greenhouse-fan-install-rests');}}>{[-1,1].map(side=><mesh key={side} position={[350+side*8,1.1,20]} castShadow receiveShadow><boxGeometry args={[3,2.2,5]}/><meshStandardMaterial color={selected==='greenhouse-fan-install-rests'?'#c4a2ff':'#81728f'} roughness={.75}/></mesh>)}</group>
 </group>;
}
