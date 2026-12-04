import {useEffect,useMemo,useRef} from 'react';
import {Text} from '@react-three/drei';
import {ExtrudeGeometry,Shape,Path,Group,TubeGeometry,CatmullRomCurve3,Vector3} from 'three';
import Uno from './BluetoothCarUno';
import Radio,{bluetoothBoardParts} from './BluetoothWorkshopBoards';
import LogicWires from './AndroidSnakeLogicWires';
import {SnakePart} from './AndroidSnakePart';
import type {SnakeWireState} from '../data/android-snake-wiring';
import type {SnakeHarnessInsertion} from '../data/android-snake-harness';
import unoLayout from '../data/uno-r3-board-layout.json';
import {bluetoothRadioHeaderNames} from '../data/bluetooth-board-geometry';
import {snakeElectronicsPlacement as placement,snakeBusPositions as bus,snakeUnoContact,snakeRadioContact,snakeServoPortContact,snakeSignalPins,snakeBoardMounts,type SnakeElectricalPoint as Point} from '../data/android-snake-electronics';

const unoParts=[
 ['uno-pcb','Uno R3 board','Holds the AVR controller and its power, upload and pin connections.'],
 ['uno-mcu','ATmega328P controller','Reads commands on D2 and sends servo position pulses on D5, D6 and D9.'],
 ['uno-headers','Uno female sockets','Separate sockets carry signals, logic power and the common ground reference.'],
 ['uno-usb','USB-B logic input','USB powers the Uno and radio. Servo motor current comes from the independent regulated supply.'],
 ['uno-bridge','USB serial interface','Transfers the computer upload and 115200-baud command log.'],
 ['uno-power','Uno power components','Condition the logic supply. The Uno barrel input is unused here.'],
 ['uno-reset','Uno reset button','Restarts the sketch with all three commanded positions at 90 degrees.'],
 ['uno-tracks','Uno copper tracks','The source-layout tracks connect the AVR and the board contacts.'],
 ['uno-programming','Uno ICSP headers','Programming contacts remain unused by this USB-uploaded project.'],
 ['uno-leds','Uno indicators','Shows logic power and upload activity; these LEDs do not indicate servo power.'],
] as const;
export const snakeElectronicsParts=[
 ...unoParts.map(([id,label,what])=>({id:'snake-'+id,label,what,connection:'The Uno is mounted separately on insulating supports. D2 receives the radio; D5, D6 and D9 control joints 1, 2 and 3.'})),
 ...unoLayout.headers.map(pin=>({id:'snake-uno-socket-'+pin.name,label:'Uno '+pin.name+' socket',what:snakeSignalPins.includes(pin.name as typeof snakeSignalPins[number])?'Position pulses leave this socket for the corresponding joint.':pin.name==='D2'?'Receives 9600-baud UART characters from Bluefruit TXO.':pin.name==='5V'?'Supplies only the Bluefruit logic input. The servo positive rail is separate.':pin.net==='GND'?'Common signal ground; board ground sockets share the PCB reference.':'This contact is not wired in this project.',connection:pin.name==='D3'?'Leave D3 unwired: the sketch receives only on SoftwareSerial D2.':'Use the actual labelled socket; a nearby socket is a different connection.'})),
 ...bluetoothBoardParts.filter(([id])=>id.startsWith('radio-')&&id!=='radio-headers').map(([id,label,what])=>({id:'snake-'+id,label,what:what.replace('motor-running','servo-power'),connection:'VIN receives Uno 5 V; GND and CTS share ground; TXO feeds Uno D2. Other UART contacts remain unwired.'})),
 ...bluetoothRadioHeaderNames.map(name=>({id:'snake-radio-headers-pin-'+name,label:'Bluefruit '+name+' pin',what:name==='TXO'?'The breakout transmits received phone characters toward the Uno.':name==='VIN'?'Logic supply input for the breakout regulator.':name==='CTS'?'Ground enables the breakout transmit output.':name==='GND'?'Common logic ground.':'Unused in this receive-only build.',connection:'Match the silkscreen name. The phone link uses UART/Data mode, not local command mode.'})),
 ...(['uno','radio'] as const).map(board=>({id:`${board}-board-fasteners`,label:`${board==='uno'?'Uno':'Radio'} mounting screws`,what:'The retained screws pass through the board mounting holes into its insulating supports.',connection:'Seat the PCB on its supports first. Tighten gently; the board must remain flat.'})),
 ...[0,1,2].map(joint=>({id:`bench-plug-${joint}`,label:`Joint ${joint+1} service bench plugs`,what:'The three separate male ends connect the service harness to the bench receptacle.',connection:'Brown, red and orange must keep their ground, external power and signal order.'})),
 {id:'electronics-mounts' ,label:'Insulating board supports',what:'Hollow insulating supports keep board solder joints above the bench base.',connection:'The screws align with the source-layout mounting holes, with their heads seated above the PCB.'},
 {id:'electronics-base',label:'Insulating electronics base',what:'A separate bench base keeps circuit boards and distribution away from the moving links.',connection:'Insulating supports hold the Uno and radio above the base.'},
 {id:'servo-ground-bus',label:'External supply ground bus',what:'An insulated distribution channel shares the negative supply between all three servos.',connection:'Brown servo conductors and Uno ground share this reference.'},
 {id:'servo-power-bus',label:'External regulated 5 V bus',what:'Distributes the independent regulated servo supply to the three red conductors.',connection:'Keep this positive bus separate from the Uno 5 V socket. Select real distribution hardware rated for combined servo stall current.'},
 ...[0,1,2].map(joint=>({id:`servo-port-${joint}`,label:`Joint ${joint+1} bench connector`,what:'Three independent recessed contacts accept the servo service harness.',connection:`Brown is common ground, red is external 5 V, orange carries Uno ${snakeSignalPins[joint]}.`})),
];
function Box({at,size,color,metal=0}:{at:Point;size:Point;color:string;metal?:number}){return <mesh position={[...at]} castShadow receiveShadow><boxGeometry args={[...size]}/><meshStandardMaterial color={color} metalness={metal} roughness={metal?.35:.67}/></mesh>;}
function VerticalSocket(){
 const geometry=useMemo(()=>{const shape=new Shape();shape.moveTo(-4.5,-3);shape.lineTo(4.5,-3);shape.lineTo(4.5,3);shape.lineTo(-4.5,3);shape.closePath();[-2.54,0,2.54].forEach(x=>{const hole=new Path();hole.absarc(x,0,.95,0,Math.PI*2,true);shape.holes.push(hole);});return new ExtrudeGeometry(shape,{depth:6,bevelEnabled:false,curveSegments:16});},[]);
 const contact=useMemo(()=>{const shape=new Shape();shape.absarc(0,0,.8,0,Math.PI*2,false);const hole=new Path();hole.absarc(0,0,.55,0,Math.PI*2,true);shape.holes.push(hole);return new ExtrudeGeometry(shape,{depth:6,bevelEnabled:false,curveSegments:16});},[]);
 useEffect(()=>()=>{geometry.dispose();contact.dispose();},[geometry,contact]);
 return <><mesh geometry={geometry} rotation={[-Math.PI/2,0,0]} position={[0,18,0]}><meshStandardMaterial color="#272e3e" roughness={.5}/></mesh>{[-2.54,0,2.54].map(x=><group key={x}><mesh geometry={contact} position={[x,18,0]} rotation={[-Math.PI/2,0,0]}><meshStandardMaterial color="#c6a564" metalness={.8} roughness={.3}/></mesh><Box at={[x,16,0]} size={[.6,4,.6]} color="#c6a564" metal={.8}/></group>)}</>;
}
function BoardSupports({fasteners=false,board}:{fasteners?:boolean;board?:string}){
 const geometry=useMemo(()=>{const shape=new Shape();shape.absarc(0,0,2.1,0,Math.PI*2,false);const hole=new Path();hole.absarc(0,0,1.05,0,Math.PI*2,true);shape.holes.push(hole);return new ExtrudeGeometry(shape,{depth:5.2,bevelEnabled:false,curveSegments:20});},[]);useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <>{snakeBoardMounts.filter(mount=>!board||mount.board===board).map(mount=><group name={fasteners?'snake-fastener':undefined} key={mount.id} position={[mount.at[0],0,mount.at[2]]}><>{!fasteners&&<mesh geometry={geometry} position={[0,6,0]} rotation={[-Math.PI/2,0,0]}><meshStandardMaterial color="#d6c8e5" roughness={.6}/></mesh>}{fasteners&&<><mesh position={[0,9.8,0]}><cylinderGeometry args={[.85,.85,6,16]}/><meshStandardMaterial color="#b5bbc7" metalness={.8} roughness={.3}/></mesh><mesh position={[0,13.5,0]}><cylinderGeometry args={[1.8,1.8,1.4,20]}/><meshStandardMaterial color="#bbc1cc" metalness={.8} roughness={.3}/></mesh><Box at={[0,14.23,0]} size={[2,.08,.4]} color="#394152"/></>}</></group>)}</>;
}
function MetalBranch({points}:{points:Point[]}){const key=JSON.stringify(points),geometry=useMemo(()=>new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p)),false,'centripetal'),32,.65,8,false),[key]);useEffect(()=>()=>geometry.dispose(),[geometry]);return <mesh geometry={geometry}><meshStandardMaterial color="#c59866" metalness={.75} roughness={.35}/></mesh>;}
export default function AndroidSnakeElectronics({selected,select,powered=false,connected=false,uart=true,harnessMotion,wireState}:{selected:string;select:(id:string)=>void;powered?:boolean;connected?:boolean;uart?:boolean;harnessMotion?:readonly SnakeHarnessInsertion[];wireState?:SnakeWireState}){
 const root=useRef<Group>(null);
 useEffect(()=>{root.current?.traverse(object=>{if(object.userData.partId&&!object.children.some(child=>child.userData.partId===object.userData.partId))object.name='snake-part:'+object.userData.partId;});},[]);
 return <group name="snake-electronics" ref={root}>
 <SnakePart id="electronics-base" selected={selected} select={select}><Box at={[65,3,-169]} size={[360,6,182]} color="#5b526f"/>{[-95,235].flatMap(x=>[-220,-95].map(z=><Box key={`${x}-${z}`} at={[x,-.75,z]} size={[16,1.5,16]} color="#343645"/>))}</SnakePart>
 <SnakePart id="electronics-mounts" selected={selected} select={select}><BoardSupports/></SnakePart>
 {(['uno','radio'] as const).map(board=><SnakePart key={board} id={`${board}-board-fasteners`} selected={selected} select={select}><BoardSupports fasteners board={board}/></SnakePart>)}
 <group name="snake-uno-unit" position={[...placement.uno]} scale={50}><Uno partPrefix="snake-" selected={selected} select={select} powered={powered} individualHeaders cpuGlyphs flatUsbContacts/></group>
 <group name="snake-radio-unit" position={[...placement.radio]} scale={1/.03}><Radio kind="bluefruit" idPrefix="snake-radio" selected={selected} select={select} powered={powered} connected={connected} uart={uart} individualHeaders cpuGlyphs flatHeaderPins/></group>
 {[['servo-ground-bus',bus.groundZ],['servo-power-bus',bus.powerZ]].map(([id,z])=><SnakePart key={id} id={String(id)} selected={selected} select={select}>
  <Box at={[107.5,7,Number(z)]} size={[245,2,7]} color="#353e50"/>{[-3,3].map(side=><Box key={side} at={[107.5,9,Number(z)+side]} size={[245,2,1]} color="#353e50"/>)}
  <Box at={[107.5,8.5,Number(z)]} size={[245,1,3]} color="#bc8c59" metal={.7}/>
  {[0,1,2].map(joint=>{const point=snakeServoPortContact(joint,id==='servo-ground-bus'?0:1);return <MetalBranch key={joint} points={[[point[0],14,point[2]],[point[0],12,point[2]-6],[point[0],9,Number(z)]]}/>;})}
 </SnakePart>)}
 {[0,1,2].map(joint=><group key={joint} name={`snake-bench-plug-mover-${joint}`} position={[0,harnessMotion?.[joint]?.benchWithdrawal??0,0]}><SnakePart id={`bench-plug-${joint}`} selected={selected} select={select}><group position={[20+96*joint,0,-110]}>{[-2.54,0,2.54].map(x=><group key={x}><Box at={[x,27,0]} size={[2.3,6,2.3]} color="#303644"/><Box at={[x,22,0]} size={[.64,4,.64]} color="#cfaf6d" metal={.8}/></group>)}</group></SnakePart></group>)}
 <LogicWires selected={selected} select={select} wireState={wireState}/>
 {[0,1,2].map(joint=><SnakePart key={joint} id={`servo-port-${joint}`} selected={selected} select={select}><group position={[20+96*joint,0,-110]}><Box at={[0,10,0]} size={[14,8,12]} color="#b9abc9"/><VerticalSocket/><Text position={[0,14.2,10]} rotation={[-Math.PI/2,0,0]} fontSize={3} color="#32284f">{`J${joint+1}  G  +5  S`}</Text></group></SnakePart>)}
 </group>;
}
export {snakeUnoContact,snakeRadioContact};
