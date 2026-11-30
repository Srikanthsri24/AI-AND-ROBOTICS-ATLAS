import {useEffect,useMemo,useRef} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {TubeGeometry,type Group} from 'three';
import {refillSensorExtensions,refillExtensionRoute} from '../data/tank-refill-extensions';
import {refillExtensionPlacement} from '../data/tank-refill-assembly';
function Extension({extension:e,selected,choose}:{extension:typeof refillSensorExtensions[number];selected:string;choose:(id:string)=>void}){
 const root=useRef<Group>(null),socket=useRef<Group>(null),board=useRef<Group>(null),last=useRef([0,0]),geometry=useMemo(()=>new TubeGeometry(e.curve,180,.55,10,false),[e]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(()=>{const bench=root.current?.parent;if(!bench)return;const {socketLift,boardLift}=refillExtensionPlacement(bench.userData.foundationCursor??0,e.id,!!bench.userData.foundationActive);if(socket.current)socket.current.position.z=e.socket[2]+socketLift;if(board.current)board.current.position.y=e.destination[1]+boardLift;if(Math.abs(last.current[0]-socketLift)<1e-7&&Math.abs(last.current[1]-boardLift)<1e-7)return;const next=new TubeGeometry(refillExtensionRoute(e,socketLift,boardLift),180,.55,10,false);geometry.dispose();geometry.copy(next);next.dispose();last.current=[socketLift,boardLift];},-.4);
 const lit=selected===e.id,material=(color:string,metalness=0)=><meshStandardMaterial color={lit?'#c4a2ff':color} roughness={.4} metalness={metalness}/>;
 return <group ref={root} name={e.id} userData={{partId:e.id}} onClick={(event:ThreeEvent<MouseEvent>)=>{event.stopPropagation();choose(e.id);}}><mesh name={e.id+'-wire'} geometry={geometry}>{material(e.color)}</mesh><group ref={socket} name={e.id+'-socket-end'} position={e.socket}><mesh name={e.id+'-socket-pin'}><boxGeometry args={[.64,.64,6]}/>{material('#c2b283',.8)}</mesh><mesh name={e.id+'-socket-boot'} position={[0,0,5]}><boxGeometry args={[2.2,2.2,4]}/>{material('#263341')}</mesh></group><group ref={board} name={e.id+'-board-end'} position={e.destination}><mesh name={e.id+'-board-pin'}><boxGeometry args={[.64,6,.64]}/>{material('#c2b283',.8)}</mesh><mesh name={e.id+'-board-boot'} position={[0,5,0]}><boxGeometry args={[2.2,4,2.2]}/>{material('#263341')}</mesh></group></group>;
}
export default function RefillSensorExtensions({selected,choose}:{selected:string;choose:(id:string)=>void}){return <>{refillSensorExtensions.map(extension=><Extension key={extension.id} {...{extension,selected,choose}}/>)}</>;}
