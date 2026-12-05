import {useMemo,useEffect,useRef,memo,type ReactNode,type RefObject} from 'react';
import {useFrame,type ThreeEvent} from '@react-three/fiber';
import {Shape,Path,Vector3,QuadraticBezierCurve3,BufferGeometry,Float32BufferAttribute,DoubleSide,DataTexture,RGBAFormat,RepeatWrapping,type Group} from 'three';
import Card from './InterlockCorrugatedPanel';
import {lockerRightWallHoles} from '../data/fingerprint-locker-harness';
import {lockerRig,lockerDoorPoint,lockerKeeper,lockerContactClosed,type LockerPoint as P} from '../data/fingerprint-locker-mechanics';
type Props={door:number;servo:number;selected:string;choose:(id:string)=>void;cutaway?:boolean;scan?:boolean;motion?:RefObject<{door:number;servo:number}>};
function rectangle(w:number,h:number,cx=0,cy=0){const s=new Shape();s.moveTo(cx-w/2,cy-h/2);s.lineTo(cx+w/2,cy-h/2);s.lineTo(cx+w/2,cy+h/2);s.lineTo(cx-w/2,cy+h/2);s.closePath();return s;}
function hole(s:Shape,x:number,y:number,w:number,h:number){const p=new Path();p.moveTo(x-w/2,y-h/2);p.lineTo(x-w/2,y+h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x+w/2,y-h/2);p.closePath();s.holes.push(p);}
function bore(s:Shape,x:number,y:number,r:number){const p=new Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p);}
function Tag({id,choose,children}:{id:string;choose:Props['choose'];children:ReactNode}){return <group name={id} userData={{partId:id}} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();choose(id);}}>{children}</group>;}
function Hinge({y,door,selected,motion}:{y:number;door:number;selected:boolean;motion?:Props['motion']}){
 const last=useRef(NaN),geometry=useMemo(()=>{const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(new Float32Array(30*18),3));return g;},[]);
 useFrame(()=>{const angle=motion?.current.door??door;if(last.current===angle)return;last.current=angle;const end=new Vector3(...lockerDoorPoint([8,y,1.8],angle)),curve=new QuadraticBezierCurve3(new Vector3(-103,y,90.2),new Vector3(-102,y,98),end),v:number[]=[];
  for(let i=0;i<30;i++){const a=curve.getPoint(i/30),b=curve.getPoint((i+1)/30);v.push(a.x,a.y-8,a.z,a.x,a.y+8,a.z,b.x,b.y+8,b.z,a.x,a.y-8,a.z,b.x,b.y+8,b.z,b.x,b.y-8,b.z);}geometry.getAttribute('position').array.set(v);geometry.getAttribute('position').needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 },-.04);useEffect(()=>()=>geometry.dispose(),[geometry]);return <mesh geometry={geometry} castShadow><meshStandardMaterial color={selected?'#c4a2ff':'#d3bb8a'} roughness={.88} side={DoubleSide}/></mesh>;
}
function ContactShell({part,selected,cutaway=false}:{part:'locker-contact'|'locker-magnet';selected:string;cutaway?:boolean}){
 const shapes=useMemo(()=>{const flange=rectangle(7.6,29,-3.8);for(const y of[-8,8]){const h=new Path(),x=-3.8,r=1.9,d=1.85;h.moveTo(x-r,y-d);h.lineTo(x-r,y+d);h.absarc(x,y+d,r,Math.PI,0,true);h.lineTo(x+r,y-d);h.absarc(x,y-d,r,0,-Math.PI,true);h.closePath();flange.holes.push(h);}return{flange,cover:rectangle(7.4,29,3.9)};},[]),color=selected===part?'#b78be8':'#eeeae1';
 return <>
 <mesh name={part+'-slotted-flange'} position={[0,0,-4.5]} castShadow><extrudeGeometry args={[shapes.flange,{depth:9,bevelEnabled:false}]}/><meshStandardMaterial color={color} roughness={.55}/></mesh>
 {(!cutaway||part==='locker-magnet')&&<mesh name={part+'-cover'} position={[0,0,-4.5]} castShadow><extrudeGeometry args={[shapes.cover,{depth:9,bevelEnabled:false}]}/><meshStandardMaterial color={color} roughness={.55}/></mesh>}
 <mesh position={[.1,0,4.25]}><boxGeometry args={[.2,29,.5]}/><meshStandardMaterial color={color} roughness={.55}/></mesh>
 <mesh name={part+'-pad'} position={[3.9,0,4.75]}><boxGeometry args={[7.4,27,.5]}/><meshStandardMaterial color={selected===part?'#b78be8':'#d2ba8c'} roughness={.9}/></mesh>
 </>;
}
function Scanner({selected,choose,cutaway=false,scan=false}:Pick<Props,'selected'|'choose'|'cutaway'|'scan'>){
 const shapes=useMemo(()=>{
  const profile=new Shape();profile.moveTo(28,1.5);profile.lineTo(28,21.5);profile.lineTo(-4,21.5);profile.lineTo(-26,1.5);profile.closePath();
  const top=rectangle(20,32);hole(top,-7,5,1.2,7);hole(top,-7,-5,1.2,7);
  const rear=rectangle(20,20);hole(rear,0,-3,12,4.8);
  const face=rectangle(20,Math.hypot(22,20));hole(face,0,0,14,18);
  const prism=new Shape();prism.moveTo(1.2,-9);prism.lineTo(1.2,9);prism.lineTo(8,9);prism.closePath();
  const adapter=rectangle(11.6,4.4);for(const x of[-3.81,-1.27,1.27,3.81])hole(adapter,x,0,1.7,2.1);
  return{profile,top,rear,face,prism,adapter};
 },[]),grain=useMemo(()=>{const p=new Uint8Array(64*64*4);let seed=815;for(let i=0;i<p.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=155+(seed%25);p[i]=p[i+1]=p[i+2]=n;p[i+3]=255;}const t=new DataTexture(p,64,64,RGBAFormat);t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(4,4);t.needsUpdate=true;return t;},[]);
 useEffect(()=>()=>grain.dispose(),[grain]);const mat=(id:string,color:string,metal=0)=>({color:selected===id?'#b78be8':color,roughness:metal?.27:.48,metalness:metal}),tag=(id:string,node:ReactNode)=><Tag key={id} {...{id,choose}}>{node}</Tag>,box=(id:string,p:P,size:P,color:string,metal=0)=><mesh key={id+p.join(',')} position={[...p]} castShadow><boxGeometry args={[...size]}/><meshStandardMaterial {...mat(id,color,metal)}/></mesh>;
 return <group name="locker-reader-unit" position={lockerRig.reader}>
 {tag('locker-reader-case',<>
 {box('locker-reader-case',[0,.75,0],[20,1.5,56],'#2c3035')}
 {[-10,8.8].map((x,i)=>(!cutaway||i===0)&&<mesh key={x} position={[x,0,0]} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shapes.profile,{depth:1.2,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-reader-case','#2c3035')} roughnessMap={grain}/></mesh>)}
 {!cutaway&&<mesh position={[0,20.5,-12]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[shapes.top,{depth:1,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-reader-case','#30343a')} roughnessMap={grain}/></mesh>}
 <mesh position={[0,11.5,-28]} castShadow><extrudeGeometry args={[shapes.rear,{depth:1.2,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-reader-case','#2c3035')}/></mesh>
 {[0,1].map(n=>box('locker-reader-case',[0,21.45,-20+n*10],[19,.1,.5],'#42464c'))}
 </>)}
 <group name="locker-reader-face" position={[0,11.5,15]} rotation={[-Math.atan2(22,20),0,0]}>
 {tag('locker-reader-bezel',<mesh position={[0,0,-.9]} castShadow><extrudeGeometry args={[shapes.face,{depth:.9,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-reader-bezel','#24292e')} roughnessMap={grain}/></mesh>)}
 {tag('locker-reader-window',<mesh name="locker-reader-prism" position={[-7,0,0]} rotation={[0,Math.PI/2,0]}><extrudeGeometry args={[shapes.prism,{depth:14,bevelEnabled:false}]}/><meshPhysicalMaterial color={selected==='locker-reader-window'?'#bc9fe2':'#819396'} roughness={.06} transmission={.55} transparent opacity={.88} ior={1.51} thickness={5} clearcoat={1}/></mesh>)}
 </group>
 {tag('locker-reader-optics',<>
 <mesh position={[0,8,-4]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[3.5,3.5,4,40]}/><meshStandardMaterial {...mat('locker-reader-optics','#444b52',.5)}/></mesh>
 <mesh position={[0,8,-1.9]}><circleGeometry args={[2.7,40]}/><meshPhysicalMaterial color={selected==='locker-reader-optics'?'#b78be8':'#142d38'} metalness={.3} roughness={.08} clearcoat={1}/></mesh>
 {[-7.3,7.3].map(x=><mesh key={x} position={[x,9,7]}><sphereGeometry args={[1,20,12]}/><meshStandardMaterial {...mat('locker-reader-optics','#e88970')} emissive="#ff4e2c" emissiveIntensity={scan?1.6:0}/></mesh>)}
 </>)}
 {tag('locker-reader-board',<>
 {box('locker-reader-board',[0,3,-8],[16,1,30],'#2c6b52')}{box('locker-reader-board',[0,5.1,-15],[8,2.2,8],'#303338')}
 {[-1,1].flatMap(side=>Array.from({length:8},(_,n)=>box('locker-reader-board',[side*4.4,3.8,-18.5+n],[.8,.6,.38],'#bfc4c3',.8)))}
 {[-5.8,5.8].flatMap(x=>[-3,1,5].map(z=>box('locker-reader-board',[x,3.8,z],[1.5,.6,2],'#baa779',.5)))}
 </>)}
 {tag('locker-reader-adapter',<>
 <mesh position={[0,8.5,-34]} castShadow><extrudeGeometry args={[shapes.adapter,{depth:6,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-reader-adapter','#e0dfd4')}/></mesh>
 {[-3.81,-1.27,1.27,3.81].map(x=>box('locker-reader-adapter',[x,8,-31],[1.1,.15,4.5],'#c7b47b',.8))}
 </>)}
 </group>;
}
function Servo({angle,selected,choose,cutaway}:Pick<Props,'selected'|'choose'|'cutaway'>&{angle:number}){
 const shapes=useMemo(()=>{const face=rectangle(23,12,5.5);bore(face,0,0,1.25);const ears=[rectangle(7,12,-9.5),rectangle(8,12,21)];bore(ears[0],-9.5,0,1.1);bore(ears[1],21,0,1.1);const bracket=rectangle(40,18,6);hole(bracket,5.5,0,23.6,12.6);bore(bracket,-9.5,0,1.1);bore(bracket,21,0,1.1);const shaft=new Shape(),socket=new Path();for(let n=0;n<42;n++){const a=n/42*Math.PI*2,r=n%2?1:1.15;n?shaft.lineTo(r*Math.cos(a),r*Math.sin(a)):shaft.moveTo(r*Math.cos(a),r*Math.sin(a));}shaft.closePath();bore(shaft,0,0,.6);for(let n=41;n>=0;n--){const a=n/42*Math.PI*2,r=(n%2?1:1.15)+.04;n===41?socket.moveTo(r*Math.cos(a),r*Math.sin(a)):socket.lineTo(r*Math.cos(a),r*Math.sin(a));}socket.closePath();const horn=new Shape();horn.absarc(0,0,3.5,0,Math.PI*2);horn.holes.push(socket);const tab=rectangle(22,5,-14);return{face,ears,bracket,horn,shaft,tab};},[]);
 const mat=(id:string,color:string,metal=0)=>({color:selected===id?'#b78be8':color,roughness:metal?.28:.5,metalness:metal}),tag=(id:string,node:ReactNode)=><Tag key={id} {...{id,choose}}>{node}</Tag>,box=(id:string,p:P,size:P,color:string)=><mesh key={id+p.join(',')} position={[...p]} castShadow><boxGeometry args={[...size]}/><meshStandardMaterial {...mat(id,color)}/></mesh>;
 const gear=(x:number,r:number,count:number,name:string,factor:number)=><group key={x} name={'locker-servo-gear-'+name} position={[x,0,-1.3]} rotation={[0,0,(angle-20)*Math.PI/180*factor]}>{<mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[r-.3,r-.3,.8,32]}/><meshStandardMaterial {...mat('locker-servo-gears','#eee7d5')}/></mesh>}{Array.from({length:count},(_,n)=>{const a=n/count*Math.PI*2;return <mesh key={n} position={[r*Math.cos(a),r*Math.sin(a),0]} rotation={[0,0,a]}><boxGeometry args={[.45,.55,.8]}/><meshStandardMaterial {...mat('locker-servo-gears','#eee7d5')}/></mesh>;})}</group>;
 return <group name="locker-servo-unit" position={lockerRig.servo}>
 <group name="locker-servo-fixed" rotation={[0,0,-Math.PI/2]}>
 {tag('locker-servo-case',<>
 {box('locker-servo-case',[5.5,0,-24],[23,12,1],'#2d71b7')}
 {[-5.5,16.5].map((x,n)=>(!cutaway||n===0)&&<mesh key={x} position={[x,0,-12]} castShadow><boxGeometry args={[1,12,23]}/><meshPhysicalMaterial {...mat('locker-servo-case','#2d71b7')} transparent opacity={.78} clearcoat={.6}/></mesh>)}
 {[-5.5,5.5].map(y=><mesh key={y} position={[5.5,y,-12]} castShadow><boxGeometry args={[22,1,23]}/><meshPhysicalMaterial {...mat('locker-servo-case','#2d71b7')} transparent opacity={.78} clearcoat={.6}/></mesh>)}
 {!cutaway&&<mesh castShadow><extrudeGeometry args={[shapes.face,{depth:1,bevelEnabled:false}]}/><meshPhysicalMaterial {...mat('locker-servo-case','#2d71b7')} transparent opacity={.78} clearcoat={.6}/></mesh>}
 </>)}
 {tag('locker-servo-ears',<>
 {shapes.ears.map((s,i)=><mesh key={i} position={[0,0,-4]} castShadow><extrudeGeometry args={[s,{depth:2,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-servo-ears','#2f6da5')}/></mesh>)}
 <mesh position={[0,0,-6]} castShadow><extrudeGeometry args={[shapes.bracket,{depth:2,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-servo-ears','#8f78ad')}/></mesh>
 {[-9.5,21].map(x=><group key={x} position={[x,0,-4]}><mesh position={[0,0,.4]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.85,.85,4.8,24]}/><meshStandardMaterial {...mat('locker-servo-ears','#c3c5be',.8)}/></mesh><mesh position={[0,0,2.55]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.4,1.4,1.1,6]}/><meshStandardMaterial {...mat('locker-servo-ears','#c3c5be',.8)}/></mesh></group>)}
 {box('locker-servo-ears',[6,8.5,-9],[38,1,8],'#8f78ad')}
 </>)}
 {tag('locker-servo-motor',<mesh position={[11,0,-12.5]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[4.3,4.3,18,40]}/><meshStandardMaterial {...mat('locker-servo-motor','#a7b0b2',.75)}/></mesh>)}
 {tag('locker-servo-gears',<>{gear(11.5,2,12,'motor',22/12)}{gear(6.5,3,18,'middle',-22/18)}{gear(0,3.5,22,'output',1)}</>)}
 </group>
 <group name="locker-servo-rotor" rotation={[0,0,(angle-20)*Math.PI/180]}>
 {tag('locker-servo-shaft',<mesh name="locker-servo-spline" position={[0,0,-1.3]}><extrudeGeometry args={[shapes.shaft,{depth:7.3,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-servo-shaft','#eee4ce')}/></mesh>)}
 {tag('locker-servo-horn',<>
 <mesh position={[0,0,5]} castShadow><extrudeGeometry args={[shapes.horn,{depth:2,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-servo-horn','#e7e0cf')}/></mesh>
 {box('locker-servo-horn',[-7,0,6],[12,3,2],'#e7e0cf')}{box('locker-servo-horn',[-8.5,0,7.375],[9,2.6,.75],'#c9ad7c')}<mesh position={[0,0,5]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.45,.45,4,24]}/><meshStandardMaterial {...mat('locker-servo-horn','#c0c2bb',.75)}/></mesh>
 <mesh position={[0,0,7.7]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.35,1.35,1.4,32]}/><meshStandardMaterial {...mat('locker-servo-horn','#c0c2bb',.75)}/></mesh>
 </>)}
 {tag('locker-latch-tab',<mesh position={[0,0,7.75]} castShadow><extrudeGeometry args={[shapes.tab,{depth:1.5,bevelEnabled:false}]}/><meshStandardMaterial {...mat('locker-latch-tab','#ceb584')} roughness={.9}/></mesh>)}
 </group>
 </group>;
}
function FingerprintLockerMechanical({door,servo,selected,choose,cutaway=false,scan=false,motion}:Props){
 const root=useRef<Group>(null),displayDoor=motion?.current.door??door,displayServo=motion?.current.servo??servo;
 useFrame(()=>{if(!root.current)return;const d=motion?.current.door??door,a=motion?.current.servo??servo,closed=lockerContactClosed(d),hinge=root.current.getObjectByName('locker-door-hinge'),rotor=root.current.getObjectByName('locker-servo-rotor');if(hinge)hinge.rotation.y=-d*Math.PI/180;if(rotor)rotor.rotation.z=(a-20)*Math.PI/180;for(const[name,factor]of[['motor',22/12],['middle',-22/18],['output',1]]as const){const gear=root.current.getObjectByName('locker-servo-gear-'+name);if(gear)gear.rotation.z=(a-20)*Math.PI/180*factor;}for(const sign of[-1,1]){const reed=root.current.getObjectByName('locker-reed-'+sign);if(reed)reed.position.y=sign*(5+(closed?0:.15));}root.current.userData={door:d,servo:a,contactClosed:closed};},-.05);
 const mat=(id:string,color:string)=>({color:selected===id||(selected==='locker-cabinet-seams'&&id.startsWith('locker-seam-'))?'#b78be8':color,roughness:.75}),tag=(id:string,node:ReactNode)=><Tag key={id} {...{id,choose}}>{node}</Tag>,box=(id:string,p:P,size:P,color:string)=><mesh key={id+p.join(',')} position={[...p]} castShadow receiveShadow><boxGeometry args={[...size]}/><meshStandardMaterial {...mat(id,color)}/></mesh>,panel=(id:string,p:P,rotation:P,w:number,h:number)=><Tag key={id} {...{id,choose}}><group position={[...p]} rotation={[...rotation]}><Card width={w} height={h} selected={selected===id} holes={id==='locker-right-wall'?lockerRightWallHoles:undefined}/></group></Tag>;
 const closed=lockerContactClosed(displayDoor);
 return <group ref={root} name="fingerprint-locker-mechanical" userData={{door:displayDoor,servo:displayServo,contactClosed:closed}}>
 {panel('locker-floor',[0,1.5,0],[-Math.PI/2,0,0],220,180)}
 {panel('locker-top',[0,178.5,0],[-Math.PI/2,0,0],220,180)}
 {panel('locker-left-wall',[-108.5,90,0],[0,Math.PI/2,0],174,174)}
 {panel('locker-right-wall',[108.5,90,0],[0,Math.PI/2,0],174,174)}
 {panel('locker-rear-wall',[0,90,-88.5],[0,0,0],214,174)}
 {tag('locker-cabinet-seams',<>
 {([-1,1] as const).flatMap(sign=>{const side=sign<0?'left':'right';return[
 tag('locker-seam-'+side+'-base',<>{box('locker-seam-'+side+'-base',[sign*102,3.08,0],[10,.16,154],'#d6bc8b')}{box('locker-seam-'+side+'-base',[sign*106.92,8,0],[.16,10,154],'#d6bc8b')}</>),
 ...([-1,1] as const).map(front=>{const id='locker-seam-'+side+'-'+(front<0?'rear':'front');return tag(id,<>{box(id,[sign*106.92,90,front*82],[.16,150,10],'#d6bc8b')}{box(id,[sign*102,90,front*86.92],[10,150,.16],'#d6bc8b')}</>);})
 ];})}
 {([-1,1] as const).map(sign=>{const id='locker-seam-'+(sign<0?'rear':'front')+'-base';return tag(id,<>{box(id,[0,3.08,sign*82],[sign<0?194:178,.16,10],'#d6bc8b')}{box(id,[0,8,sign*86.92],[sign<0?194:178,10,.16],'#d6bc8b')}</>);})}
 </>)}
 {tag('locker-frame',<>{[-101.5,101.5].map(x=>box('locker-frame',[x,90,88.5],[17,174,3],'#b38c58'))}{[8.5,171.5].map(y=>box('locker-frame',[0,y,88.5],[186,11,3],'#b38c58'))}</>)}
 {tag('locker-platform',<>
 <group position={[0,55,0]} rotation={[-Math.PI/2,0,0]}><Card width={190} height={130} selected={selected==='locker-platform'}/></group>
 {[-99,99].map(x=>box('locker-platform',[x,49.5,0],[16,8,130],'#ae8754'))}
 </>)}
 {tag('locker-object',<>{box('locker-object',[-25,62.5,-30],[40,12,24],'#168fb5')}{[-35,-15].flatMap(x=>[-36,-24].map(z=><mesh key={x+'/'+z} position={[x,69.75,z]}><cylinderGeometry args={[3,3,2.5,24]}/><meshStandardMaterial {...mat('locker-object','#168fb5')}/></mesh>))}</>)}
 <group name="locker-door-hinge" position={lockerRig.hinge} rotation={[0,-displayDoor*Math.PI/180,0]}>
 {panel('locker-door',[95.5,90,0],[0,0,0],191,160)}
 {tag('locker-handle',<group position={[167,90,0]}>{[-8,8].map(x=><mesh key={x} position={[x,0,4]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[2.5,2.5,5,24]}/><meshStandardMaterial {...mat('locker-handle','#303645')}/></mesh>)}{box('locker-handle',[0,0,8],[22,5,3],'#303645')}</group>)}
 {tag('locker-keeper',<>{lockerKeeper.map((k,i)=>(!cutaway||i!==0)&&box('locker-keeper',[k.centre[0]-lockerRig.hinge[0],k.centre[1],k.centre[2]-lockerRig.hinge[2]],k.half.map(v=>v*2) as[number,number,number],'#b99465'))}</>)}
 {tag('locker-magnet',<group name="locker-magnet-body" position={lockerRig.magnetLocal}><ContactShell part="locker-magnet" {...{selected,cutaway}}/></group>)}
 </group>
 {(['upper','lower']as const).map((name,i)=>tag('locker-hinge-'+name,<Hinge y={i?45:135} door={displayDoor} motion={motion} selected={selected==='locker-hinge-'+name}/>))}
 {tag('locker-contact',<group name="locker-contact-body" position={lockerRig.contact}>
 <ContactShell part="locker-contact" {...{selected,cutaway}}/>
 {[-1,1].map(sign=><mesh key={sign} name={'locker-contact-terminal-'+sign} position={[3.8+sign*1.5,-18.5,0]}><cylinderGeometry args={[.22,.22,8,12]}/><meshStandardMaterial color={selected==='locker-contact'?'#b78be8':'#b7bcb8'} metalness={.7} roughness={.3}/></mesh>)}
 <mesh position={[3.8,0,0]}><cylinderGeometry args={[1.2,1.2,21,24]}/><meshPhysicalMaterial color="#c1cbd1" transparent opacity={.25} roughness={.1}/></mesh>
 {[-1,1].map(sign=><mesh key={sign} name={'locker-reed-'+sign} position={[3.8,sign*(5+(closed?0:.15)),0]}><cylinderGeometry args={[.09,.09,10,12]}/><meshStandardMaterial color={selected==='locker-contact'?'#b78be8':'#b6bdbb'} metalness={.7} roughness={.3}/></mesh>)}
 </group>)}
 {tag('locker-reader-stand',<group position={[lockerRig.reader[0],0,lockerRig.reader[2]]}>{box('locker-reader-stand',[0,13.5,0],[80,3,75],'#8f78ad')}{[-31,31].flatMap(x=>[-28,28].map(z=><mesh key={x+'/'+z} position={[x,6,z]}><cylinderGeometry args={[4,4,12,24]}/><meshStandardMaterial {...mat('locker-reader-stand','#74617e')}/></mesh>))}</group>)}
 <Servo angle={displayServo} {...{selected,choose,cutaway}}/><Scanner {...{selected,choose,cutaway,scan}}/>
 </group>;
}
export default memo(FingerprintLockerMechanical);
