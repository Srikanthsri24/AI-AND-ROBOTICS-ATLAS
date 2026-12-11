import {useMemo,useRef,type ReactNode} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Path,Quaternion,Shape,Vector2,Vector3,type Group} from 'three';
import {lineHarnessPort,type LineHarnessPort} from '../data/line-harness-ports';

type Pick=(id:string,e?:ThreeEvent<MouseEvent>)=>void;
const options=new Map<number,{depth:number;bevelEnabled:boolean;curveSegments:number}>();
function opt(depth:number){if(!options.has(depth))options.set(depth,{depth,bevelEnabled:false,curveSegments:40});return options.get(depth)!;}
function ring(outer:number,inner:number){const s=new Shape();s.absarc(0,0,outer,0,Math.PI*2,false);const p=new Path();p.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(p);return s;}
function grip(half:number,hole:number){const s=new Shape();s.moveTo(-half,-half);s.lineTo(half,-half);s.lineTo(half,half);s.lineTo(-half,half);s.closePath();const p=new Path();p.moveTo(-hole,-hole);p.lineTo(-hole,hole);p.lineTo(hole,hole);p.lineTo(hole,-hole);p.closePath();s.holes.push(p);return s;}
/** The same actual Dupont contact families used by the prepared sensor bench,
 * placed at each specific final contact. Prepared pack/motor joints are fixed;
 * this component never treats their solder/core joins as removable plugs. */
export default function LineHarnessConnector({id,node,color,selected='',choose=()=>{},motion,inspectContact=false,resolvePort=lineHarnessPort,femaleHalfGap=.32,orientationOverride}:{id:string;node:string;color:string;selected?:string;choose?:Pick;motion?:{current:number};inspectContact?:boolean;resolvePort?:(node:string,withdrawal:number)=>Omit<LineHarnessPort,'location'>&{location:string};femaleHalfGap?:number;orientationOverride?:Quaternion}){
 const root=useRef<Group>(null),fallback=useRef(0),travel=motion??fallback,last=useRef(''),p=resolvePort(node,0),orientation=useMemo(()=>orientationOverride?.clone()??new Quaternion().setFromUnitVectors(new Vector3(0,1,0),new Vector3(...p.axis)),[node,resolvePort,orientationOverride]),shapes=useMemo(()=>({male:grip(1.05,.45),female:grip(1.15,.55),bootProfile:[[.65,0],[.65,1],[.5,1],[.5,.75],[.25,.75],[.25,0],[.65,0]].map(([r,y])=>new Vector2(r,y)),motorSleeve:ring(.65,.25),packSleeve:[[.65,-.25],[.85,-.25],[.85,.75],[.65,1.25],[.65,4],[.25,4],[.25,1.25],[.65,.75],[.65,-.25]].map(([r,y])=>new Vector2(r,y))}),[]);
 useFrame(()=>{const key=node+':'+travel.current;if(root.current&&last.current!==key){const next=resolvePort(node,travel.current);root.current.position.set(...next.connector);last.current=key;}},-.3);
 const metal=id+'-metal',housing=id+'-grip',sleeve=id+'-sleeve',material=(key:string,c:string,metalness=0)=><meshStandardMaterial color={selected===key?'#bd95f4':c} metalness={metalness} roughness={metalness?.32:.62}/>;
 const part=(key:string,children:ReactNode)=><group key={key} name={key} userData={{partId:key,node}} onClick={e=>{e.stopPropagation();choose(key,e);}}>{children}</group>;
 const box=(key:string,at:[number,number,number],size:[number,number,number])=><mesh position={at} castShadow><boxGeometry args={size}/>{material(key,'#bdb18a',.8)}</mesh>;
 const core=(key:string,y:number,height:number,r=.23)=><mesh position={[0,y,0]} castShadow><cylinderGeometry args={[r,r,height,24]}/>{material(key,'#bdb18a',.8)}</mesh>;
 const boot=(key:string,y:number,c:string)=><mesh name={key+'-boot'} position={[0,y,0]} castShadow><latheGeometry args={[shapes.bootProfile,40]}/>{material(key,c)}</mesh>;
 const extrude=(key:string,shape:Shape,y:number,depth:number,c:string)=><mesh position={[0,y,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shape,opt(depth)]}/>{material(key,c)}</mesh>;
 return <group ref={root} name={id+'-mover'} position={p.connector} quaternion={orientation} userData={{connectorNode:node,family:p.family}}>
 {p.family==='male'?<>
  {part(metal,<>{box(metal,[0,3.25,0],[.64,5.5,.64])}<mesh position={[0,.25,0]} rotation={[0,Math.PI/4,0]} castShadow><cylinderGeometry args={[.32*Math.SQRT2,.22,.5,4]}/>{material(metal,'#bdb18a',.8)}</mesh>{core(metal,9.25,6.5)}{core(metal,12.75,.5)}</>)}
  <group position={inspectContact?[12,0,0]:[0,0,0]} name={id+'-grip-inspection'}>{part(housing,<>{extrude(housing,shapes.male,6,6,'#293342')}{boot(housing,12,color)}</>)}</group>
 </>:p.family==='female'?<>
  {part(metal,<>{[-1,1].map(side=><group key={side}>{box(metal,[side*(femaleHalfGap+.04),3.4,0],[.08,5.6,.6])}</group>)}{box(metal,[0,6.35,0],[.8,.3,.6])}{core(metal,7.45,1.9)}{core(metal,8.9,1)}</>)}
  <group position={inspectContact?[12,0,0]:[0,0,0]} name={id+'-grip-inspection'}>{part(housing,<>{extrude(housing,shapes.female,0,8.4,'#293342')}{boot(housing,8.4,color)}</>)}</group>
 </>:<>
  {part(metal,core(metal,2,4))}
  <group position={inspectContact?[12,0,0]:[0,0,0]} name={id+'-sleeve-inspection'}>{part(sleeve,p.location==='pack'?<mesh castShadow><latheGeometry args={[shapes.packSleeve,40]}/>{material(sleeve,color)}</mesh>:extrude(sleeve,shapes.motorSleeve,.5,3.5,color))}</group>
 </>}
 </group>;
}
