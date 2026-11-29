import {useEffect,useMemo} from 'react';
import {greenhouseControllerBaseGeometry} from './greenhouse-controller-base-geometry';
export default function GreenhouseControllerBase({selected,choose}:{selected:string;choose:(id:string)=>void}){
 const layers=useMemo(()=>[greenhouseControllerBaseGeometry('lower'),greenhouseControllerBaseGeometry('upper')],[]);useEffect(()=>()=>layers.forEach(g=>g.dispose()),[layers]);
 const id='greenhouse-plumbing-base',color=selected===id?'#c4a2ff':'#ddd9e6';
 return <group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{layers.map((g,i)=><mesh key={i} geometry={g} castShadow receiveShadow><meshStandardMaterial color={color} roughness={.65}/></mesh>)}{[-245,245].flatMap(x=>[-145,205].map(z=><mesh key={x+':'+z} position={[x,-2,z]} castShadow><boxGeometry args={[25,4,25]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#343147'} roughness={.8}/></mesh>))}</group>;
}
