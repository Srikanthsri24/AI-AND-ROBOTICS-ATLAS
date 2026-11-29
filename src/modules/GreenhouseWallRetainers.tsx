import type {} from '@react-three/fiber';
import {greenhouseWallClip as c,greenhouseWallRetainers,greenhouseWallRetainerPose} from '../data/greenhouse-wall-retainers';
export default function GreenhouseWallRetainers({selected,choose,fit={},introduced}:{selected:string;choose:(id:string)=>void;fit?:Readonly<Record<string,number>>;introduced?:ReadonlySet<string>}){
 const width=c.insideWidth+2*c.wall;
 return <group name="greenhouse-wall-retainers">{greenhouseWallRetainers.filter(p=>!introduced||introduced.has(p.id)).map(p=>{const pose=greenhouseWallRetainerPose(p.id,fit[p.id]??1),color=selected===p.id?'#c4a2ff':'#9783ac';return <group key={p.id} name={p.id} userData={{partId:p.id}} position={pose.position} rotation={[0,pose.rotationY,0]} onClick={e=>{e.stopPropagation();choose(p.id);}}>{[-1,1].map(side=><mesh key={side} position={[side*(c.insideWidth+c.wall)/2,0,0]} castShadow><boxGeometry args={[c.wall,c.height,c.length]}/><meshStandardMaterial color={color} roughness={.65}/></mesh>)}<mesh position={[0,0,-(c.length+c.wall)/2]} castShadow><boxGeometry args={[width,c.height,c.wall]}/><meshStandardMaterial color={color} roughness={.65}/></mesh></group>;})}</group>;
}
