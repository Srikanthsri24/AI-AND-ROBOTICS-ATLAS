import {memo,useEffect,useMemo,type ReactNode} from 'react';
import {TubeGeometry} from 'three';
import {greenhouseReferenceJumpers,greenhouseReferenceLead,greenhouseReferenceLength,type GreenhouseReferenceState} from '../data/greenhouse-reference-jumpers';
import {greenhouseSoilWithdrawal} from '../data/greenhouse-soil-harness';
type P=[number,number,number];
function Lead({id,state,selected,choose}:{id:typeof greenhouseReferenceJumpers[number]['id'];state:GreenhouseReferenceState;selected:string;choose:(id:string)=>void}){
 const jumper=greenhouseReferenceJumpers.find(j=>j.id===id)!,a=state[id][0],b=state[id][1];
 const geometry=useMemo(()=>{const curve=greenhouseReferenceLead(id,{...state,[id]:[a,b]}),segments=Math.ceil(greenhouseReferenceLength(id)*3);return{jacket:new TubeGeometry(curve,segments,.45,12,false),core:new TubeGeometry(curve,segments,.18,10,false)};},[id,a,b]);
 useEffect(()=>()=>{geometry.jacket.dispose();geometry.core.dispose();},[geometry]);
 const owner='greenhouse-reference-'+id,color=(part:string,c:string)=>selected===part?'#c4a2ff':c;
 const tag=(part:string,children:ReactNode)=><group name={part} userData={{partId:part}} onClick={e=>{e.stopPropagation();choose(part);}}>{children}</group>;
 const box=(part:string,p:P,size:P,c:string,metal=0)=><mesh key={p.join(',')} position={p}><boxGeometry args={size}/><meshStandardMaterial color={color(part,c)} metalness={metal} roughness={metal?.32:.65}/></mesh>;
 return <group name={owner+'-assembly'}>{tag(owner,<><mesh geometry={geometry.jacket}><meshStandardMaterial color={color(owner,jumper.color)} roughness={.65}/></mesh><mesh geometry={geometry.core}><meshStandardMaterial color={color(owner,'#b77747')} metalness={.8} roughness={.3}/></mesh></>)}
 {jumper.ends.map((end,i)=>{const part=owner+'-end-'+i,tip=end.tip+greenhouseSoilWithdrawal(state[id][i]);return <group key={part} position={[end.at[0],tip,end.at[2]]}>{tag(part,<>{box(part,[0,4,0],[.64,8,.64],'#b8ac7b',.8)}{box(part,[0,11,0],[.64,6,.64],'#b87e4c',.8)}{[-1,1].flatMap(side=>[box(part,[side*1.02,11,0],[.36,6,2.4],'#30343d'),box(part,[0,11,side*1.02],[1.68,6,.36],'#30343d')])}</>)}</group>;})}</group>;
}
function GreenhouseReferenceJumpers(props:{state:GreenhouseReferenceState;selected:string;choose:(id:string)=>void}){return <group name="greenhouse-reference-jumpers">{greenhouseReferenceJumpers.map(j=><Lead key={j.id} id={j.id} {...props}/>)}</group>;}
export default memo(GreenhouseReferenceJumpers);
