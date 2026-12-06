import CrimpBarrel from './BleArmCrimpBarrel';
import MovingRetainer from './BleArmMovingRetainers';
import {memo,useMemo,useRef,useLayoutEffect} from 'react';
import {DoubleSide,Shape,Path,Matrix4,type Mesh,type TubeGeometry} from 'three';
import {bleArmCouplers,bleArmCouplerLocalFrame,bleArmServoFrames,bleArmExtensionCurve,bleArmHarnessRows,bleArmHarnessRadius,bleArmHarnessEndPose,type BleArmHarness,type HarnessRow} from '../data/ble-arm-harness';
import {rewriteCubeSatTube} from './cubesat-tube-motion';
import TerminalLabels from './BleArmTerminalLabels';
import {bleArmCouplerPoint} from '../data/ble-arm-harness';
const sleeveOptions={depth:11.5,bevelEnabled:false},maleOptions={depth:12,bevelEnabled:false};
const Male=memo(function Male({ch,fit,selected,choose}:{ch:number;fit:BleArmHarness;selected:string;choose:(id:string)=>void}){
 const shape=useMemo(()=>{const s=new Shape();s.moveTo(-3.8,-1.65);s.lineTo(3.8,-1.65);s.lineTo(3.8,1.65);s.lineTo(-3.8,1.65);s.closePath();for(const z of[-2.54,0,2.54]){const h=new Path();h.absarc(z,0,.55,0,Math.PI*2,true);s.holes.push(h);}return s;},[]);const c=bleArmCouplers[ch],id=`ble-arm-servo-${ch}-extension-plug`,colour=selected===id?'#c4a2ff':'#353c50';
 return <group name={id} matrix={bleArmCouplerLocalFrame(ch).multiply(new Matrix4().makeTranslation(fit.male[ch],0,0))} matrixAutoUpdate={false} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>
 <mesh name={id+'-body'} position={[12,0,0]} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shape,maleOptions]}/><meshStandardMaterial color={colour} roughness={.5}/></mesh>
 {bleArmHarnessRows.map(r=><mesh key={r.id} name={id+'-'+r.id+'-pin'} position={[8.75,0,r.row*2.54]} castShadow><boxGeometry args={[10.5,.64,.64]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#bba672'} metalness={.8} roughness={.28}/></mesh>)}
 {bleArmHarnessRows.map(r=><group key={r.id}><mesh name={id+'-'+r.id+'-core'} position={[19.5,0,r.row*2.54]} rotation={[0,0,-Math.PI/2]} castShadow><cylinderGeometry args={[.27,.27,11,24]}/><meshStandardMaterial color={selected===id?'#c4a2ff':'#b78960'} metalness={.8} roughness={.3}/></mesh><CrimpBarrel name={id+'-'+r.id+'-barrel'} at={[13,0,r.row*2.54]} rotation={[0,Math.PI/2,0]} colour={selected===id?'#c4a2ff':'#bba672'}/><mesh position={[24,0,r.row*2.54]} rotation={[0,Math.PI/2,0]}><ringGeometry args={[.27,.45,24]}/><meshStandardMaterial color={selected===id?'#c4a2ff':r.colour} side={DoubleSide}/></mesh></group>)}
 </group>;
});
const Conductor=memo(function Conductor({ch,row,angles,male,end,fit,selected,choose}:{ch:number;row:HarnessRow;angles:readonly number[];male:number;end:number;fit:BleArmHarness;selected:string;choose:(id:string)=>void}){
 const sleeve=useMemo(()=>{const s=new Shape();s.moveTo(-1.25,-1.25);s.lineTo(1.25,-1.25);s.lineTo(1.25,1.25);s.lineTo(-1.25,1.25);s.closePath();const h=new Path();h.moveTo(-.875,-.75);h.lineTo(-.875,.75);h.lineTo(.875,.75);h.lineTo(.875,-.75);h.closePath();s.holes.push(h);return s;},[]);
 const spec=bleArmHarnessRows.find(r=>r.id===row)!,curve=useMemo(()=>bleArmExtensionCurve(ch,row,angles,male,end,fit),[ch,row,...angles,male,end,...(ch===5?fit.male:[]),...(ch===5?fit.female:[])]),initial=useRef(curve).current,tube=useRef<Mesh<TubeGeometry>>(null),id=`ble-arm-servo-${ch}-${row}-extension`,tip=id+'-end',pose=bleArmHarnessEndPose(ch,row,end),t=pose.terminal;
 useLayoutEffect(()=>{if(tube.current)rewriteCubeSatTube(tube.current.geometry,curve);},[curve]);
 const material=(key:string,c:string,metal=0)=><meshStandardMaterial color={selected===key?'#c4a2ff':c} roughness={metal?.28:.5} metalness={metal}/>;
 return <><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}><mesh ref={tube} castShadow><tubeGeometry args={[initial,1000,bleArmHarnessRadius,8,false]}/>{material(id,spec.colour)}</mesh>{<mesh position={pose.exit} rotation={row==='signal'?[-Math.PI/2,0,0]:[0,0,0]}><ringGeometry args={[.27,.45,24]}/><meshStandardMaterial color={selected===id?'#c4a2ff':spec.colour} side={DoubleSide}/></mesh>}</group>
 <group name={tip} position={pose.at} userData={{partId:tip}} onClick={e=>{e.stopPropagation();choose(tip);}}>{row==='signal'?<><mesh name={tip+'-body'} position={[0,-2.6,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[sleeve,sleeveOptions]}/>{material(tip,'#30384b')}</mesh>{[-1,1].map(side=><mesh key={side} name={tip+'-leaf-'+side} position={[0,-.35,side*.39]}><boxGeometry args={[1.35,4.5,.16]}/>{material(tip,'#bda66d',.8)}</mesh>)}<mesh name={tip+'-core'} position={[0,5.95,0]} castShadow><cylinderGeometry args={[.27,.27,7.9,24]}/>{material(tip,'#b78960',.8)}</mesh><CrimpBarrel name={tip+'-barrel'} at={[0,1,0]} rotation={[-Math.PI/2,0,0]} colour={selected===tip?'#c4a2ff':'#bda66d'}/></>:<mesh name={tip+'-bare'} position={[0,0,-t.out[2]*5.5]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.27,.27,11,24]}/>{material(tip,'#c2996b',.8)}</mesh>}</group></>;
},(a,b)=>a.ch===b.ch&&a.row===b.row&&a.male===b.male&&a.end===b.end&&a.selected===b.selected&&a.choose===b.choose&&(a.ch!==5||a.fit.male.every((v,i)=>v===b.fit.male[i])&&a.fit.female.every((v,i)=>v===b.fit.female[i]))&&a.angles.every((v,i)=>v===b.angles[i]));
function BleArmExtensionHarness({angles,fit,selected,choose}:{angles:readonly number[];fit:BleArmHarness;selected:string;choose:(id:string)=>void}){
 const frames=bleArmServoFrames(angles);
 return <group name="ble-arm-extension-harnesses">{frames.map((matrix,ch)=><group key={ch}><group matrix={matrix} matrixAutoUpdate={false}><Male {...{ch,fit,selected,choose}}/><MovingRetainer {...{ch,selected,choose}}/></group>{bleArmHarnessRows.map(r=><Conductor key={r.id} {...{ch,angles,fit,selected,choose}} row={r.id} male={fit.male[ch]} end={fit.ends[r.id][ch]}/>)}</group>)}</group>;
}
export function BleArmHarnessLabels({angles,fit,selected}:{angles:readonly number[];fit:BleArmHarness;selected:string}){
 const match=/^ble-arm-servo-([0-5])-(ground|power|signal)-extension(?:-end)?$/.exec(selected);if(!match)return null;const ch=+match[1],row=match[2] as HarnessRow,tip=bleArmHarnessEndPose(ch,row,fit.ends[row][ch]);
 return <TerminalLabels kind="servo" points={[bleArmCouplerPoint(ch,'male',fit.male[ch],row,angles),tip.at]} text={[bleArmCouplers[ch].label+' · '+row+' extension plug',tip.terminal.label]}/>;
}

export default memo(BleArmExtensionHarness,(a,b)=>a.fit===b.fit&&a.selected===b.selected&&a.choose===b.choose&&a.angles.every((v,i)=>v===b.angles[i]));
