import type{ReactNode}from'react';
import{Text,RoundedBox}from'@react-three/drei';
import{CatmullRomCurve3,Vector3,Mesh}from'three';
import{classroomUsbPads,classroomUsbPort,classroomUsbPose,type ClassroomElectronicStation}from'../data/classroom-workshop-usb';
import{classroomContact,type ClassroomWorkshop}from'../data/classroom-workshop-runtime';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
type P=[number,number,number];
export default function ClassroomUsbParts({state,station,selected,choose,cutaway=false}:{state:ClassroomWorkshop;station:ClassroomElectronicStation;selected:string;choose:(id:string)=>void;cutaway?:boolean}){
 const computer='class-'+station+'-computer',usb='class-'+station+'-usb',pc:P=station==='switch'?[70,0,-125]:[100,0,-260],port=classroomUsbPort(station),offset=classroomUsbPose(state,station),plug=port.map((v,i)=>v+offset[i])as P;
 const mat=(id:string,c:string,metal=0)=><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metal} roughness={metal?.3:.68}/>;
 const box=(id:string,name:string,at:P,size:P,c:string,metal=0)=><RoundedBox name={name} key={name} position={at} args={size} radius={Math.min(...size)/8} smoothness={2} visible={!(cutaway&&name.includes('-shell-'))} castShadow receiveShadow raycast={cutaway&&name.includes('-shell-')?()=>{}:Mesh.prototype.raycast}><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metal} roughness={metal?.3:.68} transparent={cutaway&&name.includes('-shell-')} opacity={cutaway&&name.includes('-shell-')?.15:1} depthWrite={!(cutaway&&name.includes('-shell-'))}/></RoundedBox>;
 const part=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{node}</group>;
 const text=(value:string,at:P,size:number,width:number,flat=false)=><Text font={font} position={at} rotation={flat?[-Math.PI/2,0,0]:[0,0,0]} fontSize={size} maxWidth={width} color="#e8e1f2" anchorY="top" raycast={()=>{}}>{value}</Text>;
 const reading=state.readings.at(-1),powered=state.powered.includes(station),display=station==='switch'?'classroom_switch.ino\nD2 '+(classroomContact(state)?'LOW':'HIGH')+' · D9 '+(classroomContact(state)?'HIGH':'LOW'):'classroom_range.ino\n115200 baud\n'+(reading?.display??'No reading yet');
 const host:P=[pc[0]-66,3.4,pc[2]],end:P=[plug[0]-16,plug[1],plug[2]];
 const cable=new CatmullRomCurve3([new Vector3(...host),new Vector3(-142,32,pc[2]-45),new Vector3(end[0]-14,30,end[2]-22),new Vector3(...end)]);
 return <>
 {part(computer,<group name={computer+'-placement'} position={pc}>
 {box(computer,computer+'-bottom',[0,1,0],[120,2,85],'#7c7b8c',.55)}
 {box(computer,computer+'-keyboard-deck',[0,5.5,0],[120,1,85],'#9b97aa',.55)}
 {box(computer,computer+'-right',[59.5,3.5,0],[1,3,85],'#7c7b8c',.55)}
 {[-42,42].map(z=>box(computer,computer+'-end-'+z,[0,3.5,z],[120,3,1],'#7c7b8c',.55))}
 {[-24.25,24.25].map(z=>box(computer,computer+'-left-section-'+z,[-59.5,3.5,z],[1,3,36.5],'#7c7b8c',.55))}
 {box(computer,computer+'-port-top',[-59.5,4.9,0],[1,.2,12],'#7c7b8c',.55)}
 {box(computer,computer+'-screen-frame',[0,38,-41],[120,66,4],'#55556c',.45)}
 {box(computer,computer+'-screen',[0,38,-38.8],[111,57,.3],'#24324c')}
 {text('PREPARED CLASSROOM COMPUTER',[0,61,-38.5],3.2,105)}
 {text(powered?display:'USB-B not seated\nConnect the matching Uno',[0,50,-38.5],4,105)}
 {text('Local model · no real USB connection',[0,20,-38.5],2.9,105)}
 {Array.from({length:48},(_,i)=>box(computer,computer+'-key-'+i,[-46+(i%12)*8.4,6.4,-25+Math.floor(i/12)*9],[6.3,.8,6.1],'#5e5c72'))}
 {box(computer,computer+'-touchpad',[0,6.1,21],[35,.2,19],'#aaa4ba')}
 <mesh position={[0,6,-38]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[2,2,106,24]}/>{mat(computer,'#a7a4b4',.6)}</mesh>
 </group>)}
 {part(usb,<><mesh name={usb+'-cord'} castShadow><tubeGeometry args={[cable,64,1.2,10,false]}/>{mat(usb,'#464354')}</mesh>
 <group name={usb+'-plug'} position={plug}>
 {box(usb,usb+'-grip',[-5,0,0],[10,10,11],'#49435c')}
 {[-1,1].map(side=>box(usb,usb+'-shell-side-'+side,[4,0,side*4.35],[8,7.4,.3],'#b4bcc6',.85))}
 {[-1,1].map(side=>box(usb,usb+'-shell-cap-'+side,[4,side*3.85,0],[8,.3,9],'#b4bcc6',.85))}
 {classroomUsbPads.map(p=>{const id=usb+'-contact-'+p.id;return <group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{box(id,id+'-backing',[...p.backing],[5,.3,1.1],'#d7d0ba')}{box(id,id+'-pad',[...p.centre],[...p.size],'#c0ad74',.8)}</group>})}
 <mesh name={usb+'-strain-relief'} position={[-13,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[2.5,2.5,6,24]}/>{mat(usb,'#555063')}</mesh>
 </group>
 <group position={[pc[0]-60,3.4,pc[2]]}>{box(usb,usb+'-host-metal',[1.5,0,0],[3,2.4,9.5],'#afb8c5',.8)}{box(usb,usb+'-host-grip',[-3.5,0,0],[7,6,11],'#49435c')}</group>
 </>)}
 </>;
}
