import {memo,useMemo,useRef,useLayoutEffect} from 'react';
import {DoubleSide,Shape,Path,Matrix4,type Mesh,type TubeGeometry} from 'three';
import {bleArmCouplers,bleArmCouplerLocalFrame,bleArmServoFrames,bleArmExtensionCurve,bleArmHarnessRows,bleArmHarnessRadius,bleArmHarnessEndPose,type BleArmHarness,type HarnessRow} from '../data/ble-arm-harness';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import TerminalLabels from './BleArmTerminalLabels';
import {bleArmCouplerPoint} from '../data/ble-arm-harness';
const sleeveOptions={depth:11.5,bevelEnabled:false};
const Male=memo(function Male({ch,fit,selected,choose}:{ch:number;fit:BleArmHarness;selected:string;choose:(id:string)=>void}){
 const c=bleArmCouplers[ch],id=`ble-arm-servo-${ch}-extension-plug`,colour=selected===id?'#c4a2ff':'#353c50';
 return <group name={id} matrix={bleArmCouplerLocalFrame(ch).multiply(new Matrix4().makeTranslation(fit.male[ch],0,0))} matrixAutoUpdate={false} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>
 <mesh name={id+'-body'} position={[18,0,0]} castShadow><boxGeometry args={[12,3.3,7.6]}/><meshStandardMaterial color={colour} roughness={.5}/></mesh>
 {bleArmHarnessRows.map(r=><mesh key={r.id} name={id+'-'+r.id+'-pin'} position={[8.75,0,r.row*2.54]} castShadow><boxGeometry args={[10.5,.64,.64]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#bba672'} metalness={.8} roughness={.28}/></mesh>)}
 </group>;
});
const Conductor=memo(function Conductor({ch,row,angles,male,end,selected,choose}:{ch:number;row:HarnessRow;angles:readonly number[];male:number;end:number;selected:string;choose:(id:string)=>void}){
 const sleeve=useMemo(()=>{const s=new Shape();s.moveTo(-1.25,-1.25);s.lineTo(1.25,-1.25);s.lineTo(1.25,1.25);s.lineTo(-1.25,1.25);s.closePath();const h=new Path();h.moveTo(-.875,-.75);h.lineTo(-.875,.75);h.lineTo(.875,.75);h.lineTo(.875,-.75);h.closePath();s.holes.push(h);return s;},[]);
 const spec=bleArmHarnessRows.find(r=>r.id===row)!,curve=useMemo(()=>bleArmExtensionCurve(ch,row,angles,male,end),[ch,row,...angles,male,end]),initial=useRef(curve).current,tube=useRef<Mesh<TubeGeometry>>(null),id=`ble-arm-servo-${ch}-${row}-extension`,tip=id+'-end',pose=bleArmHarnessEndPose(ch,row,end),t=pose.terminal;
 useLayoutEffect(()=>{if(tube.current)rewriteCubeSatTube(tube.current.geometry,curve);},[curve]);
 const material=(key:string,c:string,metal=0)=><meshStandardMaterial color={selected===key?'#c4a2ff':c} roughness={metal?.28:.5} metalness={metal}/>;
 return <><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}><mesh ref={tube} castShadow><tubeGeometry args={[initial,1000,bleArmHarnessRadius,8,false]}/>{material(id,spec.colour)}</mesh>{row!=='signal'?<mesh position={pose.at}><ringGeometry args={[.27,.45,24]}/><meshStandardMaterial color={selected===id?'#c4a2ff':spec.colour} side={DoubleSide}/></mesh>:null}</group>
 <group name={tip} position={pose.at} userData={{partId:tip}} onClick={e=>{e.stopPropagation();choose(tip);}}>{row==='signal'?<><mesh name={tip+'-body'} position={[0,-2.6,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[sleeve,sleeveOptions]}/>{material(tip,'#30384b')}</mesh>{[-1,1].map(side=><mesh key={side} name={tip+'-leaf-'+side} position={[0,-.6,side*.39]}><boxGeometry args={[1.35,5,.16]}/>{material(tip,'#bda66d',.8)}</mesh>)}</>:<mesh name={tip+'-bare'} position={[0,0,-t.out[2]*5.5]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.27,.27,11,24]}/>{material(tip,'#c2996b',.8)}</mesh>}</group></>;
},(a,b)=>a.ch===b.ch&&a.row===b.row&&a.male===b.male&&a.end===b.end&&a.selected===b.selected&&a.choose===b.choose&&a.angles.every((v,i)=>v===b.angles[i]));
function BleArmExtensionHarness({angles,fit,selected,choose}:{angles:readonly number[];fit:BleArmHarness;selected:string;choose:(id:string)=>void}){
 const frames=bleArmServoFrames(angles);
 return <group name="ble-arm-extension-harnesses">{frames.map((matrix,ch)=><group key={ch}><group matrix={matrix} matrixAutoUpdate={false}><Male {...{ch,fit,selected,choose}}/></group>{bleArmHarnessRows.map(r=><Conductor key={r.id} {...{ch,angles,selected,choose}} row={r.id} male={fit.male[ch]} end={fit.ends[r.id][ch]}/>)}</group>)}</group>;
}
export function BleArmHarnessLabels({angles,fit,selected}:{angles:readonly number[];fit:BleArmHarness;selected:string}){
 const match=/^ble-arm-servo-([0-5])-(ground|power|signal)-extension(?:-end)?$/.exec(selected);if(!match)return null;const ch=+match[1],row=match[2] as HarnessRow,tip=bleArmHarnessEndPose(ch,row,fit.ends[row][ch]);
 return <TerminalLabels kind="servo" points={[bleArmCouplerPoint(ch,'male',fit.male[ch],row,angles),tip.at]} text={[bleArmCouplers[ch].label+' · '+row+' extension plug',tip.terminal.label]}/>;
}

export default memo(BleArmExtensionHarness,(a,b)=>a.fit===b.fit&&a.selected===b.selected&&a.choose===b.choose&&a.angles.every((v,i)=>v===b.angles[i]));
