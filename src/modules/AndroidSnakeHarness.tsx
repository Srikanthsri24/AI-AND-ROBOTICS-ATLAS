import {useEffect,useMemo} from 'react';
import {Shape,Path,ExtrudeGeometry,TubeGeometry, type Curve,Vector3} from 'three';
import {snakeExtensionLead,snakeFactoryLead,snakeHarnessChannels} from '../data/android-snake-harness';
import {snakeLinkPoses} from '../data/android-snake-mechanism';
import {SnakePart} from './AndroidSnakePart';
export const snakeHarnessParts=[0,1,2].flatMap(joint=>[
 ...snakeHarnessChannels.flatMap(channel=>[
 {id:`factory-${joint}-${channel.id}`,label:`Joint ${joint+1} ${channel.label} · factory lead`,what:channel.role,connection:'The factory lead stays attached to this servo and enters its three-position socket. Its length remains unchanged as the link turns.'},
 {id:`extension-${joint}-${channel.id}`,label:`Joint ${joint+1} ${channel.label} · service lead`,what:channel.role,connection:`The flexible extension follows the moving connector to the bench terminal. It keeps a ${[210,290,380][joint]} mm nominal route length by changing its free loop.`},
 ]),
 {id:`socket-${joint}`,label:`Joint ${joint+1} three-position socket`,what:'The servo factory cable terminates in three separate recessed contacts.',connection:'Brown, red and orange remain in the same order through the mating extension. The separate contacts prevent power and signal being joined.'},
 {id:`plug-${joint}`,label:`Joint ${joint+1} extension plug`,what:'Three metal pins enter the matching servo socket; the black housing supports the wire entries.',connection:'Each extension conductor mates with only its corresponding factory conductor. Keep red on regulated external 5 V.'},
]);
type Props={offsets:readonly number[];selected:string;select:(id:string)=>void};
function Cable({curve,color}:{curve:Curve<Vector3>;color:string}){const geometry=useMemo(()=>new TubeGeometry(curve,80,.55,7,false),[curve]);useEffect(()=>()=>geometry.dispose(),[geometry]);return <mesh geometry={geometry} castShadow><meshStandardMaterial color={color} roughness={.52}/></mesh>;}
function Housing({from,to,male=false}:{from:number;to:number;male?:boolean}){
 const geometry=useMemo(()=>{const shape=new Shape();shape.moveTo(-4.3,-2.4);shape.lineTo(4.3,-2.4);shape.lineTo(4.3,2.4);shape.lineTo(-4.3,2.4);shape.closePath();[-2.54,0,2.54].forEach(x=>{const hole=new Path();hole.absarc(x,0,male?.52:.95,0,Math.PI*2,true);shape.holes.push(hole);});return new ExtrudeGeometry(shape,{depth:to-from,bevelEnabled:false,curveSegments:12});},[from,to,male]);useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} position={[0,0,from]} castShadow><meshStandardMaterial color="#252a37" roughness={.5}/></mesh>;
}
function Contact({x}:{x:number}){
 const geometry=useMemo(()=>{const shape=new Shape();shape.absarc(0,0,.8,0,Math.PI*2,false);const hole=new Path();hole.absarc(0,0,.55,0,Math.PI*2,true);shape.holes.push(hole);return new ExtrudeGeometry(shape,{depth:5,bevelEnabled:false,curveSegments:12});},[]);useEffect(()=>()=>geometry.dispose(),[geometry]);return <mesh geometry={geometry} position={[x,0,-24]}><meshStandardMaterial color="#c4a05e" metalness={.8} roughness={.3}/></mesh>;
}
export default function AndroidSnakeHarness({offsets,selected,select}:Props){
 const key=offsets.join(','),routes=useMemo(()=>[0,1,2].flatMap(joint=>snakeHarnessChannels.map((channel,index)=>({joint,channel,factory:snakeFactoryLead(offsets,joint,index),extension:snakeExtensionLead(offsets,joint,index)}))),[key]);
 const poses=snakeLinkPoses(offsets).slice(0,3);
 return <group name="snake-harness">
 {routes.map(({joint,channel,factory,extension})=><group key={`${joint}-${channel.id}`}><SnakePart id={`factory-${joint}-${channel.id}`} selected={selected} select={select}><Cable curve={factory} color={channel.color}/></SnakePart><SnakePart id={`extension-${joint}-${channel.id}`} selected={selected} select={select}><Cable curve={extension} color={channel.color}/></SnakePart></group>)}
 {poses.map((pose,joint)=><group key={joint} position={[pose.center[0],0,pose.center[1]]} rotation={[0,-pose.heading,0]}><group position={[-17,20,0]}><SnakePart id={`socket-${joint}`} selected={selected} select={select}><Housing from={-24} to={-18}/>{[-2.54,0,2.54].map(x=><Contact key={x} x={x}/>)}</SnakePart><SnakePart id={`plug-${joint}`} selected={selected} select={select}><Housing from={-30} to={-24} male/>{[-2.54,0,2.54].map(x=><mesh key={x} position={[x,0,-22]}><boxGeometry args={[.64,.64,4]}/><meshStandardMaterial color="#c5a65e" metalness={.8} roughness={.3}/></mesh>)}</SnakePart></group></group>)}
 </group>;
}
