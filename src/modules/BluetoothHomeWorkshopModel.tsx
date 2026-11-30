import {memo,useMemo,type ReactNode} from 'react';
import {RoundedBox,Text} from '@react-three/drei';
import {CatmullRomCurve3,Vector3} from 'three';
import Uno from './SoapDispenserUno';
import Radio from './BluetoothWorkshopBoards';
import Breadboard from './ClassroomBreadboard';
import {homePositions,homeLampSpecs,homeHole,homeLeadCurve,homeLeads,homeUsedTies,type HomePoint as P} from '../data/bluetooth-home-geometry';
import {homeLift,homeWireSeat,homeActionProgress,homeSignals,type HomeWorkshop} from '../data/bluetooth-home-workshop';
import unoLayout from '../data/uno-r3-board-layout.json';
const HomeUno=memo(Uno),HomeRadio=memo(Radio);
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function Model({state,selected,choose}:{state:HomeWorkshop;selected:string;choose:(id:string)=>void}){
 const material=(id:string,color:string,metal=0)=><meshStandardMaterial color={selected===id?'#b68be6':color} metalness={metal} roughness={metal?.3:.67}/>;
 const part=(id:string,children:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
 const box=(id:string,name:string,at:P,size:P,color:string,metal=0)=><RoundedBox name={name} key={name} position={at} args={size} radius={Math.min(...size)/9} smoothness={2} castShadow receiveShadow>{material(id,color,metal)}</RoundedBox>;
 const text=(value:string,at:P,size=4,color='#f0e9f7',flat=false)=><Text font={font} position={at} rotation={flat?[-Math.PI/2,0,0]:[0,0,0]} fontSize={size} color={color} raycast={()=>{}} anchorY="middle">{value}</Text>;
 const tube=(id:string,name:string,points:P[],radius:number,color:string,metal=0)=>{const curve=new CatmullRomCurve3(points.map(p=>new Vector3(...p)));return <mesh key={name} name={name} castShadow><tubeGeometry args={[curve,36,radius,10,false]}/>{material(id,color,metal)}</mesh>;};
 const status=state.action?.kind==='command'?homeActionProgress(state):0;
 const signals=homeSignals(state);
 const usbSocket=useMemo(()=>{const e=unoLayout.elements.find(e=>e.name==='X2')!;return[homePositions.uno[0]+(+e.x-34.29),homePositions.uno[1]+5,homePositions.uno[2]+26.67-(+e.y)] as P;},[]);
 return <group name="hb-home-model" userData={{units:'mm',scope:'Authored cutaway LED house; source-based Uno and Adafruit Bluefruit geometry'}}>
 {part('hb-desk',<>{box('hb-desk','hb-base',[55,-6,-35],[340,12,250],'#c1af94')}{box('hb-desk','hb-base-inlay',[55,.15,-35],[334,.3,244],'#e7ddcc')}{[-1,1].flatMap(x=>[-1,1].map(z=>box('hb-desk','hb-foot-'+x+'-'+z,[55+x*145,-14,-35+z*105],[20,5,20],'#545365')))}{text('BLUETOOTH HOME  /  TWO INDEPENDENT LIGHTS',[60,.4,72],5,'#684d85',true)}</>)}
 <group name="hb-house-placement" position={[0,homeLift(state,'house'),0]}>
 {part('hb-house',<>{box('hb-house','hb-house-floor',[73,1.5,-57],[100,3,100],'#b7a080')}{box('hb-house','hb-house-back',[73,30,-106],[100,56,2],'#c7b491')}{box('hb-house','hb-house-left',[24,30,-57],[2,56,100],'#bba480')}{box('hb-house','hb-house-porch-side',[122,12,-57],[2,20,100],'#c2af8a')}{box('hb-house','hb-house-divider',[81,27,-90],[2,50,30],'#c8b694')}{box('hb-house','hb-room-roof-cutaway',[52,59,-92],[58,2,30],'#b29a76')}{box('hb-house','hb-porch-canopy',[102,53,-98],[42,2,18],'#bca787')}{[-1,1].map(x=>box('hb-house','hb-porch-post-'+x,[102+x*17,28,-90],[2,50,2],'#aa9271'))}{text('ROOM / D6',[52,3.2,-12],4,'#5b4669',true)}{text('PORCH / D7',[102,3.2,-12],3.4,'#5b4669',true)}{text('D6',[52,32,-104.8],4,'#72567c')}{text('D7',[102,26,-104.8],4,'#72567c')}{Array.from({length:25},(_,i)=><mesh key={i} position={[26+i*3.8,30,-107.04]}><boxGeometry args={[.45,54,.12]}/>{material('hb-house','#a28d6e')}</mesh>)}</>)}
 </group>
 <group name="hb-uno-placement" position={[homePositions.uno[0],homePositions.uno[1]+homeLift(state,'uno'),homePositions.uno[2]]}>
 {part('hb-uno-pcb',<>{unoLayout.holes.map((h,i)=><group key={i} position={[+h.x-34.29,-4.4,26.67-(+h.y)]}><mesh castShadow><cylinderGeometry args={[2.6,2.6,7.2,6]}/>{material('hb-uno-pcb','#c1b78e',.7)}</mesh><mesh position={[0,5.8,0]}><cylinderGeometry args={[2.8,2.8,1.2,24]}/>{material('hb-uno-pcb','#bfc5cb',.8)}</mesh></group>)}</>)}
 <group scale={50}><HomeUno selected={selected} select={choose} powered={state.power} partPrefix="hb-"/></group>
 </group>
 <group name="hb-radio-placement" position={[homePositions.radio[0],homePositions.radio[1]+homeLift(state,'radio'),homePositions.radio[2]]}>
 {part('hb-radio-pcb',box('hb-radio-pcb','hb-radio-support',[0,-4.4,0],[26,7.2,18],'#efe7d5'))}
 <group scale={1/.03}><HomeRadio kind="bluefruit" selected={selected} select={choose} powered={state.power} connected={state.linked} uart={state.uart} idPrefix="hb-radio" individualHeaders cpuGlyphs/></group>
 </group>
 <group name="hb-breadboard-placement" position={[0,homeLift(state,'breadboard'),0]}><Breadboard bench="switch" selected={selected} choose={choose} origin={homePositions.breadboard} idPrefix="hb-bb-" ties={homeUsedTies}/></group>
 {homeLampSpecs.map(lamp=>{const a=homeHole(lamp.anode),k=homeHole(lamp.cathode),r0=homeHole(lamp.resistor[0]),r1=homeHole(lamp.resistor[1]),center=(r0[0]+r1[0])/2,on=state.power&&state.outputs[lamp.id],id='hb-'+lamp.id;
 return <group name={id+'-placement'} key={lamp.id} position={[0,homeLift(state, (lamp.id+'-led') as 'room-led'|'porch-led')+3,0]}>
 {part(id+'-resistor',<>{tube(id+'-resistor',id+'-r-lead-a',[[r0[0],8,r0[2]],[r0[0],14,r0[2]],[center-3.2,15,r0[2]]],.28,'#babcc0',.85)}{tube(id+'-resistor',id+'-r-lead-b',[[center+3.2,15,r1[2]],[r1[0],14,r1[2]],[r1[0],8,r1[2]]],.28,'#babcc0',.85)}<group position={[center,15,r0[2]]} rotation={[0,0,Math.PI/2]}><mesh castShadow><capsuleGeometry args={[1.2,4,6,16]}/>{material(id+'-resistor','#c1ad88')}</mesh>{['#b64141','#b64141','#76533a','#bfa465'].map((color,i)=><mesh key={i} position={[0,-2.1+i*1.35,0]}><cylinderGeometry args={[1.24,1.24,.45,20]}/>{material(id+'-resistor',color)}</mesh>)}</group></>)}
 {part(id+'-anode',<>{tube(id+'-anode',id+'-anode-leg',[[a[0],8,a[2]],[a[0],20,a[2]],[(a[0]+k[0])/2-.65,22,a[2]]],.25,'#c0bba9',.85)}{box(id+'-anode',id+'-anode-internal',[(a[0]+k[0])/2-.65,23,a[2]],[.6,2,.5],'#b9b5a5',.7)}</>)}
 {part(id+'-cathode',<>{tube(id+'-cathode',id+'-cathode-leg',[[k[0],8,k[2]],[k[0],20,k[2]],[(a[0]+k[0])/2+.65,22,k[2]]],.25,'#c0bba9',.85)}{box(id+'-cathode',id+'-reflector',[(a[0]+k[0])/2+.65,22.8,k[2]],[1.3,1.5,1.1],'#c7c8bc',.75)}</>)}
 {part(id+'-lens',<group position={[(a[0]+k[0])/2,22,a[2]]}><mesh name={id+'-lens-barrel'} position={[0,1.7,0]} castShadow><cylinderGeometry args={[2.5,2.5,3.4,32]}/><meshStandardMaterial color={selected===id+'-lens'?'#b68be6':on?'#fff5cf':'#d9e0dc'} transparent opacity={.76} roughness={.23} emissive="#fff3cc" emissiveIntensity={on?2.2:0}/></mesh><mesh name={id+'-lens-dome'} position={[0,3.4,0]}><sphereGeometry args={[2.5,32,20,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={selected===id+'-lens'?'#b68be6':'#e9e9dc'} roughness={.2} transparent opacity={.78} emissive="#fff3cc" emissiveIntensity={on?2.2:0}/></mesh><mesh name={id+'-lens-rim'}><cylinderGeometry args={[2.9,2.9,.8,32]}/>{material(id+'-lens','#dce0d3')}</mesh>{on&&<pointLight color="#fff0b7" intensity={.008} distance={.15} decay={2}/>}</group>)}
 </group>;})}
 {homeLeads.map(lead=>{const seat=homeWireSeat(state,lead.id);if(!state.wired.includes(lead.id)&&!(state.action?.kind==='wire'&&state.action.id===lead.id))return null;
 const id='hb-wire-'+lead.id,curve=homeLeadCurve(lead,seat),start=curve.getPoint(0),end=curve.getPoint(1),flow=lead.id==='cts'||lead.id==='rts',glow=lead.id==='txo'?signals.incoming:lead.id==='rxi'?signals.reply:lead.id==='cts'?signals.ctsHigh:lead.id==='rts'?signals.rtsHigh:lead.id==='room-feed'?signals.room:lead.id==='porch-feed'?signals.porch:false;
 return part(id,<><mesh name={id+'-insulation'} castShadow><tubeGeometry args={[curve,96,.47,12,false]}/><meshStandardMaterial color={selected===id?'#b68be6':lead.color} emissive={glow?'#ae7ee2':'#000'} emissiveIntensity={glow?.4:0} roughness={.48}/></mesh>{[start,end].map((p,i)=>{const radioEnd=p.x<0&&p.z< -75;return <group key={i} position={p}>{radioEnd?<>{[-1,1].map(side=>box(id,id+'-female-wall-x-'+i+'-'+side,[side*.825,.8,0],[.55,7.2,2.2],'#343748'))}{[-1,1].map(side=>box(id,id+'-female-wall-z-'+i+'-'+side,[0,.8,side*.825],[1.1,7.2,.55],'#343748'))}{[-1,1].map(side=>box(id,id+'-female-contact-'+i+'-'+side,[side*.33,-.4,0],[.12,4.2,.6],'#c0b39a',.85))}{box(id,id+'-female-top-'+i,[0,4.1,0],[2.2,.6,2.2],'#343748')}</>:<>{box(id,id+'-grip-'+i,[0,3.7,0],[1.8,4.4,1.8],'#343748')}<mesh name={id+'-pin-'+i} position={[0,-1.4,0]}><cylinderGeometry args={[.27,.27,5.6,8]}/>{material(id,'#c0b39a',.85)}</mesh></>}</group>;})}{glow&&!flow&&<mesh name={id+'-signal'} position={curve.getPoint((status*5)%1)} raycast={()=>{}}><sphereGeometry args={[1.25,14,12]}/><meshBasicMaterial color="#d8b7ff"/></mesh>}</>);
 })}
 <group name="hb-phone-placement" position={[homePositions.phone[0],homeLift(state,'phone'),homePositions.phone[2]]}>
 {part('hb-phone',<>{box('hb-phone','hb-phone-shell',[0,4,0],[57,8,105],'#272b3d',.55)}{box('hb-phone','hb-phone-screen',[0,8.1,0],[51,.4,94],'#202a45')}{box('hb-phone','hb-phone-camera',[0,8.5,-45],[9,.6,2],'#171f32')}{text('BLE UART',[0,8.5,-34],4,'#dabaff',true)}{text(state.linked?'CONNECTED':'DISCONNECTED',[0,8.5,-23],2.7,state.linked?'#9dd9bf':'#d0bacf',true)}{text(state.phone?`ROOM ${state.phone.room?'ON':'OFF'}`:'ROOM --',[0,8.5,-7],4,'#efe6f5',true)}{text(state.phone?`PORCH ${state.phone.porch?'ON':'OFF'}`:'PORCH --',[0,8.5,5],4,'#efe6f5',true)}{text(state.phoneCurrent?'STATUS CONFIRMED':'READ ? FOR STATUS',[0,8.5,20],2.6,state.phoneCurrent?'#9dd9bf':'#e2c0a1',true)}{text(state.action?.kind==='command'?'SENDING BYTE...':'9600 / 8N1',[0,8.5,35],3,'#a5aec5',true)}</>)}
 </group>
 {state.power&&part('hb-usb',<>{tube('hb-usb','hb-usb-cable',[[usbSocket[0]-12,usbSocket[1],usbSocket[2]],[usbSocket[0]-30,12,usbSocket[2]],[-110,12,20],[-110,12,80]],1.8,'#51425f')}{box('hb-usb','hb-usb-grip',[usbSocket[0]-14,usbSocket[1],usbSocket[2]],[13,7,9],'#494055')}{box('hb-usb','hb-usb-plug',[usbSocket[0]-5,usbSocket[1],usbSocket[2]],[8,6,8],'#b9bfc6',.8)}</>)}
 </group>;
}
export default memo(Model);
