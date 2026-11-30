import {useEffect,useMemo,useRef} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {TubeGeometry,type Group} from 'three';
import {refillSensorFeeds,refillFeedRoute} from '../data/tank-refill-feeds';
import {refillFeedPlacement} from '../data/tank-refill-assembly';
function Feed({feed:f,selected,choose}:{feed:typeof refillSensorFeeds[number];selected:string;choose:(id:string)=>void}){
 const root=useRef<Group>(null),first=useRef<Group>(null),second=useRef<Group>(null),last=useRef([0,0]),geometry=useMemo(()=>new TubeGeometry(f.curve,100,.55,12,false),[f]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(()=>{const bench=root.current?.parent;if(!bench)return;const {fromLift,toLift}=refillFeedPlacement(bench.userData.foundationCursor??0,f.id,!!bench.userData.foundationActive);if(first.current)first.current.position.y=fromLift;if(second.current)second.current.position.y=toLift;if(Math.abs(last.current[0]-fromLift)<1e-7&&Math.abs(last.current[1]-toLift)<1e-7)return;const next=new TubeGeometry(refillFeedRoute(f,fromLift,toLift),100,.55,12,false);geometry.dispose();geometry.copy(next);next.dispose();last.current=[fromLift,toLift];},-.4);
 const color=selected===f.id?'#c4a2ff':f.color;
 return <group ref={root} name={f.id} userData={{partId:f.id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(f.id);}}><mesh name={f.id+'-wire'} geometry={geometry}><meshStandardMaterial color={color} roughness={.5}/></mesh>{[f.from,f.to].map((p,i)=><group ref={i===0?first:second} name={f.id+'-end-'+i} key={i}><mesh name={f.id+'-pin-'+i} position={[p[0],p[1],p[2]]}><boxGeometry args={[.64,6,.64]}/><meshStandardMaterial color={selected===f.id?'#c4a2ff':'#c2b283'} metalness={.8} roughness={.3}/></mesh><mesh name={f.id+'-boot-'+i} position={[p[0],p[1]+5,p[2]]}><boxGeometry args={[2.2,4,2.2]}/><meshStandardMaterial color={selected===f.id?'#c4a2ff':'#263341'} roughness={.6}/></mesh></group>)}</group>;
}
export default function RefillSensorFeeds({selected,choose}:{selected:string;choose:(id:string)=>void}){return <>{refillSensorFeeds.map(feed=><Feed key={feed.id} {...{feed,selected,choose}}/>)}</>;}
