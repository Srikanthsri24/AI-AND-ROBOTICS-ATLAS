import {useLayoutEffect,useRef,type ReactNode} from 'react';
import type {Group} from 'three';
import Cabinet from './GreenhouseCabinet';
import Base from './GreenhouseControllerBase';
import {greenhouseEnclosurePose} from '../data/greenhouse-enclosure-assembly';
export const greenhouseEnclosurePreparationParts=[
 {id:'greenhouse-enclosure-table',label:'Assembly worktop',description:'Supports the base by its four rubber feet. Separate staging mats and slotted rests support the loose clear walls and service panes before installation.'},
 {id:'greenhouse-enclosure-mats',label:'Separate staging mats',description:'These raised mats sit outside the base footprint. The wall rests and service-pane rack stand on them; they are temporary assembly aids.'},
 ...(['back','left','right'] as const).map(wall=>({id:'greenhouse-'+wall+'-panel-rest',label:wall[0].toUpperCase()+wall.slice(1)+' wall staging rests',description:'Two open-channel rests support the bottom edge of this loose panel. Lift the panel clear of both jaws before carrying it to the frame.'})),
 {id:'greenhouse-door-staging-rack',label:'Two-groove service-pane rack',description:'Separate slots hold the two service panes upright. Lift each pane until its support pads clear the rack, then align it with the corresponding frame track.'},
];
export default function GreenhouseEnclosureWorkbench({progress,selected,choose}:{progress:number;selected:string;choose:(id:string)=>void}){
 const cabinet=useRef<Group>(null),pose=greenhouseEnclosurePose(progress);
 useLayoutEffect(()=>{const root=cabinet.current;if(!root)return;for(const wall of ['back','left','right'] as const)root.getObjectByName('greenhouse-panel-'+wall)?.position.set(...pose.panels[wall]);for(const id of ['greenhouse-exhaust-screen','greenhouse-fan-cradle'])root.getObjectByName(id)?.position.set(...pose.panels.back);root.getObjectByName('greenhouse-temperature-clip')?.position.set(...pose.panels.right);for(const side of ['left','right'] as const)root.getObjectByName('greenhouse-door-'+side)?.position.set(...pose.doors[side]);const roof=root.getObjectByName('greenhouse-panel-roof');if(roof)roof.visible=false;root.updateWorldMatrix(true,true);},[pose]);
 const tag=(id:string,children:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
 const box=(position:[number,number,number],size:[number,number,number],color:string)=><mesh position={position} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.7}/></mesh>;
 return <group name="greenhouse-enclosure-world" scale={.01}><Base {...{selected,choose}}/><group ref={cabinet}><Cabinet {...{selected,choose}} wallRetainerFit={pose.fit} wallRetainersIntroduced={pose.introduced}/></group>
 {tag('greenhouse-enclosure-table',box([100,-9,30],[1200,10,650],selected==='greenhouse-enclosure-table'?'#c4a2ff':'#e3ddeb'))}
 {tag('greenhouse-enclosure-mats',<>{box([-360,-2,20],[120,4,320],'#b8aacb')}{box([475,-2,20],[350,4,320],'#b8aacb')}{box([125,-2,-210],[260,4,50],'#b8aacb')}</>)}
 {(['back','left','right'] as const).map(wall=>{const id='greenhouse-'+wall+'-panel-rest',color=selected===id?'#c4a2ff':'#81728f',zAxis=wall==='back',centres=zAxis?[[65,0,-199.25],[185,0,-199.25]]:wall==='left'?[[-359.25,0,-45],[-359.25,0,85]]:[[350.75,0,-45],[350.75,0,85]];return <group key={wall}>{tag(id,<>{centres.map((p,i)=><group key={i} position={p as [number,number,number]} rotation={[0,zAxis?Math.PI/2:0,0]}>{box([0,1,0],[14,2,10],color)}{[-1,1].map(side=><group key={side}>{box([side*2,5,0],[1.5,6,10],color)}</group>)}</group>)}</>)}</group>;})}
 {tag('greenhouse-door-staging-rack',<>{[130,133,136].map(z=><group key={z}>{box([425,10,z],[250,20,.6],selected==='greenhouse-door-staging-rack'?'#c4a2ff':'#81728f')}</group>)}</>)}
 </group>;
}
