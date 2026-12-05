import {memo,useMemo,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Shape,Path} from 'three';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function cpu(t:{gpuAccelerateSDF:boolean}|null){if(t)t.gpuAccelerateSDF=false;}
function rectangle(w:number,h:number){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
function hole(s:Shape,x:number,y:number,w:number,h:number){const p=new Path();p.moveTo(x-w/2,y-h/2);p.lineTo(x-w/2,y+h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x+w/2,y-h/2);p.closePath();s.holes.push(p);}
function FingerprintLockerSupply({selected,choose,powered=false}:{selected:string;choose:(id:string)=>void;powered?:boolean}){
 const shapes=useMemo(()=>{const front=rectangle(65,29);hole(front,0,-7.5,5.2,2.7);hole(front,15,-5.5,6.2,9.2);const cover=rectangle(65,55);for(let i=0;i<8;i++)hole(cover,-21+i*6,0,2.2,26);const output=rectangle(5.08,2.54);for(const x of[-1.27,1.27])hole(output,x,0,1.3,1.3);const socket=rectangle(1.1,1.1);hole(socket,0,0,.64,.64);return{front,cover,output,socket};},[]);
 const tag=(id:string,node:ReactNode)=><group name={id} key={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>,mat=(id:string,c:string,metal=0)=>({color:selected===id?'#b78be8':c,roughness:metal?.3:.6,metalness:metal}),box=(id:string,p:readonly[number,number,number],size:readonly[number,number,number],c:string,name?:string)=><mesh name={name} key={p.join()} position={[...p]} castShadow receiveShadow><boxGeometry args={[...size]}/><meshStandardMaterial {...mat(id,c)}/></mesh>;
 return <group name="locker-independent-supply" position={[285,0,100]}>
 {tag('locker-supply-case',<>
 {box('locker-supply-case',[0,4,0],[65,2,55],'#5b5369')}{box('locker-supply-case',[-31.5,19.5,0],[2,29,51],'#5b5369')}{box('locker-supply-case',[31.5,19.5,0],[2,29,51],'#5b5369')}{box('locker-supply-case',[0,19.5,-26.5],[65,29,2],'#5b5369')}
 <mesh position={[0,19.5,26.5]}><extrudeGeometry args={[shapes.front,{depth:1,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-supply-case','#625a73')}/></mesh>
 </>)}
 {tag('locker-supply-feet',<>{[-25,25].flatMap(x=>[-20,20].map(z=><mesh key={x+':'+z} name={'locker-source-foot-'+x+'-'+z} position={[x,1.5,z]}><cylinderGeometry args={[3,3,3,24]}/><meshStandardMaterial {...mat('locker-supply-feet','#3d3546')}/></mesh>))}</>)}
 {tag('locker-supply-cover',<mesh name="locker-supply-top" position={[0,34,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.cover,{depth:2,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-supply-cover','#756785')}/></mesh>)}
 {tag('locker-supply-display',<>{box('locker-supply-display',[-9,25,28.1],[25,10,1.2],'#342c42','locker-supply-display-frame')}{box('locker-supply-display',[-9,25,28.85],[23,8,.3],'#201c29','locker-supply-display-screen')}<Text ref={cpu} position={[-9,25,29.05]} font={font} fontSize={4.3} color={powered?'#a0ead2':'#726b80'} raycast={()=>{}}>{powered?'5.0 V':'OFF'}</Text></>)}
 {tag('locker-supply-switch',<group position={[15,14,26.5]}>{box('locker-supply-switch',[0,0,-1],[7,10,2],'#302c38')}<mesh name="locker-supply-rocker" position={[0,0,1]} rotation={[powered?-.18:.18,0,0]}><boxGeometry args={[5.6,8.6,1.5]}/><meshStandardMaterial {...mat('locker-supply-switch','#4b4058')}/></mesh></group>)}
 {tag('locker-supply-output',<mesh name="locker-supply-output-body" position={[0,12,21.5]}><extrudeGeometry args={[shapes.output,{depth:6,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-supply-output','#393442')}/></mesh>)}
 {([-1,1] as const).map(side=>{const id=side<0?'locker-supply-positive':'locker-supply-return';return tag(id,<group position={[side*1.27,12,0]}>
 <mesh name={id+'-socket'} position={[0,0,22.5]}><extrudeGeometry args={[shapes.socket,{depth:4,bevelEnabled:false}]}/><meshStandardMaterial {...mat(id,'#b9a67b',.8)}/></mesh>
 {[-1,1].map(s=><mesh key={s} name={id+'-leaf-'+s} position={[s*.29,0,25]}><boxGeometry args={[.08,.5,2]}/><meshStandardMaterial {...mat(id,'#b9a67b',.8)}/></mesh>)}
 </group>);})}
 <Text ref={cpu} position={[-9,17,27.6]} font={font} fontSize={1.5} color="#e4dcee" raycast={()=>{}}>SERVO • 5 V</Text>
 {[-1,1].map(side=><Text key={side} ref={cpu} position={[side*5,12,27.6]} font={font} fontSize={2} color={side<0?'#e9a0ad':'#cfc5df'} raycast={()=>{}}>{side<0?'+':'−'}</Text>)}
 </group>;
}
export default memo(FingerprintLockerSupply);
