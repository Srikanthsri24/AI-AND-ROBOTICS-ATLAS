import {greenhouseFanCradleFloorShape,greenhouseFanCradleWireSideShape} from './greenhouse-fan-cradle-geometry';
import WallRetainers from './GreenhouseWallRetainers';
import {greenhouseBackWallShape} from './greenhouse-back-wall-geometry';
import {greenhouseSideWallShape} from './greenhouse-side-wall-geometry';
import {greenhouseRoofPanelShape} from './greenhouse-roof-panel-geometry';
import{useMemo,type ReactNode}from'react';
import{Path,Shape}from'three';
type P=[number,number,number];
type Props={selected:string;choose:(id:string)=>void;opening?:number;wallRetainerFit?:Readonly<Record<string,number>>;wallRetainersIntroduced?:ReadonlySet<string>};
function rectangle(w:number,h:number,holes:readonly(readonly[number,number,number])[]=[]){const s=new Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();for(const[x,y,r]of holes){const hole=new Path();hole.absarc(x,y,r,0,2*Math.PI,true);s.holes.push(hole);}return s;}
export default function GreenhouseCabinet({selected,choose,opening=0,wallRetainerFit,wallRetainersIntroduced}:Props){
 if(!Number.isFinite(opening)||opening<0||opening>1)throw new RangeError('Invalid greenhouse service opening');
 const shapes=useMemo(()=>{const right=greenhouseSideWallShape('right');const saddle=new Shape();saddle.absarc(0,0,2.8,0,Math.PI,false);saddle.absarc(0,0,2.415,Math.PI,0,true);saddle.closePath();return{left:greenhouseSideWallShape('left'),right,back:greenhouseBackWallShape(),door:rectangle(98,216,[[-40,0,5]]),roof:greenhouseRoofPanelShape(),fanFloor:greenhouseFanCradleFloorShape(),fanWireSide:greenhouseFanCradleWireSideShape(),saddle};},[]);
 const c=(id:string,color:string)=>selected===id?'#c4a2ff':color;
 const tag=(id:string,children:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
 const box=(id:string,pos:P,size:P,color:string,metal=0)=><mesh key={pos.join(',')} position={pos} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={c(id,color)} roughness={metal?.38:.6} metalness={metal}/></mesh>;
 const panel=(id:string,shape:Shape,pos:P,rotation:P)=><mesh position={pos} rotation={rotation}><extrudeGeometry args={[shape,{depth:1.5,bevelEnabled:false,curveSegments:32}]}/><meshStandardMaterial color={c(id,'#cbdfe4')} transparent opacity={selected===id?.55:.13} depthWrite={false} roughness={.16} side={2}/></mesh>;
 return <group name="greenhouse-cabinet">
 <WallRetainers {...{selected,choose}} fit={wallRetainerFit} introduced={wallRetainersIntroduced}/>
 {tag('greenhouse-frame',<>{[24,226].flatMap(x=>[-86,126].map(z=>box('greenhouse-frame',[x,132.5,z],[8,235,8],'#81758e',.65)))}{[19,246].flatMap(y=>[-86,126].map(z=>box('greenhouse-frame',[125,y,z],[194,8,8],'#81758e',.65)))}{[19,246].flatMap(y=>[24,226].map(x=>box('greenhouse-frame',[x,y,20],[8,8,204],'#81758e',.65)))}</>)}
 {tag('greenhouse-frame-caps',<>{[24,226].flatMap(x=>[-86,126].map(z=><mesh key={x+':'+z} position={[x,250.3,z]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1,2.3,20]}/><meshStandardMaterial color={c('greenhouse-frame-caps','#b9b7be')} metalness={.8}/></mesh>))}</>)}
 {tag('greenhouse-panel-left',panel('greenhouse-panel-left',shapes.left,[18.5,132.5,20],[0,Math.PI/2,0]))}
 {tag('greenhouse-panel-right',panel('greenhouse-panel-right',shapes.right,[230,132.5,20],[0,Math.PI/2,0]))}
 {tag('greenhouse-panel-back',panel('greenhouse-panel-back',shapes.back,[125,132.5,-91.5],[0,0,0]))}
 {tag('greenhouse-panel-roof',panel('greenhouse-panel-roof',shapes.roof,[125,250,20],[-Math.PI/2,0,0]))}
 {tag('greenhouse-door-tracks',<>{[22.5,241.5].map(y=><group key={y}>{box('greenhouse-door-tracks',[125,y,133],[194,1,9],'#695778',.5)}{[130,133,136].map(z=>box('greenhouse-door-tracks',[125,y+(y<100?1.5:-1.5),z],[194,3,.5],'#695778',.5))}</group>)}</>)}
 <group name="greenhouse-left-pane-slide" position={[opening*96,0,0]}>{tag('greenhouse-door-left',<>{panel('greenhouse-door-left',shapes.door,[77,132,131],[0,0,0])}{[32,122].map(x=>box('greenhouse-door-left',[x,23.5,131.75],[4,1,1.5],'#ddd7e3'))}</>)}</group>
 {tag('greenhouse-door-right',<>{panel('greenhouse-door-right',shapes.door,[173,132,134],[0,0,0])}{[128,218].map(x=>box('greenhouse-door-right',[x,23.5,134.75],[4,1,1.5],'#ddd7e3'))}</>)}
 {tag('greenhouse-exhaust-screen',<group position={[150,210,-92.2]}><mesh><torusGeometry args={[17,.7,10,64]}/><meshStandardMaterial color={c('greenhouse-exhaust-screen','#9b9da7')} metalness={.7}/></mesh>{Array.from({length:11},(_,i)=>{const v=(i-5)*2.8,l=2*Math.sqrt(15.7**2-v*v);return <group key={i}>{box('greenhouse-exhaust-screen',[v,0,0],[.3,l,.3],'#8d939b',.7)}{box('greenhouse-exhaust-screen',[0,v,-.35],[l,.3,.3],'#8d939b',.7)}</group>;})}</group>)}
 {tag('greenhouse-fan-cradle',<><mesh position={[150,193,-65]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow><extrudeGeometry args={[shapes.fanFloor,{depth:2,bevelEnabled:false}]}/><meshStandardMaterial color={c('greenhouse-fan-cradle','#6c587f')} metalness={.55} roughness={.38}/></mesh>{[-1,1].map(s=><group key={s}>{box('greenhouse-fan-cradle',[150+s*16,194,-79],[4,2,20],'#6c587f',.55)}{box('greenhouse-fan-cradle',[150+s*16,189,-89],[4,12,2],'#6c587f',.55)}{s===1?<mesh position={[165.5,210,-65]} rotation={[0,Math.PI/2,0]} castShadow><extrudeGeometry args={[shapes.fanWireSide,{depth:1.5,bevelEnabled:false}]}/><meshStandardMaterial color={c('greenhouse-fan-cradle','#6c587f')} metalness={.55} roughness={.38}/></mesh>:box('greenhouse-fan-cradle',[133.75,210.5,-65],[1.5,31,8],'#6c587f',.55)}{box('greenhouse-fan-cradle',[150+s*14.5,226,-65],[4,1,8],'#6c587f',.55)}{[185,192].map(y=><mesh key={y} position={[150+s*16,y,-87.7]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.4,1.4,.6,6]}/><meshStandardMaterial color={c('greenhouse-fan-cradle','#b9b8c3')} metalness={.8}/></mesh>)}</group>)}</>)}
 {tag('greenhouse-temperature-clip',<>{box('greenhouse-temperature-clip',[228.5,187,5.5],[3,10,12],'#d0c5df')}{box('greenhouse-temperature-clip',[221.75,187,6.5],[13.5,1.5,1.5],'#d0c5df')}<mesh position={[215,186.5,10]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[shapes.saddle,{depth:1,bevelEnabled:false,curveSegments:40}]}/><meshStandardMaterial color={c('greenhouse-temperature-clip','#c8bdd7')} roughness={.65}/></mesh></>)}
 </group>;
}
