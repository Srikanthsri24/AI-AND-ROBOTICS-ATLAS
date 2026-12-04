import{useRef,type RefObject}from'react';
import{useFrame,useThree}from'@react-three/fiber';
import{Vector3,Mesh,type Object3D}from'three';
import{solarMechanicalActorNames,solarMechanicalActorPose,solarMechanicalAdvance,type SolarMechanicalState}from'../data/solar-meter-assembly';
const noHit:Mesh['raycast']=()=>{};
/** Stage the real existing component meshes; nothing is replaced by symbols. */
export default function SolarMeterMechanicalActors({state,onUpdate}:{state:RefObject<SolarMechanicalState>;onUpdate:(s:SolarMechanicalState)=>void}){
 const{scene}=useThree(),actors=useRef<{o:Object3D;position:Vector3;rotationY:number;surfaces:{mesh:Mesh;raycast:Mesh['raycast']}[]}[]>([]),last=useRef('');
 useFrame((_,dt)=>{if(document.hidden)return;if(!actors.current.length){const found=solarMechanicalActorNames.map(name=>scene.getObjectByName(name));if(found.some(o=>!o))return;actors.current=found.map(o=>{const surfaces:{mesh:Mesh;raycast:Mesh['raycast']}[]=[];o!.traverse(m=>{if(m instanceof Mesh)surfaces.push({mesh:m,raycast:m.raycast});});return{o:o!,position:o!.position.clone(),rotationY:o!.rotation.y,surfaces};});}
 state.current=solarMechanicalAdvance(state.current,Math.min(dt,.05)*1000);for(const a of actors.current){const pose=solarMechanicalActorPose(a.o.name,state.current);a.o.visible=pose.visible;for(const surface of a.surfaces)surface.mesh.raycast=pose.visible?surface.raycast:noHit;a.o.position.copy(a.position);a.o.position.y+=pose.lift;a.o.rotation.y=a.rotationY+pose.rotationY;}
 const key=state.current.step+'/'+Math.round(state.current.progress*100)+'/'+state.current.playing;if(last.current!==key){last.current=key;onUpdate(state.current);}
 },-.05);return null;
}
