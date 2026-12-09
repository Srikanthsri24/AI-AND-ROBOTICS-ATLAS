import{useMemo,useRef,type ReactNode,type RefObject}from'react';import{useFrame,type ThreeEvent}from'@react-three/fiber';import{Group,Path,Shape,type Mesh,type TubeGeometry}from'three';import{rewriteCubeSatTube}from'./cubesat-tube-motion';import{roomUsbChannels}from'../data/room-usb';import{lineUsbPose,type LineUsbMotion}from'../data/line-usb';
const opt=(depth:number)=>({depth,bevelEnabled:false,curveSegments:32}),bSettings=opt(7.4),aSettings=opt(10);
function rectangle(w:number,h:number,y=0){const s=new Shape();s.moveTo(-w/2,y-h/2);s.lineTo(w/2,y-h/2);s.lineTo(w/2,y+h/2);s.lineTo(-w/2,y+h/2);s.closePath();return s;}
function hole(s:Shape,w:number,h:number,y=0){const p=new Path();p.moveTo(-w/2,y-h/2);p.lineTo(-w/2,y+h/2);p.lineTo(w/2,y+h/2);p.lineTo(w/2,y-h/2);p.closePath();s.holes.push(p);}
/** A project-specific upward-exit USB-B lead and rear USB-A bank plug.
 * Contact metals and insulation remain separate selectable solids. */
export default function LineUsbHardware({selected='',choose=()=>{},motion}:{selected?:string;choose?:(id:string,e?:ThreeEvent<MouseEvent>)=>void;motion?:RefObject<LineUsbMotion>}){
 const root=useRef<Group>(null),last=useRef(''),initial=useMemo(()=>lineUsbPose({unoWithdrawal:16,bankWithdrawal:16}),[]),shapes=useMemo(()=>{const b=new Shape();[[-5,.9],[5,.9],[5,7.85],[3.5,9.25],[-3.5,9.25],[-5,7.85]].forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.closePath();const h=new Path();[[-4.7,1.2],[-4.7,7.7],[-3.35,8.95],[3.35,8.95],[4.7,7.7],[4.7,1.2]].forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath();b.holes.push(h);const a=rectangle(11.8,4.4);hole(a,11.1,3.7);const port=rectangle(13,5.6);hole(port,12.2,4.8);const wall=rectangle(90,8,8);hole(wall,13.2,5.8,8);return{b,a,port,wall};},[]);
 useFrame(()=>{if(!root.current)return;const m=motion?.current??{unoWithdrawal:16,bankWithdrawal:16},key=m.unoWithdrawal+'/'+m.bankWithdrawal;if(last.current===key)return;const p=lineUsbPose(m);root.current.getObjectByName('lf-usb-b-unit')!.position.set(...p.uno.toArray());root.current.getObjectByName('lf-usb-a-unit')!.position.set(...p.bank.toArray());rewriteCubeSatTube((root.current.getObjectByName('lf-usb-cord-solid') as Mesh<TubeGeometry>).geometry,p.curve);last.current=key;},-.3);
 const color=(id:string,c:string)=>selected===id?'#b78be8':c,mat=(id:string,c:string,metalness=0)=><meshStandardMaterial color={color(id,c)} metalness={metalness} roughness={metalness?.32:.6}/>,tag=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>,box=(id:string,name:string,p:[number,number,number],size:[number,number,number],c:string,metalness=0)=><mesh key={name} name={name} position={p} castShadow><boxGeometry args={size}/>{mat(id,c,metalness)}</mesh>;
 return <group ref={root} name="lf-usb-hardware">
 {tag('lf-usb-cord',<mesh name="lf-usb-cord-solid" castShadow><tubeGeometry args={[initial.curve,200,1.5,12,false]}/>{mat('lf-usb-cord','#34496b')}</mesh>)}
 <group name="lf-usb-b-unit" position={initial.uno}>
 {tag('lf-usb-b-shield',<mesh name="lf-usb-b-shield-solid" position={[-12,0,0]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shapes.b,bSettings]}/>{mat('lf-usb-b-shield','#b6c0cf',.85)}</mesh>)}
 {tag('lf-usb-b-insert',<>{box('lf-usb-b-insert','lf-usb-b-rear-carrier',[-10.3,4.4,0],[2.8,6.2,9],'#d4ceba')}{box('lf-usb-b-insert','lf-usb-b-bottom-carrier',[-8.15,1.5375,0],[7.1,.575,8],'#d4ceba')}{box('lf-usb-b-insert','lf-usb-b-top-carrier',[-8.15,5.475,0],[7.1,.6,8],'#d4ceba')}</>)}
 {tag('lf-usb-b-grip',<>{box('lf-usb-b-grip','lf-usb-b-grip-solid',[-16.5,5.3,0],[9,12,13],'#34496b')}<mesh name="lf-usb-b-relief" position={[-16.5,14.3,0]}><cylinderGeometry args={[1.8,4,6,32]}/>{mat('lf-usb-b-grip','#34496b')}</mesh></>)}
 {roomUsbChannels.map(c=>tag('lf-usb-b-'+c.key,box('lf-usb-b-'+c.key,'lf-usb-b-finger-'+c.pin,[-7.1,c.y,c.z],[2.8,.1,.55],'#c8ad69',.8)))}
 </group>
 <group name="lf-usb-a-unit" position={initial.bank} rotation={[0,Math.PI/2,0]}>
 {tag('lf-usb-a-shield',<mesh name="lf-usb-a-shield-solid" position={[-8,0,0]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shapes.a,aSettings]}/>{mat('lf-usb-a-shield','#b6c0cf',.85)}</mesh>)}
 {tag('lf-usb-a-insert',box('lf-usb-a-insert','lf-usb-a-carrier',[-2.9,.3,0],[9.8,1.4,10],'#d4ceba'))}
 {tag('lf-usb-a-grip',<>{box('lf-usb-a-grip','lf-usb-a-grip-solid',[8,0,0],[12,8,14],'#34496b')}<mesh name="lf-usb-a-relief" position={[20,0,0]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[1.8,4,12,32]}/>{mat('lf-usb-a-grip','#34496b')}</mesh></>)}
 {roomUsbChannels.map(c=>tag('lf-usb-a-'+c.key,box('lf-usb-a-'+c.key,'lf-usb-a-finger-'+c.pin,[-3.3,-.475,c.hostZ],[8.2,.15,.8],'#c8ad69',.8)))}
 </group>
 </group>;
}
