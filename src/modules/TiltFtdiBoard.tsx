import type{}from'@react-three/fiber';
import{memo,useMemo,useEffect,type ReactNode}from'react';
import{BufferGeometry,Float32BufferAttribute,Shape,Path,DoubleSide}from'three';
import layout from'../data/tilt-ftdi-layout.json';
import{tiltFtdiContacts}from'../data/tilt-ftdi-board';
type P=[number,number,number];
/** Rev B source outline and pad positions, with authored package heights.
 * cutaway exposes the real contact leaves; it does not move their mating datum. */
function TiltFtdiBoard({selected='',choose=()=>{},cutaway=false}:{selected?:string;choose?:(id:string)=>void;cutaway?:boolean}){
 const geometry=useMemo(()=>{const pcb=new Shape();layout.outline.forEach((w,i)=>{const x=Number(w.x1)-8.89,y=Number(w.y1)-12.7;if(!i)pcb.moveTo(x,y);pcb.lineTo(Number(w.x2)-8.89,Number(w.y2)-12.7)});pcb.closePath();for(const e of layout.elements)for(const p of e.pads)if(p.kind==='pad'){const h=new Path();h.absarc(p.boardX-8.89,p.boardY-12.7,Number('drill'in p?p.drill:0)/2,0,Math.PI*2,true);pcb.holes.push(h)}for(const v of layout.vias){const h=new Path();h.absarc(Number(v.x)-8.89,Number(v.y)-12.7,Number(v.drill)/2,0,Math.PI*2,true);pcb.holes.push(h)}
 const silk=(back:boolean)=>{const points:number[]=[];for(const r of layout.silkRects){if((r.layer==='171'||r.layer==='22')!==back)continue;const p=r.corners.map(([x,y])=>[x-8.89,back?-.825:.825,12.7-y]);for(const i of[0,1,2,0,2,3])points.push(...p[i])}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(points,3));g.computeVertexNormals();return g};
 const socket=new Shape();socket.moveTo(-7.62,-1.27);socket.lineTo(7.62,-1.27);socket.lineTo(7.62,1.27);socket.lineTo(-7.62,1.27);socket.closePath();for(const p of tiltFtdiContacts){const h=new Path(),x=p.mouth[0];h.moveTo(x-.55,-.55);h.lineTo(x-.55,.55);h.lineTo(x+.55,.55);h.lineTo(x+.55,-.55);h.closePath();socket.holes.push(h)}return{pcb,socket,top:silk(false),bottom:silk(true)}},[]);
 useEffect(()=>()=>{geometry.top.dispose();geometry.bottom.dispose()},[geometry]);
 const material=(id:string,c:string,metal=0)=><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metal} roughness={metal?.34:.62} side={DoubleSide}/>;
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{node}</group>;
 const box=(id:string,name:string,p:P,size:P,c:string,metal=0)=><mesh key={name} name={name} position={p} castShadow receiveShadow><boxGeometry args={size}/>{material(id,c,metal)}</mesh>;
 return <group name="tilt-ftdi-board" userData={{source:layout.source,revision:layout.revision,units:'mm'}}>
 {part('tilt-ftdi-pcb',<><mesh name="tilt-ftdi-pcb-solid" position={[0,-.8,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[geometry.pcb,{depth:1.6,bevelEnabled:false}]}/>{material('tilt-ftdi-pcb','#174c83')}</mesh>{[geometry.top,geometry.bottom].map((g,i)=><mesh key={i} name={'tilt-ftdi-silk-'+i} geometry={g}><meshStandardMaterial color="#eee9d9" side={DoubleSide} roughness={.9}/></mesh>)}</>)}
 {tiltFtdiContacts.map(p=>{const id='tilt-ftdi-pin-'+p.key;return part(id,<>{[-.82,.82].map(y=><mesh key={y} name={id+'-pad-'+y} position={[p.hole[0],y,p.hole[2]]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.508,.889,32]}/>{material(id,'#ceb26a',.8)}</mesh>)}{box(id,id+'-factory-tail',[p.hole[0],.65,p.hole[2]],[.64,4,.64],'#c6b67f',.8)}{box(id,id+'-bend',[p.hole[0],2.1,12.5],[.64,.64,4.43],'#c6b67f',.8)}{[-1,1].map(side=>box(id,id+'-spring-'+side,[p.mouth[0],2.1+side*.35,18.2],[.75,.16,5],'#d0b471',.85))}</>)} )}
 {!cutaway&&part('tilt-ftdi-pcb',<mesh name="tilt-ftdi-female-socket" position={[0,2.1,12.7]}><extrudeGeometry args={[geometry.socket,{depth:8,bevelEnabled:false}]}/>{material('tilt-ftdi-pcb','#202329')}</mesh>)}
 {part('tilt-ftdi-chip',<>{box('tilt-ftdi-chip','tilt-ftdi-ft232rl',[.2286,1.65,-.635],[5.3,1.7,10.2],'#25282b')}{[-1,1].flatMap(side=>Array.from({length:14},(_,i)=>box('tilt-ftdi-chip',`tilt-ftdi-lead-${side}-${i}`,[side*3.625+.2286,1.02,-.635+(i-6.5)*.65],[1.6,.3,.3],'#b7b9b7',.8)))}</>)}
 {part('tilt-ftdi-usb',<>{box('tilt-ftdi-usb','tilt-ftdi-usb-floor',[.1016,1.05,-10.2],[7.7,.35,5.7],'#bfc5c7',.85)}{box('tilt-ftdi-usb','tilt-ftdi-usb-roof',[.1016,3.35,-10.2],[7.7,.35,5.7],'#bfc5c7',.85)}{[-1,1].map(side=>box('tilt-ftdi-usb','tilt-ftdi-usb-side-'+side,[.1016+side*3.7,2.2,-10.2],[.3,2.3,5.7],'#bfc5c7',.85))}{box('tilt-ftdi-usb','tilt-ftdi-usb-tongue',[.1016,1.75,-10.4],[4.5,.5,3.5],'#25282c')}{Array.from({length:5},(_,i)=>box('tilt-ftdi-usb','tilt-ftdi-usb-contact-'+i,[.1016+(i-2)*.65,2.04,-10.5],[.3,.08,3.4],'#d5b46d',.85))}</>)}
 {part('tilt-ftdi-selectors',<>{layout.elements.filter(e=>e.name.startsWith('SJ')).flatMap(e=>e.pads.map(p=>box('tilt-ftdi-selectors',e.name+'-'+p.name,[p.boardX-8.89,-.85,12.7-p.boardY],[Number('dx'in p?p.dx:1),.08,Number('dy'in p?p.dy:1)],'#c7ad6c',.8)))}</>)}
 </group>
}
export default memo(TiltFtdiBoard);
