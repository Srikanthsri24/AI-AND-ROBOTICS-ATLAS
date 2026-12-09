import{useRef,type ReactNode}from'react';
import{useFrame,type ThreeEvent}from'@react-three/fiber';
import{Group}from'three';
import{blePadBoardAt}from'../data/ble-pad-layout';
import{espDevkitPoint as at,espDevkitThickness}from'../data/esp32-devkitc-geometry';
export const blePadMicroParts=new Map([
 ['shield','Micro-B plug shield','The hollow metal shell aligns with the keyed board socket. Hold the grip and move straight along the socket axis.'],
 ['carrier','Micro-B contact insulator','This upper insulating carrier supports the five separate gold fingers. It fits above the socket tongue and keeps adjacent contacts apart. In inspection, the same shield and carrier are lifted aside so the actual fingers remain visible.'],
 ['grip','Micro-B moulded grip','Hold this insulated grip when fitting or removing the plug. The data cable leaves through the ribbed strain relief. Hold this grip rather than pulling the jacket.'],
 ['relief','Micro-B strain relief','Flexible ribs spread bending away from the cable exit. The prepared data cable joins this actual exit to the computer-end strain relief.'],
 ...['VBUS · 5 V','D− · USB data','D+ · USB data','ID · left unused','GND · USB return'].map((label,i)=>['contact-'+i,label,i===3?'The ID contact stays unused in this Micro-B device connection.':`This actual plug finger meets its own socket contact: ${label}. Contact overlap alone does not establish a powered source or USB protocol.`]),
].map(([suffix,label,description])=>{const id='bp-micro-'+suffix;return[id,{id,label,description}];}));
/** Source-board frame and scale are identical to BlePadHardware. Withdrawal
 * moves retained plug solids along the actual socket axis, in millimetres. */
export default function BlePadMicroPlug({selected,choose,motion}:{selected:string;choose:(id:string,e?:ThreeEvent<MouseEvent>)=>void;motion:{current:number}}){
 const mover=useRef<Group>(null),shell=useRef<Group>(null),carrier=useRef<Group>(null),inspect=selected.startsWith("bp-micro-contact-");useFrame(()=>{if(mover.current)mover.current.position.z=-.04+motion.current/50;if(shell.current)shell.current.position.set(inspect?.22:0,inspect?.12:0,0);if(carrier.current)carrier.current.position.set(inspect?-.22:0,inspect?.12:0,0);},-.3);
 const tag=(suffix:string,node:ReactNode)=>{const id='bp-micro-'+suffix;return<group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id,e);}}>{node}</group>;};
 const box=(suffix:string,name:string,p:[number,number,number],size:[number,number,number],color:string,metalness=0)=><mesh key={name} name={name} position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={selected==='bp-micro-'+suffix?'#bd95f4':color} metalness={metalness} roughness={metalness?.3:.55}/></mesh>;
 return<group position={blePadBoardAt} rotation={[0,Math.PI,0]} scale={50}><group position={at(13.9446,-.30,espDevkitThickness/2+.025)}><group ref={mover} name="bp-micro-mover" position={[0,-.002,-.04+motion.current/50]} rotation={[0,Math.PI,0]}>
 <group ref={shell} name="bp-micro-shield-inspection">{tag('shield',[-1,1].flatMap(side=>[box('shield','bp-micro-wall-'+side,[side*.0585,0,.005],[.003,.026,.11],'#b9c3c5',.8),box('shield','bp-micro-plate-'+side,[0,side*.0115,.005],[.114,.003,.11],'#b9c3c5',.8)]))}</group>
 <group ref={carrier} name="bp-micro-carrier-inspection">{tag('carrier',box('carrier','bp-micro-carrier-solid',[0,.008,.01],[.105,.004,.09],'#d7d1c3'))}</group>
 {tag('grip',box('grip','bp-micro-grip-solid',[0,0,-.14],[.16,.07,.18],'#604d91'))}
 {tag('relief',[box('relief','bp-micro-relief-core',[0,0,-.246],[.048,.045,.03],'#604d91'),...[0,1,2,3].map(i=>box('relief','bp-micro-relief-'+i,[0,0,-.23-i*.009],[.070-i*.006,.065-i*.006,.008],'#604d91'))])}
 {[-2,-1,0,1,2].map((i,index)=>tag('contact-'+index,box('contact-'+index,'bp-micro-finger-'+index,[-i*.013,.00475,.015],[.005,.0025,.08],'#c7b77b',.8)))}
 </group></group></group>;
}
