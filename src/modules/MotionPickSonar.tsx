import {useMemo,useRef,useLayoutEffect,type ReactNode} from 'react';
import {Shape,Path,type Group} from 'three';
import Sensor from './FloodSonarParts';
import {motionSonar,motionSonarMounts} from '../data/motion-pick-sonar';
import {motionSonarFootHoles} from '../data/motion-pick-rover-layout';
import type {MotionPoint} from '../data/motion-pick-mechanism';
function rect(w:number,h:number,cx=0,cy=0){const s=new Shape();s.moveTo(cx-w/2,cy-h/2);s.lineTo(cx+w/2,cy-h/2);s.lineTo(cx+w/2,cy+h/2);s.lineTo(cx-w/2,cy+h/2);s.closePath();return s;}
function bore(s:Shape,x:number,y:number,r:number){const h=new Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);}
function ring(outer:number,inner:number,hex=false){const s=new Shape();if(hex){for(let n=0;n<6;n++){const a=n*Math.PI/3;n?s.lineTo(outer*Math.cos(a),outer*Math.sin(a)):s.moveTo(outer,0);}s.closePath();}else s.absarc(0,0,outer,0,Math.PI*2);bore(s,0,0,inner);return s;}
export default function MotionPickSonar({selected='',choose=()=>{}}:{selected?:string;choose?:(id:string)=>void}){
 const root=useRef<Group>(null);useLayoutEffect(()=>{root.current?.traverse(o=>{if(o.userData.partId&&!o.name)o.name=o.userData.partId;});});
 const s=useMemo(()=>{const crossbar=rect(111,30,0,motionSonar.centre[1]);for(const m of motionSonarMounts)bore(crossbar,m.x,m.y,.85);const foot=rect(12,24);for(const z of[-8,8])bore(foot,0,z,1.7);return{crossbar,foot,sleeve:ring(1.7,.85),washer:ring(1.7,.85),nut:ring(1.6,.85,true),footWasher:ring(3,1.5),footNut:ring(2.8,1.5,true)};},[]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bc95fa':color,metalness,roughness:metalness?.32:.56});
 const owner=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const extrude=(id:string,shape:Shape,p:MotionPoint,rotation:MotionPoint,depth:number,color:string,metalness=0)=><mesh position={[...p]} rotation={[...rotation]} castShadow><extrudeGeometry args={[shape,{depth,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>;
 return <group ref={root} name="motion-rover-sonar-mast" userData={{units:'mm'}}>
  {owner('motion-sonar-mast',<>{extrude('motion-sonar-mast',s.crossbar,[0,0,-29.5],[0,0,0],2,'#66517f')}{[-53,53].map(x=><group key={x}>{extrude('motion-sonar-mast',s.foot,[x,38,-27.5],[-Math.PI/2,0,0],3,'#66517f')}<mesh position={[x,(41+motionSonar.centre[1]+15)/2,-25]} castShadow><boxGeometry args={[5,motionSonar.centre[1]+15-41,5]}/><meshStandardMaterial {...mat('motion-sonar-mast','#66517f')}/></mesh></group>)}</>)}
  {owner('motion-sonar-foot-fasteners',<>{motionSonarFootHoles.map(h=><group key={h.key} position={[h.x,0,h.z]}><group name="motion-sonar-foot-screws"><mesh position={[0,37,0]} castShadow><cylinderGeometry args={[1.4,1.4,9,24]}/><meshStandardMaterial {...mat('motion-sonar-foot-fasteners','#b8c2c6',.8)}/></mesh><mesh position={[0,42.25,0]} castShadow><cylinderGeometry args={[2.6,2.6,1.5,6]}/><meshStandardMaterial {...mat('motion-sonar-foot-fasteners','#b8c2c6',.8)}/></mesh>{extrude('motion-sonar-foot-fasteners',s.footWasher,[0,41,0],[-Math.PI/2,0,0],.5,'#b8c2c6',.8)}</group><group name="motion-sonar-foot-nuts">{extrude('motion-sonar-foot-fasteners',s.footNut,[0,32.5,0],[-Math.PI/2,0,0],2.5,'#b8c2c6',.8)}</group></group>)}</>)}
  {owner('motion-sonar-sleeves',<>{motionSonarMounts.map(m=><group key={m.key}>{extrude('motion-sonar-sleeves',s.sleeve,[m.x,m.y,-33.4],[0,0,0],3.9,'#e0dbcf')}</group>)}</>)}
  <group position={[...motionSonar.centre]} rotation={[0,Math.PI,0]}><Sensor partPrefix="motion-" selected={selected} select={choose} cpuGlyphs rightAngleHeader/></group>
  {owner('motion-sonar-retainers',<>{motionSonarMounts.map(m=><group key={m.key} position={[m.x,m.y,0]}><mesh position={[0,0,-30.8]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.8,.8,9.2,24]}/><meshStandardMaterial {...mat('motion-sonar-retainers','#b8c2c6',.8)}/></mesh><mesh position={[0,0,-35.9]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[1.5,1.5,1,6]}/><meshStandardMaterial {...mat('motion-sonar-retainers','#b8c2c6',.8)}/></mesh>{extrude('motion-sonar-retainers',s.washer,[0,0,-35.4],[0,0,0],.4,'#b8c2c6',.8)}{extrude('motion-sonar-retainers',s.nut,[0,0,-27.5],[0,0,0],1.3,'#b8c2c6',.8)}</group>)}</>)}
 </group>;
}
