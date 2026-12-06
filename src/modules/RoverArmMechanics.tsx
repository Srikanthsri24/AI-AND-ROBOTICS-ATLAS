import{raArmAnchors}from'../data/rover-arm-anchors';
import {memo,useMemo,useLayoutEffect,useRef,type ReactNode} from 'react';
import type {ThreeEvent} from '@react-three/fiber';
import {Shape,Path,Mesh,type Group} from 'three';
import{raGrip,raGripFinger,raGripPinion,raGripTooth,raGripToothX,raGripRackZ}from'../data/rover-arm-gripper';
import{raArmAssemblyPart,type RaArmAssembly}from'../data/rover-arm-assembly';
import{floodVisible}from'../data/flood-surface';
import Servo from './RoverArmServoParts';
import {raServoMounts} from '../data/rover-arm-servo';
import {raArmDimensions as D,raArmNeutral} from '../data/rover-arm-mechanics';

type Props={selected:string;choose:(id:string)=>void;angles?:readonly number[];assembly?:RaArmAssembly};
const nutOptions={depth:2,bevelEnabled:false};
const plateOptions={depth:2.4,bevelEnabled:false},baseOptions={depth:D.baseThickness,bevelEnabled:false},rackOptions={depth:5,bevelEnabled:false},hubOptions={depth:4.4,bevelEnabled:false};
function bore(s:Shape,x:number,y:number,r:number){const p=new Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p);}
function rect(w:number,h:number,x=0,y=0){const s=new Shape();s.moveTo(x-w/2,y-h/2);s.lineTo(x+w/2,y-h/2);s.lineTo(x+w/2,y+h/2);s.lineTo(x-w/2,y+h/2);s.closePath();return s;}
function hornPlate(w:number,h:number,cx=0,cz=0){const s=rect(w,h,cx,-cz);bore(s,0,0,2.3);for(const[x,z]of[[7.2,0],[-7.2,0],[0,7.2],[0,-7.2]])bore(s,x,-z,1.6);return s;}
function parts(){const cradle=rect(62,31,10.5),aperture=new Path();aperture.moveTo(-10.1,-10.1);aperture.lineTo(31.1,-10.1);aperture.lineTo(31.1,10.1);aperture.lineTo(-10.1,10.1);aperture.closePath();cradle.holes.push(aperture);for(const[x,,z]of raServoMounts)bore(cradle,x,-z,1.35);const base=new Shape();base.absarc(0,0,D.baseRadius,0,Math.PI*2,false);for(const a of raArmAnchors)bore(base,a.x,-a.z,3.3);const link=(length:number)=>{const s=new Shape();s.moveTo(-12.5,0);s.absarc(0,0,12.5,Math.PI,Math.PI*2,false);s.lineTo(12.5,length-15.1);s.quadraticCurveTo(12.5,length-13.1,10.5,length-13.1);s.lineTo(-10.5,length-13.1);s.quadraticCurveTo(-12.5,length-13.1,-12.5,length-15.1);s.closePath();bore(s,0,0,2.3);for(const y of[-7.2,7.2])bore(s,0,y,1.6);for(const x of[-7.2,7.2])bore(s,x,0,1.6);for(let y=24;y<length-14;y+=20)bore(s,0,y,5);return s;};const pinion=raGripPinion();const palm=rect(82,42,5.5);bore(palm,0,0,5.8);const hub=new Shape();hub.absarc(0,0,3.8,0,Math.PI*2,false);bore(hub,0,0,2.3);const nut=new Shape();for(let n=0;n<6;n++){const a=-Math.PI/2+n*Math.PI/3;n?nut.lineTo(2.3*Math.cos(a),2.3*Math.sin(a)):nut.moveTo(2.3*Math.cos(a),2.3*Math.sin(a));}nut.closePath();bore(nut,0,0,1.2);return{cradle,base,palm,hub,nut,baseHorn:hornPlate(68,38,10.5,-3),rollHorn:hornPlate(25,38,0,-6.75),upper:link(D.upperLink),fore:link(D.forearm),wrist:link(D.wrist),pinion,leftTooth:raGripTooth(-1),rightTooth:raGripTooth(1)};}

/** Detailed authored mechanical hierarchy. Angles are calibrated mechanical pose,
 * never a claim that a particular microsecond pulse produces this position. */
function RoverArmMechanics({selected,choose,angles=raArmNeutral,assembly}:Props){
 const root=useRef<Group>(null);useLayoutEffect(()=>{const saved:{mesh:Mesh;raycast:Mesh['raycast']}[]=[];root.current?.traverse(o=>{if(o instanceof Mesh){const original=o.raycast;saved.push({mesh:o,raycast:original});o.raycast=(...args)=>{if(floodVisible(o))original.apply(o,args);};}});return()=>saved.forEach(({mesh,raycast})=>{mesh.raycast=raycast;});},[]);
 const s=useMemo(parts,[]),a=(i:number)=>angles[i]??raArmNeutral[i];
 const mat=(id:string,color='#333942',metal=.75)=>({color:selected===id?'#c4a2ff':color,metalness:metal,roughness:.34});
 const fit=(id:string)=>assembly?raArmAssemblyPart(assembly,id):{visible:true,progress:1};
 const lift=(p:number)=>60*(1-p*p*(3-2*p));
 const offset=(id:string,p:number):[number,number,number]=>{const n=lift(p);if(['ra-arm-elbow-cradle','ra-arm-pitch-cradle'].includes(id))return[0,-n,0];return id.endsWith('-finger')?[id.includes('-left-')?-n:n,0,0]:['shoulder','elbow','pitch'].some(j=>id===`ra-arm-${j}-link`)?[0,0,n]:[0,n,0];};
 const tag=(id:string,node:ReactNode)=><group visible={fit(id).visible} position={offset(id,fit(id).progress)} name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,p:[number,number,number],size:[number,number,number],color?:string,metal?:number)=><mesh position={p}><boxGeometry args={size}/><meshStandardMaterial {...mat(id,color,metal)}/></mesh>;
 // Cancel the screw group's lift for nuts, then approach from 12 mm below.
 // Keeping that travel short clears the base fixture while the screws enter above.
 const cradle=(joint:string)=>{const id=`ra-arm-${joint}-cradle`,bolts=`ra-arm-${joint}-bolts`;return <>
 {tag(id,<mesh position={[0,-19,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[s.cradle,plateOptions]}/><meshStandardMaterial {...mat(id)}/></mesh>)}
 {tag(bolts,<>{raServoMounts.map(([x,,z],i)=><group key={i} position={[x,-16,z]}><mesh><cylinderGeometry args={[1.15,1.15,9,16]}/><meshStandardMaterial {...mat(bolts,'#aab4bd')}/></mesh><mesh position={[0,3,0]}><cylinderGeometry args={[2.4,2.4,.7,24]}/><meshStandardMaterial {...mat(bolts,'#b3bdc6')}/></mesh><mesh position={[0,4,0]}><cylinderGeometry args={[2,2,1.4,6]}/><meshStandardMaterial {...mat(bolts,'#97a5b1')}/></mesh><group name={bolts+'-retaining-nut-'+i} position={[0,-4-lift(fit(bolts).progress)*1.2,0]} rotation={[0,fit(bolts).progress===1?0:fit(bolts).progress*Math.PI*8,0]}><mesh position={[0,-1,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[s.nut,nutOptions]}/><meshStandardMaterial {...mat(bolts,'#b3bdc6')}/></mesh></group></group>)}</>)}
 </>;};
 const servo=(joint:string,angle:number)=>{const id=`ra-arm-${joint}-servo`,body=fit(id),horn=fit(id+'-horn');return <><group visible={body.visible} position={[0,lift(body.progress),0]}><Servo prefix={id} selected={selected} choose={choose} angle={angle} hornFit={horn.visible?horn.progress:0} leadVisible={false}/></group>{cradle(joint)}</>;};
 const flatLink=(joint:string,shape:Shape,length:number)=>{const id=`ra-arm-${joint}-link`,back=(joint==='pitch'?0:D.jointStack)-16.6;return tag(id,<><mesh position={[0,0,3.6]}><extrudeGeometry args={[shape,plateOptions]}/><meshStandardMaterial {...mat(id)}/></mesh>{box(id,[0,length-14.3,(back+7)/2],[25,2.4,7-back])}{[[7.2,0],[-7.2,0],[0,7.2],[0,-7.2]].map(([x,y],i)=><group key={i} position={[x,y,3.6]} rotation={[Math.PI/2,0,0]}><mesh><cylinderGeometry args={[1.3,1.3,8,16]}/><meshStandardMaterial {...mat(id,'#aab4bd')}/></mesh><mesh position={[0,3.8,0]}><cylinderGeometry args={[2.3,2.3,1.5,6]}/><meshStandardMaterial {...mat(id,'#b3bdc6')}/></mesh></group>)}</>);};
 const horizontalHorn=(id:string,shape:Shape)=><><mesh position={[0,3.6,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shape,plateOptions]}/><meshStandardMaterial {...mat(id)}/></mesh>{[[7.2,0],[-7.2,0],[0,7.2],[0,-7.2]].map(([x,z],i)=><group key={i} position={[x,3,z]}><mesh><cylinderGeometry args={[1.3,1.3,8,16]}/><meshStandardMaterial {...mat(id,'#aab4bd')}/></mesh><mesh position={[0,3.75,0]}><cylinderGeometry args={[2.3,2.3,1.5,6]}/><meshStandardMaterial {...mat(id,'#b3bdc6')}/></mesh></group>)}</>;
 const finger=(side:-1|1)=>{const id=`ra-arm-${side<0?'left':'right'}-finger`,gap=raGripFinger.openGap-raGrip.radius*a(5),z=-side*raGripRackZ;return <group position={[side*gap,0,z]} name={id+'-slide'}>{tag(id,<>
 {box(id,[side*-13,0,0],[34,5,4])}{raGripToothX(side).map((x,n)=><mesh key={n} position={[x,-2.5,-z]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[side<0?s.leftTooth:s.rightTooth,rackOptions]}/><meshStandardMaterial {...mat(id)}/></mesh>)}
 {box(id,[0,10,0],[5,20,4])}{box(id,[0,19,-z/2],[5,5,Math.abs(z)+5])}{box(id,[0,41,-z],[5,44,10])}{box(id,[-side*raGripFinger.padInset,raGripFinger.padLocalY,-z],[raGripFinger.padThickness,raGripFinger.padHeight,raGripFinger.padDepth],'#625580',.03)}
 </>)}</group>;};
 return <group ref={root} name="ra-arm-mechanics" userData={{units:'mm',authoredTeachingGeometry:true}}>
 {tag('ra-arm-baseplate',<><mesh rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[s.base,baseOptions]}/><meshStandardMaterial {...mat('ra-arm-baseplate','#373c47')}/></mesh>{[-18,39].flatMap(x=>[-13,13].map(z=><group key={x+':'+z}>{box('ra-arm-baseplate',[x,17,z],[3,24,3])}</group>))}</>)}
 <group position={[0,48,0]}>{servo('base',a(0))}<group name="ra-arm-base-output" rotation={[0,a(0),0]}>
 {tag('ra-arm-base-link',<>{horizontalHorn('ra-arm-base-link',s.baseHorn)}{[-21.7,42.7].map(x=>box('ra-arm-base-link',[x,22,-17],[2.4,32,2.4]))}{box('ra-arm-base-link',[10.5,D.shoulderHeight-48-16.7,-28],[62,2.4,30])}</>)}
 <group position={[0,D.shoulderHeight-48,0]}>
 <group rotation={[Math.PI/2,0,0]}>{servo('shoulder',a(1))}</group>
 <group name="ra-arm-shoulder-output" rotation={[0,0,a(1)]}>
 {flatLink('shoulder',s.upper,D.upperLink)}
 <group position={[0,D.upperLink,D.jointStack]}><group rotation={[Math.PI/2,0,0]}>{servo('elbow',a(2))}</group>
 <group name="ra-arm-elbow-output" rotation={[0,0,a(2)]}>
 {flatLink('elbow',s.fore,D.forearm)}
 <group position={[0,D.forearm,D.jointStack]}><group rotation={[Math.PI/2,0,0]}>{servo('pitch',a(3))}</group>
 <group name="ra-arm-pitch-output" rotation={[0,0,a(3)]}>
 {flatLink('pitch',s.wrist,D.wrist)}{tag('ra-arm-pitch-adapter',<>{[-21.7,42.7].map(x=>box('ra-arm-pitch-adapter',[x,D.wrist-17.8,-21.5],[2.4,2.4,68]))}{box('ra-arm-pitch-adapter',[10.5,D.wrist-17.8,11.3],[66.8,2.4,2.4])}{box('ra-arm-pitch-adapter',[0,D.wrist-17.8,8.5],[25,2.4,5])}</>)}
 <group position={[0,D.wrist,D.rollOffset]}>{servo('roll',a(4))}<group name="ra-arm-roll-output" rotation={[0,a(4),0]}>
 {tag('ra-arm-roll-link',<>{horizontalHorn('ra-arm-roll-link',s.rollHorn)}{box('ra-arm-roll-link',[0,(6+D.palm-16.6)/2,-16.7],[25,D.palm-22.6,2.4])}</>)}
 <group position={[0,D.palm,0]}>{servo('grip',a(5))}
 {tag('ra-arm-palm',<><mesh position={[0,4.8,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[s.palm,plateOptions]}/><meshStandardMaterial {...mat('ra-arm-palm')}/></mesh>{[-21.7,42.7].map(x=>box('ra-arm-palm',[x,-6,0],[2.4,24,28]))}{[-1,1].map(side=><group key={side}>{box('ra-arm-palm',[0,11,side*15],[70,8,2.4])}{[-22.5,22.5].map(x=><group key={x}>{box('ra-arm-palm',[x,11,side*5],[25,8,2.4])}</group>)}</group>)}</>)}
 <group rotation={[0,a(5),0]}>{tag('ra-arm-pinion',<><mesh position={[0,8,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[s.pinion,plateOptions]}/><meshStandardMaterial {...mat('ra-arm-pinion','#9cabb9')}/></mesh><mesh position={[0,3.6,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[s.hub,hubOptions]}/><meshStandardMaterial {...mat('ra-arm-pinion','#9cabb9')}/></mesh></>)}</group>
 <group position={[0,raGripFinger.rackLift,0]}>{finger(-1)}{finger(1)}</group>
 </group></group></group></group></group></group></group></group></group></group></group>
 </group>;
}
export default memo(RoverArmMechanics);
