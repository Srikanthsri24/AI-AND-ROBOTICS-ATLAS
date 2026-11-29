import {memo,useMemo,useEffect,type ReactNode} from 'react';
import {TubeGeometry} from 'three';
import {greenhouseDriverConductors,greenhouseDriverDestination,greenhouseDriverHarnessOrigin,greenhouseDriverHarnessLead,greenhouseDriverHarnessLength,greenhouseDriverPlugWithdrawal,type GreenhouseDriverHarnessState,type GreenhouseDriverConductor} from '../data/greenhouse-driver-harness';
import {greenhouseSoilWithdrawal} from '../data/greenhouse-soil-harness';
import type {GreenhouseDriverChannel} from '../data/greenhouse-drivers';
type P=[number,number,number];
type Props={state:GreenhouseDriverHarnessState;selected:string;choose:(id:string)=>void};
function Lead({channel,conductor,state,selected,choose}:Props&{channel:GreenhouseDriverChannel;conductor:GreenhouseDriverConductor}){
 const phase=state[channel].ends[conductor],plug=state[channel].plug;
 const geometry=useMemo(()=>{const curve=greenhouseDriverHarnessLead(channel,conductor,state),n=Math.ceil(greenhouseDriverHarnessLength(channel,conductor)*3);return{jacket:new TubeGeometry(curve,n,.45,12,false),core:new TubeGeometry(curve,n,.18,10,false)};},[channel,conductor,phase,plug]);
 useEffect(()=>()=>{geometry.jacket.dispose();geometry.core.dispose();},[geometry]);
 const prefix='greenhouse-'+channel+'-input-'+conductor,id=prefix+'-lead',end=prefix+'-end',dest=greenhouseDriverDestination(channel,conductor),tip=dest.tip+greenhouseSoilWithdrawal(phase),c=(part:string,color:string)=>selected===part?'#c4a2ff':color;
 const tag=(part:string,node:ReactNode)=><group name={part} userData={{partId:part}} onClick={e=>{e.stopPropagation();choose(part);}}>{node}</group>;
 const box=(p:P,size:P,color:string,metal=0)=><mesh key={p.join(',')} position={p}><boxGeometry args={size}/><meshStandardMaterial color={c(end,color)} metalness={metal} roughness={metal?.32:.65}/></mesh>;
 const color=conductor==='ground'?'#334453':conductor==='vin'?'#cd5367':channel==='pump'?'#d9a058':'#5c95c8';
 return <>{tag(id,<><mesh geometry={geometry.jacket}><meshStandardMaterial color={c(id,color)} roughness={.65}/></mesh><mesh geometry={geometry.core}><meshStandardMaterial color={c(id,'#b77747')} metalness={.8} roughness={.3}/></mesh></>)}<group name={end+'-placement'} position={[dest.at[0],tip,dest.at[2]]}>{tag(end,<>{box([0,4,0],[.64,8,.64],'#b8ac7b',.8)}{box([0,11,0],[.64,6,.64],'#b87e4c',.8)}{[-1,1].flatMap(side=>[box([side*1.02,11,0],[.36,6,2.4],'#30343d'),box([0,11,side*1.02],[1.68,6,.36],'#30343d')])}</>)}</group></>;
}
function GreenhouseDriverHarness(props:Props){const{state,selected,choose}=props,c=(id:string,color:string)=>selected===id?'#c4a2ff':color,tag=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>,box=(id:string,p:P,size:P,color:string,metal=0)=><mesh key={p.join(',')} position={p}><boxGeometry args={size}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.32:.65}/></mesh>;
 return <group name="greenhouse-driver-harnesses">{(['pump','fan'] as const).map(channel=>{const origin=greenhouseDriverHarnessOrigin(channel),plug='greenhouse-'+channel+'-input-plug',key='greenhouse-'+channel+'-input-key';return <group key={channel}>
 <group name={plug+'-placement'} position={[origin[0]-greenhouseDriverPlugWithdrawal(state[channel].plug),origin[1],origin[2]]}>
 {tag(plug,<>{box(plug,[-.55,2.9,-8.89],[5.9,.6,8.6],'#e0dcca')}{box(plug,[-.55,6.4,-8.89],[5.9,.6,8.6],'#e0dcca')}{[-4,4,-1,1].map(z=>box(plug,[-.55,4.65,-8.89+z],[5.9,3,Math.abs(z)===4?.6:.4],'#e0dcca'))}</>)}
 {tag(key,box(key,[-1,6.95,-8.89],[2,.5,2],'#e0dcca'))}
 {greenhouseDriverConductors.map((conductor,i)=>{const id='greenhouse-'+channel+'-input-'+conductor+'-contact',z=-6.89-i*2;return <group key={id}>{tag(id,<>{[-1,1].map(side=>box(id,[4.4,4.65+side*.31,z],[3,.14,.7],'#c4b58d',.8))}{box(id,[2.65,4.65,z],[.5,.75,.7],'#c4b58d',.8)}<mesh position={[-.65,4.65,z]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[.18,.18,7.1,16]}/><meshStandardMaterial color={c(id,'#b77747')} metalness={.8} roughness={.3}/></mesh></>)}</group>;})}
 </group>
 {greenhouseDriverConductors.map(conductor=><Lead key={conductor} {...props} {...{channel,conductor}}/>)}
 </group>;})}</group>;
}
export default memo(GreenhouseDriverHarness);
