import{memo}from'react';import{interlockBaseTape,interlockCornerTape}from'../data/light-interlock-wall-tape';import type{InterlockPoint as P}from'../data/light-interlock-layout';
function LightInterlockWallTape({selected,choose}:{selected:string;choose:(id:string)=>void}){const face=(id:string,at:P,size:P)=><mesh key={at.join()} position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={selected===id?'#bd8df0':'#c6aa80'} roughness={.9}/></mesh>;return <group name="interlock-wall-retaining-tape">
 {interlockBaseTape.map(t=><group key={t.id} name={t.id} userData={{partId:t.id}} onClick={e=>{e.stopPropagation();choose(t.id);}}>{t.axis==='x'?<>{face(t.id,[t.side*96.9,9.1,0],[.2,12,126])}{face(t.id,[t.side*90.9,3.1,0],[12,.2,126])}</>:<>{face(t.id,[0,9.1,t.side*71.9],[180,12,.2])}{face(t.id,[0,3.1,t.side*65.9],[180,.2,12])}</>}</group>)}
 {interlockCornerTape.map(t=><group key={t.id} name={t.id} userData={{partId:t.id}} onClick={e=>{e.stopPropagation();choose(t.id);}}>{face(t.id,[t.x*100.1,40.5,t.z*70],[.2,65,10])}{face(t.id,[t.x*95,40.5,t.z*75.1],[10,65,.2])}</group>)}
 </group>;}
export default memo(LightInterlockWallTape);
