import type{ClassAssemblyPoses}from'../data/classroom-assembly';
import{memo,useMemo,type ReactNode}from'react';
import{RoundedBox}from'@react-three/drei';
import{CatmullRomCurve3,CurvePath,LineCurve3,QuadraticBezierCurve3,Vector3,Shape,Path,Mesh}from'three';
import{classroomCable,classroomCableLength}from'../data/classroom-cable';
import Breadboard from'./ClassroomBreadboard';
import{classContact,classRailPoint,classRangeNets,type ClassBench,type ClassPoint as P}from'../data/classroom-circuit';
import{unoR3HeaderPoint}from'../data/bluetooth-car-layout';
function ClassroomCircuitParts({bench,selected,choose,cutaway=false,closed=false,buttonTravel=0,powered=false,assembly}:{bench:ClassBench;assembly:ClassAssemblyPoses;selected:string;choose:(id:string)=>void;cutaway?:boolean;closed?:boolean;buttonTravel?:number;powered?:boolean}){
 const mat=(id:string,c:string,metal=0)=><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metal} roughness={metal?.32:.67}/>;
 const part=(id:string,node:ReactNode,key=id)=><group key={key} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{node}</group>;
 const box=(id:string,name:string,at:P,size:P,c:string,metal=0)=><RoundedBox key={name} name={name} position={at} args={size} radius={Math.min(...size)/9} smoothness={2} castShadow>{mat(id,c,metal)}</RoundedBox>;
 const copper=(id:string,name:string,points:P[],radius=.25)=><mesh name={name} castShadow><tubeGeometry args={[new CatmullRomCurve3(points.map(p=>new Vector3(...p))),40,radius,10,false]}/>{mat(id,'#b7bec7',.8)}</mesh>;
 const staged=(id:string,node:ReactNode)=>assembly[id].visible?<group name={'class-stage-'+id} key={id} position={[0,assembly[id].lift,0]}>{node}</group>:null;
 const terminal=(id:string,name:string,at:P)=><group name={name} position={at}>{box(id,name+'-collar',[0,2.5,0],[2,5,2],'#424052')}<mesh name={name+'-pin'}><cylinderGeometry args={[.25,.25,11,16]}/>{mat(id,'#bcaf86',.8)}</mesh></group>;
 // The point marks the socket lip. Plastic stops above it; only the narrow metal pin enters.
 const wire=(id:string,name:string,a:P,b:P,c:string,step:string)=>{const pose=assembly[step];if(!pose.visible)return null;const from:P=[a[0],a[1]+pose.from,a[2]],to:P=[b[0],b[1]+pose.to,b[2]];const aTip:P=[a[0],a[1]+5.5,a[2]],bTip:P=[b[0],b[1]+5.5,b[2]],curve=classroomCable([from[0],from[1]+5.5,from[2]],[to[0],to[1]+5.5,to[2]],classroomCableLength(aTip,bTip,false,step==='range-echo-source'?30:step==='range-ground-source'?-40:0),false);return part(id,<>{terminal(id,name+'-from',from)}{terminal(id,name+'-to',to)}<mesh name={name+'-insulation'} castShadow><tubeGeometry args={[curve,96,.65,10,false]}/>{mat(id,c)}</mesh></>,name);};

 const header=(name:string):P=>{const p=unoR3HeaderPoint(name),at=bench==='switch'?[-70,10,-70]:[-110,10,-250];return[p[0]*50+at[0],p[1]*50+at[1],p[2]*50+at[2]];};
 const shapes=useMemo(()=>{const socket=new Shape();socket.moveTo(-1.2,-1.2);socket.lineTo(1.2,-1.2);socket.lineTo(1.2,1.2);socket.lineTo(-1.2,1.2);socket.closePath();const hole=new Path();hole.moveTo(-.45,-.45);hole.lineTo(-.45,.45);hole.lineTo(.45,.45);hole.lineTo(.45,-.45);hole.closePath();socket.holes.push(hole);return{socket,options:{depth:8,bevelEnabled:false,curveSegments:12}};},[]);
 const resistor=useMemo(()=>{const a=classContact('switch','A11'),b=classContact('switch','A15'),x=(a[0]+b[0])/2,z=a[2];const paths=[-1,1].map(side=>{const hole=side<0?a:b,curve=new CurvePath<Vector3>();curve.add(new LineCurve3(new Vector3(x+side*3.15,13,z),new Vector3(hole[0]-side*.8,13,z)));curve.add(new QuadraticBezierCurve3(new Vector3(hole[0]-side*.8,13,z),new Vector3(hole[0],13,z),new Vector3(hole[0],12.2,z)));curve.add(new LineCurve3(new Vector3(hole[0],12.2,z),new Vector3(hole[0],4.5,z)));return curve;});return{x,z,paths};},[]);
 const ledA=classContact('switch','E15'),ledC=classContact('switch','E16'),buttonLeft=classContact('switch','E24'),buttonRight=classContact('switch','E26'),buttonX=(buttonLeft[0]+buttonRight[0])/2;
 return <group name={'class-'+bench+'-circuit'}>
 {staged(bench+'-board',<Breadboard bench={bench} selected={selected} choose={choose} cutaway={cutaway}/>)}
 {bench==='switch'?<>
 {staged('switch-button',part('class-button',<><group name="class-tactile-body" position={[buttonX,0,0]}>{box('class-button','class-switch-base',[0,12.5,0],[6,3,6],'#29323e')}{box('class-button','class-switch-cover',[0,14.15,0],[6.2,.3,6.2],'#aab5be',.7)}<mesh name="class-button-cap" position={[0,16.5-buttonTravel,0]}><cylinderGeometry args={[1.9,1.9,3,24]}/>{mat('class-button','#424b60')}</mesh></group>{([-1,1]as const).flatMap(bank=>[23,25].map(column=>{const p=classContact('switch',(bank<0?'E':'F')+(column+1));return copper('class-button','class-tactile-leg-'+bank+'-'+column,[[p[0],11,bank*2.5],[p[0],10.5,p[2]],[p[0],8.5,p[2]],[p[0],4.5,p[2]]]);}))}</>))}
 {staged('switch-led',part('class-led',<>{[ledA,ledC].map((p,i)=><mesh key={i} name={i?'class-led-cathode':'class-led-anode'} position={[p[0],11,p[2]]}><cylinderGeometry args={[.25,.25,13,16]}/>{mat('class-led','#b8c0c7',.8)}</mesh>)}<mesh name="class-led-body" position={[(ledA[0]+ledC[0])/2,22,ledA[2]]}><capsuleGeometry args={[2.5,4,8,24]}/><meshStandardMaterial color={selected==='class-led'?'#c4a2ff':'#a33f4d'} emissive="#ff3522" emissiveIntensity={powered&&closed?2.8:0} roughness={.26}/></mesh></>))}
 {staged('switch-resistor',part('class-resistor',<><group position={[resistor.x,13,resistor.z]}><mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[1.15,1.15,6.3,32]}/>{mat('class-resistor','#cdb98e')}</mesh>{['#b8443c','#b8443c','#71503b','#bc9b55'].map((c,i)=><mesh key={i} position={[-2.3+i*1.45,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[1.18,1.18,.5,32]}/>{mat('class-resistor',c)}</mesh>)}</group>{resistor.paths.map((path,i)=><mesh name={'class-resistor-lead-'+i} key={i}><tubeGeometry args={[path,72,.25,12,false]}/>{mat('class-resistor','#b8c0c7',.8)}</mesh>)}</>))}
 {wire('class-switch-d2','class-d2-jumper',header('D2'),classContact('switch','B24'),'#d9b05a','switch-d2')}
 {wire('class-switch-d9','class-d9-jumper',header('D9'),classContact('switch','B11'),'#6398c7','switch-d9')}
 {wire('class-uno-ground','class-uno-ground',header('GND-D'),classRailPoint('switch','front-ground',0),'#364356','switch-ground')}
 {wire('class-led-ground','class-led-ground',classContact('switch','B16'),classRailPoint('switch','front-ground',18),'#364356','switch-led-return')}
 {wire('class-button-ground','class-button-ground',classContact('switch','J24'),classRailPoint('switch','front-ground',23),'#364356','switch-button-return')}
 </>:<>
 {classRangeNets.map((n,i)=>{const id='class-range-'+n.id,source=id+'-source',sensor=id+'-sensor',pose=assembly['range-'+n.id+'-sensor'],shift=-8*pose.from/70,pin:P=[-3.81+i*2.54,0,-300],contact=classContact('range','D'+(n.column+1)),destination:P=[contact[0],contact[1]+pose.to,contact[2]];return <group key={id}>
 {wire(source,id+'-uno',header(n.uno),classContact('range','B'+(n.column+1)),n.color,'range-'+n.id+'-source')}
 {pose.visible&&part(sensor,<><group name={id+'-female'} position={[pin[0],shift,pin[2]]}><mesh name={id+'-female-housing'} position={[0,26.5,0]} rotation={[-Math.PI/2,0,0]} raycast={cutaway?()=>{}:Mesh.prototype.raycast}><extrudeGeometry args={[shapes.socket,shapes.options]}/><meshStandardMaterial color={selected===sensor?'#c4a2ff':'#343646'} transparent={cutaway} opacity={cutaway?.2:1} depthWrite={!cutaway} roughness={.6}/></mesh>{[-1,1].map(side=>box(sensor,id+'-female-clip-'+side,[side*.37,32,0],[.1,4,.5],'#bdaf83',.8))}</group>{terminal(sensor,id+'-sensor-contact',destination)}<mesh name={id+'-sensor-insulation'}><tubeGeometry args={[classroomCable([pin[0],26.5+shift,pin[2]],[contact[0],15.5+pose.to,contact[2]],classroomCableLength([pin[0],26.5,pin[2]],[contact[0],15.5,contact[2]],true,n.id==='vcc'?20:0),true),96,.65,10,false]}/>{mat(sensor,n.color)}</mesh></>)}
 </group>})}

 </>}
 </group>;
}

export default memo(ClassroomCircuitParts);
