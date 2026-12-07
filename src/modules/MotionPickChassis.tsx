import {useMemo,type ReactNode} from 'react';
import {Shape,Path,Vector2} from 'three';
import {BluetoothCarWheel} from './BluetoothCarMechanics';
import DriveRetention from './PickRoverDriveRetention';
import CasterRetention from './PickRoverCasterRetention';
import Scope from './MotionPickPartScope';
import {pickDriveHub,pickDriveWheelBore} from '../data/pick-rover-drive-hub';
import {pickChassisWheelScale} from '../data/pick-rover-chassis';
import {motionRover as C,motionDeckHoles,motionMotorMounts,motionLiftMounts} from '../data/motion-pick-rover-layout';
import type {MotionPoint} from '../data/motion-pick-mechanism';

function bore(s:Shape,x:number,y:number,r:number){const p=new Path();p.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(p);}
function rect(w:number,h:number){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
function ring(outer:number,inner:number,hex=false){const s=new Shape();if(hex){for(let n=0;n<6;n++){const a=n*Math.PI/3;n?s.lineTo(outer*Math.cos(a),outer*Math.sin(a)):s.moveTo(outer,0);}s.closePath();}else s.absarc(0,0,outer,0,Math.PI*2);bore(s,0,0,inner);return s;}

/** The motion pad rover's drilled deck, fitted drivetrain and rear caster.
 * It shares matched TT wheel/caster component envelopes, never a generic full
 * project model. Retainers, open bores and the independent wheel poses remain
 * actual geometry. Withdrawal is an explicit unpowered inspection pose. */
export default function MotionPickChassis({selected='',choose=()=>{},leftAngle=0,rightAngle=0,casterAngle=0,wheelWithdrawal=0,showLiftFasteners=true}:{selected?:string;choose?:(id:string)=>void;leftAngle?:number;rightAngle?:number;casterAngle?:number;wheelWithdrawal?:number;showLiftFasteners?:boolean}){
 const s=useMemo(()=>{
  const deck=new Shape();for(const[i,[x,z]]of[[-84,-45],[84,-45],[84,-40],[62.2,-40],[62.2,33],[84,33],[84,195],[-84,195],[-84,33],[-62.2,33],[-62.2,-40],[-84,-40]].entries())i?deck.lineTo(x,-z):deck.moveTo(x,-z);deck.closePath();for(const h of motionDeckHoles)bore(deck,h.x,-h.z,h.radius);
  const collar=rect(25.2,17.7);collar.holes.push(rect(22.8,15.3));
  const feet=([-1,1] as const).map(side=>{const p=rect(18.4,12);bore(p,side*.8,0,2.2);return p;});
  const fork=rect(8,20);bore(fork,0,-7,1.3);const forkTop=rect(16.6,8);bore(forkTop,0,0,3.1);
  const caster=[[1.3,-4.5],[8,-4.5],[9.8,-3],[10,-2],[10,2],[9.8,3],[8,4.5],[1.3,4.5],[1.3,-4.5]].map(p=>new Vector2(p[0],p[1]));
  return{deck,collar,feet,fork,forkTop,caster,hubBore:pickDriveWheelBore(),washer:ring(4.5,2.05),nut:ring(3.9,2.05,true)};
 },[]);
 const mat=(id:string,color:string,metalness=0)=>({color:selected===id?'#bc95fa':color,metalness,roughness:metalness?.35:.65});
 const owner=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{node}</group>;
 const box=(id:string,p:MotionPoint,size:MotionPoint,color:string,metalness=0)=><mesh position={[...p]} castShadow receiveShadow><boxGeometry args={[...size]}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>;
 const extrude=(id:string,shape:Shape,p:MotionPoint,rotation:MotionPoint,depth:number,color:string,metalness=0)=><mesh position={[...p]} rotation={[...rotation]} castShadow receiveShadow><extrudeGeometry args={[shape,{depth,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial {...mat(id,color,metalness)}/></mesh>;
 const anchor=(id:string,x:number,z:number,top:number,bottom:number)=>owner(id,<group position={[x,0,z]}><group name={id.startsWith('motion-lift-deck-')?'motion-lift-deck-screws':id+'-screws'}><mesh position={[0,(bottom+top+.8)/2,0]} castShadow><cylinderGeometry args={[1.9,1.9,top+.8-bottom,24]}/><meshStandardMaterial {...mat(id,'#a9b6c2',.7)}/></mesh><mesh position={[0,top+1.8,0]} castShadow><cylinderGeometry args={[3.5,3.5,2,6]}/><meshStandardMaterial {...mat(id,'#a9b6c2',.7)}/></mesh>{extrude(id,s.washer,[0,top,0],[-Math.PI/2,0,0],.8,'#a9b6c2',.7)}</group><group name={id.startsWith('motion-lift-deck-')?'motion-lift-deck-nuts':id+'-nuts'}>{extrude(id,s.nut,[0,bottom,0],[-Math.PI/2,0,0],3,'#9caab5',.7)}</group></group>);
 return <group name="motion-rover-chassis" userData={{units:'mm',project:'directory-75',authoredTeachingGeometry:true}}>
  {owner('motion-rover-deck',<mesh position={[0,C.bottom,0]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[s.deck,{depth:3,bevelEnabled:false,curveSegments:40}]}/><meshPhysicalMaterial {...mat('motion-rover-deck','#c8ae77')} transparent opacity={.83} roughness={.32} transmission={.12} thickness={3}/></mesh>)}
  {([-1,1] as const).map(side=>{const key=side<0?'left':'right',id='motion-'+key+'-wheel',motor='motion-'+key+'-motor';return <group key={side}>
   <group position={[side*(C.wheelX+wheelWithdrawal),C.wheelY,C.axleZ]}>{owner(id,<group scale={pickChassisWheelScale}><BluetoothCarWheel hubBore={s.hubBore} spin={side<0?leftAngle:rightAngle} selected={selected===id} name={id+'-rotation'}/></group>)}</group>
   <group name={`motion-${key}-motor-module`}><group position={[side*C.motorX,C.motorY,C.axleZ]}>
    {owner(motor,<>{box(motor,[0,0,0],[22.5,15,45],'#e3b62e')}{box(motor,[0,2,-15],[21.5,11,17.5],'#e7bd42')}{[-7,7].map(z=><group key={z}>{box(motor,[0,0,z],[22.7,15.2,1.3],'#cf9f24')}</group>)}<mesh position={[0,0,32]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[7,7,24.5,32]}/><meshStandardMaterial {...mat(motor,'#acb5ba',.75)}/></mesh>{box(motor,[0,0,45.5],[14.5,12.5,2.75],'#343b43')}<mesh position={[side*(11.25+pickDriveHub.shaftRoot-C.motorX)/2,3.5,0]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[5.1,5.1,pickDriveHub.shaftRoot-C.motorX-11.25,32]}/><meshStandardMaterial {...mat(motor,'#d8cdb1')}/></mesh>{[-16.5,16.5].map(z=><mesh key={z} position={[side*11.4,1.25,z]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[1.4,1.4,1,16]}/><meshStandardMaterial {...mat(motor,'#8e8a7c',.65)}/></mesh>)}</>)}
    {[-3.5,3.5].map((x,i)=>owner(`motion-${key}-terminal-${i}`,box(`motion-${key}-terminal-${i}`,[x,0,48.25],[1.4,3,3.25],'#bfa56a',.75)))}
   </group>
   {owner('motion-'+key+'-supports',<>{[-7,7].map(z=><group key={z}>{extrude('motion-'+key+'-supports',s.collar,[side*75,29,z-1],[0,0,0],2,'#9ba8b5',.6)}{extrude('motion-'+key+'-supports',s.feet[side<0?0:1],[side*53.2,32.6,z],[-Math.PI/2,0,0],2.4,'#9ba8b5',.6)}</group>)}</>)}
  </group></group>;})}
  {motionMotorMounts.map(m=>anchor(`motion-motor-anchor-${m.side<0?'left':'right'}-${m.z}`,m.x,m.z,38,29.6))}
  {showLiftFasteners&&motionLiftMounts.map((m,i)=>anchor('motion-lift-deck-fastener-'+i,m.x,m.z,41,32))}
  <Scope from="pick-drive" to="motion-drive"><DriveRetention leftAngle={leftAngle} rightAngle={rightAngle} wheelWithdrawal={wheelWithdrawal} selected={selected.replace(/^motion-drive/,'pick-drive')} choose={id=>choose(id.replace(/^pick-drive/,'motion-drive'))}/></Scope>
  <group position={[0,0,C.casterZ]}>
   {owner('motion-caster-wheel',<mesh position={[0,10,0]} rotation={[casterAngle,0,Math.PI/2]} castShadow><latheGeometry args={[s.caster,48]}/><meshStandardMaterial {...mat('motion-caster-wheel','#313942')} roughness={.8}/></mesh>)}
   {owner('motion-caster-fork',<>{[-1,1].map(side=><group key={side}>{extrude('motion-caster-fork',s.fork,[side*6.8-1.5,17,0],[0,Math.PI/2,0],3,'#aeb7bf',.65)}</group>)}{extrude('motion-caster-fork',s.forkTop,[0,23.5,0],[-Math.PI/2,0,0],3,'#aeb7bf',.65)}</>)}
   <Scope from="pick-rover-caster" to="motion-caster"><CasterRetention selected={selected.replace(/^motion-caster/,'pick-rover-caster')} choose={id=>choose(id.replace(/^pick-rover-caster/,'motion-caster'))}/></Scope>
  </group>
 </group>;
}
