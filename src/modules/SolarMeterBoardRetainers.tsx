import{useMemo,useEffect}from'react';
import{Curve,Vector3,Shape,Path,TubeGeometry,ExtrudeGeometry}from'three';
import{solarBoardRetainers}from'../data/solar-meter-workbench';
class Thread extends Curve<Vector3>{constructor(private length:number){super();}getPoint(t:number,target=new Vector3()){const angle=t*(this.length-.35)/.4*Math.PI*2;return target.set(.86*Math.cos(angle),-.15-t*(this.length-.35),.86*Math.sin(angle));}}
/** The blind screwdriver slot is open geometry, not a dark stripe. Washer
 * remains a separate pierced part with no metal connection to the circuit. */
export default function SolarMeterBoardRetainers({selected,choose,retainers=solarBoardRetainers,name='solar-board-retainers'}:{selected:string;choose:(id:string)=>void;retainers?:readonly{id:string;at:readonly[number,number,number];length:number}[];name?:string}){
 const washer=useMemo(()=>{const shape=new Shape();shape.absarc(0,0,1.95,0,Math.PI*2);const hole=new Path();hole.absarc(0,0,1.05,0,Math.PI*2,true);shape.holes.push(hole);return new ExtrudeGeometry(shape,{depth:.3,bevelEnabled:false,curveSegments:32});},[]);
 const halves=useMemo(()=>[-1,1].map(side=>{const shape=new Shape(),r=1.7,y=.3,x=Math.sqrt(r*r-y*y),a=Math.asin(y/r);shape.moveTo(-x,side*y);shape.lineTo(x,side*y);shape.absarc(0,0,r,side>0?a:-a,side>0?Math.PI-a:-Math.PI+a,side<0);shape.closePath();return new ExtrudeGeometry(shape,{depth:.6,bevelEnabled:false,curveSegments:32});}),[]);
 const threads=useMemo(()=>[6,9].map(length=>new TubeGeometry(new Thread(length),Math.ceil(length/.4)*32,.14,6,false)),[]);
 useEffect(()=>()=>{washer.dispose();halves.forEach(g=>g.dispose());threads.forEach(g=>g.dispose());},[washer,halves,threads]);
 return<group name={name}>{retainers.map(r=>{const color=selected===r.id?'#b78be8':'#e1dce7';return<group key={r.id} name={r.id} position={[...r.at]} userData={{partId:r.id}} onClick={e=>{e.stopPropagation();choose(r.id);}}>
 <mesh name={r.id+'-washer'} rotation={[-Math.PI/2,0,0]} geometry={washer} castShadow><meshStandardMaterial color={color} roughness={.63}/></mesh>
 <group name={r.id+'-screw'} position={[0,.3,0]}>
 <mesh name={r.id+'-shaft'} position={[0,-r.length/2,0]}><cylinderGeometry args={[.75,.75,r.length,24]}/><meshStandardMaterial color={color} roughness={.58}/></mesh>
 <mesh name={r.id+'-thread'} geometry={threads[r.length===6?0:1]}><meshStandardMaterial color={color} roughness={.58}/></mesh>
 <mesh position={[0,.3,0]} castShadow><cylinderGeometry args={[1.7,1.7,.6,32]}/><meshStandardMaterial color={color} roughness={.58}/></mesh>
 {halves.map((g,j)=><mesh key={j} name={r.id+'-slot-half-'+j} position={[0,.6,0]} rotation={[-Math.PI/2,0,0]} geometry={g} castShadow><meshStandardMaterial color={color} roughness={.58}/></mesh>)}
 </group></group>;})}</group>;
}
