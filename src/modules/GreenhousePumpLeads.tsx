import {memo,useMemo,useEffect,type ReactNode} from 'react';
import {Shape,Path,TubeGeometry,Vector3,Quaternion} from 'three';
import {greenhousePumpPolarities,greenhousePumpLead,greenhousePumpLeadLength,greenhousePumpTerminal,greenhousePumpOutput,greenhousePumpClampPress,type GreenhousePumpLeadState,type GreenhousePumpPolarity} from '../data/greenhouse-pump-leads';
import {greenhouseSoilWithdrawal} from '../data/greenhouse-soil-harness';
import {greenhouseBench} from '../data/greenhouse-bench-layout';
type P=[number,number,number];type Props={state:GreenhousePumpLeadState;selected:string;choose:(id:string)=>void};
function Lead({polarity,state,selected,choose}:Props&{polarity:GreenhousePumpPolarity}){
 const a=state[polarity][0],b=state[polarity][1],prefix='greenhouse-pump-output-'+polarity;
 const geometry=useMemo(()=>{const curve=greenhousePumpLead(polarity,state),n=Math.ceil(greenhousePumpLeadLength(polarity)*3);return {jacket:new TubeGeometry(curve,n,.65,12,false),core:new TubeGeometry(curve,n,.3,10,false)};},[polarity,a,b]);useEffect(()=>()=>{geometry.jacket.dispose();geometry.core.dispose();},[geometry]);
 const shapes=useMemo(()=>{const shell=new Shape();shell.moveTo(-1.9,-.75);shell.lineTo(1.9,-.75);shell.lineTo(1.9,.75);shell.lineTo(-1.9,.75);shell.closePath();const hole=new Path();hole.moveTo(-1.55,-.4);hole.lineTo(-1.55,.4);hole.lineTo(1.55,.4);hole.lineTo(1.55,-.4);hole.closePath();shell.holes.push(hole);const boot=new Shape();boot.absarc(0,0,.8,0,2*Math.PI,false);const bore=new Path();bore.absarc(0,0,.65,0,2*Math.PI,true);boot.holes.push(bore);return{shell,boot};},[]);
 const c=(id:string,color:string)=>selected===id?'#c4a2ff':color,tag=(suffix:string,node:ReactNode)=><group name={prefix+'-'+suffix} userData={{partId:prefix+'-'+suffix}} onClick={e=>{e.stopPropagation();choose(prefix+'-'+suffix);}}>{node}</group>,box=(id:string,p:P,size:P,color:string,metal=0)=><mesh key={p.join(',')} position={p}><boxGeometry args={size}/><meshStandardMaterial color={c(prefix+'-'+id,color)} metalness={metal} roughness={metal?.32:.65}/></mesh>;
 const terminal=greenhousePumpTerminal(polarity),output=greenhousePumpOutput(polarity),withdrawA=greenhouseSoilWithdrawal(a),withdrawB=greenhouseSoilWithdrawal(b)*2/3,color=polarity==='positive'?'#cb5363':'#334350',driver=greenhouseBench.pumpDriver;
 const springStart=new Vector3(driver[0]+19.553,driver[1]+4.86,output.z),springEnd=new Vector3(driver[0]+22.153,driver[1]+4.29+greenhousePumpClampPress(state)[polarity]*.9,output.z),delta=springEnd.clone().sub(springStart),rotation=new Quaternion().setFromUnitVectors(new Vector3(1,0,0),delta.clone().normalize());
 return <group name={prefix+'-assembly'}>
 {tag('jacket',<><mesh geometry={geometry.jacket}><meshStandardMaterial color={c(prefix+'-jacket',color)} roughness={.65}/></mesh><mesh geometry={geometry.core}><meshStandardMaterial color={c(prefix+'-jacket','#b77747')} metalness={.8} roughness={.3}/></mesh></>)}
 <group name={prefix+'-terminal-placement'} position={[terminal.x,terminal.y,terminal.z-withdrawA]}>
 {tag('receptacle',<><mesh position={[0,0,-4.6]}><extrudeGeometry args={[shapes.shell,{depth:5.4,bevelEnabled:false}]}/><meshStandardMaterial color={c(prefix+'-receptacle','#303944')} roughness={.65}/></mesh><mesh position={[0,0,-7]}><extrudeGeometry args={[shapes.boot,{depth:2.4,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial color={c(prefix+'-receptacle',color)} roughness={.65}/></mesh></>)}
 {tag('contact',<>{[-1,1].map(side=>box('contact',[0,side*.32,-.7],[3,.08,3.8],'#c5b17f',.8))}{box('contact',[0,0,-2.6],[3,.8,.2],'#c5b17f',.8)}<mesh position={[0,0,-4.8]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.3,.3,4.4,16]}/><meshStandardMaterial color={c(prefix+'-contact','#b77747')} metalness={.8} roughness={.3}/></mesh></>)}
 </group>
 {tag('bare',<mesh name={prefix+'-bare-copper'} position={[output.x-4+withdrawB,output.y,output.z]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.3,.3,8,20]}/><meshStandardMaterial color={c(prefix+'-bare','#b77747')} metalness={.8} roughness={.3}/></mesh>)}
 {tag('spring',<mesh position={springStart.add(springEnd).multiplyScalar(.5)} quaternion={rotation}><boxGeometry args={[delta.length(),.2,2.3]}/><meshStandardMaterial color={c(prefix+'-spring','#b7bcc1')} metalness={.8} roughness={.3}/></mesh>)}
 </group>;
}
function GreenhousePumpLeads(props:Props){return <group name="greenhouse-pump-output-leads">{greenhousePumpPolarities.map(polarity=><Lead key={polarity} polarity={polarity} {...props}/>)}</group>;}
export default memo(GreenhousePumpLeads);
