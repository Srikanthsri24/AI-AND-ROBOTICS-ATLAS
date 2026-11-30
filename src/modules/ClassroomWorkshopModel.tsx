import{classAssemblyPoses}from'../data/classroom-assembly';
import CircuitParts from'./ClassroomCircuitParts';
import ClassroomUsbParts from'./ClassroomUsbParts';
import unoLayout from'../data/uno-r3-board-layout.json';
import{memo,useMemo,type ReactNode}from'react';
import{Text,RoundedBox}from'@react-three/drei';
import{Shape,Path}from'three';
import UnoParts from'./SoapDispenserUno';
import Sonar from'./FloodSonarParts';
import{classroomProgress,classroomContact,type ClassroomWorkshop}from'../data/classroom-workshop-runtime';
import{classroomTargetCm,classroomButtonTravel,classroomRoverPose,classroomPulse}from'../data/classroom-workshop-motion';
const Uno=memo(UnoParts);
type P=[number,number,number];const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
export default function ClassroomWorkshopModel({state,selected,choose,cutaway=false}:{state:ClassroomWorkshop;selected:string;choose:(id:string)=>void;cutaway?:boolean}){
 const supportShape=useMemo(()=>{const shape=new Shape();shape.absarc(0,0,3,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,1.6,0,Math.PI*2,true);shape.holes.push(h);return shape;},[]);
 const progress=classroomProgress(state),rover=classroomRoverPose(state),pulse=classroomPulse(state),target=classroomTargetCm(state),top=720;
 const assembly=useMemo(()=>classAssemblyPoses(state),[state.assembled,state.motion?.kind==='assemble'?state.motion.id:null,state.motion?.kind==='assemble'?progress:0]);
 const colour=(id:string,c:string)=>selected===id?'#c4a2ff':c,mat=(id:string,c:string,metal=0)=><meshStandardMaterial color={colour(id,c)} roughness={metal?.3:.68} metalness={metal}/>;
 const part=(id:string,children:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{children}</group>;
 const box=(id:string,name:string,at:P,size:P,c:string,metal=0)=><RoundedBox key={name} name={name} position={at} args={size} radius={Math.min(...size)/8} smoothness={2} castShadow receiveShadow>{mat(id,c,metal)}</RoundedBox>;
 const text=(value:string,at:P,size:number,width:number,flat=false,c='#ece8f5')=><Text font={font} position={at} rotation={flat?[-Math.PI/2,0,0]:[0,0,0]} fontSize={size} maxWidth={width} color={c} anchorY="top" raycast={()=>{}}>{value}</Text>;

 const lift=(id:string)=>state.fitted.includes(id as 'switch')?0:state.motion?.kind==='mount'&&state.motion.station===id?100*(1-progress):100;

 const tables=[{id:'switch',x:-440,z:-180,w:340,d:350},{id:'range',x:0,z:0,w:340,d:750},{id:'route',x:500,z:-100,w:550,d:430}];
 const board=(id:string,at:P)=><group name={id+'board-placement'} position={at}><Uno selected={selected} select={choose} powered={state.powered.includes(id==='cs-'?'switch':'range')} partPrefix={id}/>{part(id+'supports',<group scale={.02}>{unoLayout.holes.map((h,i)=>{const x=+h.x-34.29,z=26.67-(+h.y);return <group key={i} position={[x,0,z]}><mesh name={id+'support-'+i} position={[0,-10,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[supportShape,{depth:9.2,bevelEnabled:false,curveSegments:24}]}/>{mat(id+'supports','#d9d4c9')}</mesh><mesh name={id+'bolt-'+i} position={[0,-4.6,0]}><cylinderGeometry args={[1.5,1.5,10.8,20]}/>{mat(id+'supports','#aeb9c1',.8)}</mesh><mesh name={id+'bolt-head-'+i} position={[0,1.4,0]}><cylinderGeometry args={[2.8,2.8,1.2,6]}/>{mat(id+'supports','#aeb9c1',.8)}</mesh></group>})}</group>)}</group>;
 return <group name="classroom-workshop-model" userData={{units:'mm',scope:'prepared classroom station references'}}>
 {tables.map(t=><group key={t.id} position={[t.x,0,t.z]}>
 {part('class-'+t.id+'-table',<>{box('class-'+t.id+'-table','class-'+t.id+'-top',[0,top-12,0],[t.w,24,t.d],'#c9bdce')}{[-1,1].flatMap(x=>[-1,1].map(z=>box('class-'+t.id+'-table',t.id+'-leg-'+x+'-'+z,[x*(t.w/2-25),348,z*(t.d/2-25)],[25,696,25],'#72788a',.6)))}{text(t.id==='switch'?'01 · SWITCH & LED':t.id==='range'?'02 · MEASURE DISTANCE':'03 · MANUAL ROUTE',[0,top+1,t.d/2-25],9,t.w-20,true,'#5e456e')}</>)}
 <group name={'class-kit-'+t.id} position={[0,top+lift(t.id),0]}>
 {t.id!=='route'&&<ClassroomUsbParts state={state} station={t.id as 'switch'|'range'} selected={selected} choose={choose}/>}
 {t.id==='switch'&&<>
 <group scale={50}>{board('cs-',[-70/50,10/50,-70/50])}</group>
 <CircuitParts assembly={assembly} bench="switch" closed={classroomContact(state)} buttonTravel={classroomButtonTravel(state)} powered={state.powered.includes('switch')} selected={selected} choose={choose} cutaway={cutaway}/>
 </>}
 {t.id==='range'&&<>
 <group scale={50}>{board('cr-',[-110/50,10/50,-250/50])}</group>
 {part('class-sonar-support',<>{box('class-sonar-support','class-sonar-foot',[0,3,-307],[65,6,45],'#69597a')}{[-20,20].map(x=>box('class-sonar-support','class-sonar-upright-'+x,[x,27,-305],[5,42,5],'#7f8495',.6))}</>)}
 <group name="class-sonar-placement" position={[0,45,-300]}><Sonar selected={selected} select={choose} partPrefix="cr-" cpuGlyphs/></group>
 <CircuitParts assembly={assembly} bench="range" selected={selected} choose={choose} cutaway={cutaway}/>
 {part('class-ruler',<>{box('class-ruler','class-metric-rule',[65,.5,23.18],[18,1,620],'#d4c4a2')}{Array.from({length:61},(_,i)=><group key={i} position={[65,1.1,-286.82+i*10]}>{box('class-ruler','class-rule-tick-'+i,[0,0,0],[i%5===0?15:8,.15,.5],'#5d5363')}{[0,25,60].includes(i)&&text(i+' cm',[18,0,0],5,40,true,'#5d4567')}</group>)}</>)}
 {part('class-target',<group name="class-target-placement" position={[0,0,-286.82+target*10]}>{box('class-target','class-target-card',[0,49,1],[90,90,2],'#e0d2b4')}{box('class-target','class-target-foot',[0,2,15],[100,4,35],'#6e7181',.4)}<group rotation={[0,Math.PI,0]}>{text(target.toFixed(1)+' cm',[0,78,.1],7,85,false,'#56485d')}</group>{text(target.toFixed(1)+' cm',[0,78,2.1],7,85,false,'#56485d')}</group>)}
 {pulse&&part('class-pulse',<mesh name="class-sound-marker" position={[0,45,-286.82+pulse.distanceCm*10]}><sphereGeometry args={[5,24,16]}/>{mat('class-pulse',pulse.returning?'#b38cce':'#79b9ca')}</mesh>)}
 </>}
 {t.id==='route'&&<>
 {part('class-grid',<>{Array.from({length:12},(_,i)=>{const row=Math.floor(i/4),col=i%4;return box('class-grid','class-cell-'+row+'-'+col,[(col-1.5)*120,1,(row-1)*120],[116,2,116],'#b3a8c5')})}{text('START →',[-180,2.2,-155],6,100,true,'#503d68')}</>)}
 {part('class-obstacle',box('class-obstacle','class-block',[-60,32,-120],[75,60,75],'#ac7c72'))}
 {part('class-goal',<mesh position={[180,2.2,120]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[32,39,48]}/>{mat('class-goal','#718e81')}</mesh>)}
 <group name="class-route-chassis" position={[rover.x,0,rover.z]} rotation={[0,rover.yaw,0]}>
 {part('class-rover',<>{box('class-rover','class-chassis-lower',[0,29,0],[76,5,54],'#ad9471',.25)}{box('class-rover','class-chassis-upper',[0,43,0],[76,3,54],'#c2b08b',.25)}{[-25,25].flatMap(x=>[-18,18].map(z=><mesh key={x+':'+z} position={[x,36.5,z]}><cylinderGeometry args={[2,2,10,16]}/>{mat('class-rover','#b5bec6',.8)}</mesh>))}{text('MANUAL →',[0,44.6,0],5,70,true,'#554660')}</>)}
 {part('class-axle',<><mesh position={[-15,21,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[2,2,80,24]}/>{mat('class-axle','#aab7c1',.8)}</mesh>{[-22,22].map(z=>box('class-axle','class-axle-block-'+z,[-15,24.5,z],[10,5,8],'#737e8e',.5))}</>)}
 {part('class-tyres',<>{[-35,35].map(z=><group key={z} name={'class-wheel-'+z} position={[-15,21,z]} rotation={[0,0,-rover.roll]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[18,18,8,48]}/>{mat('class-tyres','#303842')}</mesh>{Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return <group key={i} position={[18*Math.cos(a),18*Math.sin(a),0]} rotation={[0,0,a]}>{box('class-tyres','class-tread-'+z+'-'+i,[0,0,0],[1.8,2.3,8.2],'#39414b')}</group>})}<mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[9,9,8.5,32]}/>{mat('class-tyres','#bd9b65',.5)}</mesh></group>)}</>)}
 {part('class-caster',<>{box('class-caster','class-caster-stem',[25,22,0],[7,9,7],'#aab5c0',.8)}<mesh position={[25,9,0]}><sphereGeometry args={[7,24,16]}/>{mat('class-caster','#acb9c6',.85)}</mesh>{[-8,8].map(z=>box('class-caster','class-caster-fork-'+z,[25,15,z],[12,8,2],'#9aa9b8',.7))}</>)}
 </group>
 </>}
 </group></group>)}
 </group>;
}
