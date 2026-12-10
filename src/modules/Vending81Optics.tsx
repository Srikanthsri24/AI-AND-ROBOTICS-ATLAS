import{useMemo,type ReactNode}from'react';
import type{ThreeEvent}from'@react-three/fiber';
import{Path,Shape,Vector3,Raycaster,type Object3D}from'three';
import{vending81Parts}from'../data/vending81-layout';
const tokenOptions={depth:1.2,bevelEnabled:false,curveSegments:48},spacerOptions={depth:2.5,bevelEnabled:false,curveSegments:32};
const entries=[
 ['v81-token-guide','Classroom token guide','The side-mounted guide holds a uniform washer between two open rails. Its off-centre optical path crosses the solid rim rather than the central hole.'],
 ['v81-token-floor','Token collection ledge','The lower ledge catches the classroom washer after its passage. Clear the token and reload explicitly; this preview does not take money.'],
 ['v81-token-washer','Uniform classroom washer','A separate bored washer falls under gravity in the token guide. One continuous interruption is debounced as one token; the centre hole is deliberately outside the optical path.'],
 ['v81-token-emitter','Token infrared emitter','The emitter lens faces the receiver across the token guide. The token rim must physically cross this finite optical segment. Power and receiver wiring are not fitted in this private optical study.'],
 ['v81-token-receiver','Token optical receiver','The opposing receiver sees the actual lens-to-lens path. Its eventual active-low signal connects to Uno D2 with the configured pull-up.'],
 ['v81-chute-emitter','Shared chute infrared emitter','This side-mounted emitter faces through the cabinet wall opening, across the common collection path. A released can interrupts this path after it leaves its lane.'],
 ['v81-chute-receiver','Shared chute optical receiver','This receiver looks through the opposing wall opening. Its eventual active-low output connects to D3; elapsed servo time is not evidence of a can passage.'],
]as const;for(const[id,label,description]of entries)vending81Parts.set(id,{id,label,description});
type Pick=(id:string,e?:ThreeEvent<MouseEvent>)=>void;
export const v81OpticalPaths={token:{from:[112,100,62],to:[112,100,78]},chute:{from:[-100,50,80],to:[100,50,80]}}as const;
export default function Vending81Optics({selected,choose,tokenY}:{selected:string;choose:Pick;tokenY:number}){
 const washer=useMemo(()=>{const s=new Shape();s.absarc(0,0,7,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,2.5,0,Math.PI*2,true);s.holes.push(h);return s;},[]);
 const spacer=useMemo(()=>{const s=new Shape();s.absarc(0,0,3,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,2,0,Math.PI*2,true);s.holes.push(h);return s;},[]);
 const tint=(id:string,color:string)=>selected===id?'#bd95f4':color,owner=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;
 const box=(p:[number,number,number],size:[number,number,number],color:string)=><mesh position={p} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.6}/></mesh>;
 function sensor(id:string,point:readonly[number,number,number],rotation:[number,number,number]){return owner(id,<group position={[...point]} rotation={rotation}>{id.includes('chute')&&<mesh position={[0,0,0]}><extrudeGeometry args={[spacer,spacerOptions]}/><meshStandardMaterial color={tint(id,'#5b4878')} roughness={.65}/></mesh>}{box([0,0,-4],[10,8,8],tint(id,'#303341'))}<mesh name={id+'-lens'} position={[0,0,.1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.6,1.6,.2,24]}/><meshPhysicalMaterial color={tint(id,'#6c385d')} roughness={.17} clearcoat={1}/></mesh>{[-3.4,3.4].map(x=><mesh key={x} position={[x,0,.04]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.6,.6,.12,12]}/><meshStandardMaterial color={tint(id,'#8792a4')} metalness={.8} roughness={.3}/></mesh>)}</group>);}
 return<group name="v81-optics">
 {owner('v81-token-guide',<>{[58,82].map(z=><group key={z}>{box([107.5,95,z],[20,2,8],tint('v81-token-guide','#a38ab9'))}</group>)}{box([97.5,108,70],[6,68,24],tint('v81-token-guide','#a38ab9'))}{[99.9,115.1].map(x=><group key={x}>{box([x,108,70],[.8,68,4],tint('v81-token-guide','#a993c2'))}</group>)}</>)}
 {owner('v81-token-floor',box([107.5,69,70],[16,2,16],tint('v81-token-floor','#a993c2')))}
 {owner('v81-token-washer',<mesh name="v81-token-washer-solid" position={[107.5,tokenY,69.4]} castShadow><extrudeGeometry args={[washer,tokenOptions]}/><meshStandardMaterial color={tint('v81-token-washer','#bdc6ce')} metalness={.8} roughness={.28}/></mesh>)}
 {sensor('v81-token-emitter',v81OpticalPaths.token.from,[0,0,0])}{sensor('v81-token-receiver',v81OpticalPaths.token.to,[0,Math.PI,0])}
 {sensor('v81-chute-emitter',v81OpticalPaths.chute.from,[0,Math.PI/2,0])}{sensor('v81-chute-receiver',v81OpticalPaths.chute.to,[0,-Math.PI/2,0])}
 </group>;
}
/** Finite lens-to-lens rays read only opaque physical geometry. Labels and the
 * optional transparent window are excluded; no requested vend state is used. */
export function vending81ObserveOptics(root:Object3D){root.updateWorldMatrix(true,true);const observe=(which:'token'|'chute')=>{const emitter=root.getObjectByName('v81-'+which+'-emitter-lens'),receiver=root.getObjectByName('v81-'+which+'-receiver-lens');if(!emitter||!receiver)return{blocked:true,aligned:false};const axis=new Vector3(0,1,0).transformDirection(emitter.matrixWorld),receiverAxis=new Vector3(0,1,0).transformDirection(receiver.matrixWorld),from=emitter.localToWorld(new Vector3(0,.1,0)),to=receiver.localToWorld(new Vector3(0,.1,0)),delta=to.clone().sub(from),length=delta.dot(axis),radius=(receiver as any).geometry.parameters.radiusTop,perpendicular=delta.clone().addScaledVector(axis,-length).length(),aligned=length>0&&axis.dot(receiverAxis)<-.999&&perpendicular<radius;if(!aligned)return{blocked:true,aligned:false};const ray=new Raycaster(from,axis,.05,length-.05),targets:Object3D[]=[];root.traverse((o:any)=>{if(!o.isMesh||'text'in o)return;let owner='';for(let p:any=o;p;p=p.parent){if(!p.visible)return;if(!owner&&p.userData.partId)owner=String(p.userData.partId);}if(owner==='v81-window'||owner.endsWith('-emitter')||owner.endsWith('-receiver'))return;targets.push(o);});return{blocked:ray.intersectObjects(targets,false).length>0,aligned:true};};const token=observe('token'),chute=observe('chute');return{token:token.blocked,chute:chute.blocked,tokenAligned:token.aligned,chuteAligned:chute.aligned};}
