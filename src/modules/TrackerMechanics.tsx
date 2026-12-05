import {useMemo,useEffect,type ReactNode} from 'react';
import {Text} from '@react-three/drei';
import {Path,Shape,DataTexture,RepeatWrapping,SRGBColorSpace,LinearFilter,LinearMipmapLinearFilter} from 'three';
import {trackerMechanicalPose,trackerMechanics as M,type TrackerPoint as Point} from '../data/solar-tracker-mechanics';
type Props={selected?:string;choose?:(id:string)=>void;pan?:number;tilt?:number;panel?:boolean;tiltIndex?:number;children?:ReactNode};
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
function rect(w:number,h:number,cx=0,cy=0){const s=new Shape();s.moveTo(cx-w/2,cy-h/2);s.lineTo(cx+w/2,cy-h/2);s.lineTo(cx+w/2,cy+h/2);s.lineTo(cx-w/2,cy+h/2);s.closePath();return s;}
function hole(s:Shape,x:number,y:number,r:number){const p=new Path();p.absarc(x,y,r,0,2*Math.PI,true);s.holes.push(p);}
function windowHole(s:Shape,x:number,y:number,w:number,h:number){const p=new Path();p.moveTo(x-w/2,y-h/2);p.lineTo(x-w/2,y+h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x+w/2,y-h/2);p.closePath();s.holes.push(p);}
function ring(r:number,bore:number){const s=new Shape();s.absarc(0,0,r,0,Math.PI*2,false);hole(s,0,0,bore);return s;}
export default function TrackerMechanics({selected='',choose=()=>{},pan=90,tilt=90,panel=true,tiltIndex=0,children}:Props){
  const pose=trackerMechanicalPose(pan,tilt,tiltIndex);
  const etfe=useMemo(()=>{const pixels=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const dx=x%8-3.5,dy=y%8-3.5,r=Math.hypot(dx,dy),glint=r<2.8?Math.round((2.8-r)*4+dx*1.2):0;pixels.set([47+glint,57+glint,73+glint,255],(y*32+x)*4);}const texture=new DataTexture(pixels,32,32);texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(32,32);texture.colorSpace=SRGBColorSpace;texture.magFilter=LinearFilter;texture.minFilter=LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.anisotropy=8;texture.needsUpdate=true;return texture;},[]);
  useEffect(()=>()=>etfe.dispose(),[etfe]);
  const s=useMemo(()=>{
    const base=rect(37,33);for(const[x,,z]of M.baseHoles)hole(base,x,-z,1.6);hole(base,0,0,.7);for(const[x,z]of[[-6,0],[6,0],[0,-6],[0,6]])hole(base,x,-z,.65);
    const grommets=Object.fromEntries((['pan','tilt'] as const).map(axis=>{const p=rect(4,3);for(const lane of[-1,0,1])hole(p,axis==='tilt'?-lane*1.2:0,axis==='pan'?lane*.9:0,.35);return[axis,p];})) as Record<'pan'|'tilt',Shape>;
    const servoShell=rect(23,12,5.5);windowHole(servoShell,5.5,0,21.4,10.4);
    const ears=[rect(4.3,12,-8.15),rect(4.3,12,19.15)];for(let i=0;i<2;i++)hole(ears[i],i===0?-8.15:19.15,0,1.1);
    const gearcase=rect(23,12,5.5);hole(gearcase,0,0,2.4);
    const panHorn=new Shape();panHorn.moveTo(-2,-8);for(const[x,y]of[[2,-8],[2,-2],[8,-2],[8,2],[2,2],[2,8],[-2,8],[-2,2],[-8,2],[-8,-2],[-2,-2]])panHorn.lineTo(x,y);panHorn.closePath();hole(panHorn,0,0,.65);for(const[x,y]of[[-6,0],[6,0],[0,-6],[0,6]])hole(panHorn,x,y,.75);
    const seamLug=rect(5,5);hole(seamLug,0,0,.8);
    // Split the prepared floor into two real polygons rather than overlapping copies.
    const floorHalf=(left:boolean)=>{const x0=left?-22.5:5.5,x1=left?5.5:22.5,cut0=left?-6.4:5.5,cut1=left?5.5:17.4,p=new Shape();p.moveTo(x0,-15);p.lineTo(x1,-15);p.lineTo(x1,-6.4);p.lineTo(cut1,-6.4);p.lineTo(cut0,-6.4);p.lineTo(cut0,6.4);p.lineTo(cut1,6.4);p.lineTo(x1,6.4);p.lineTo(x1,21);p.lineTo(x0,21);p.closePath();if(!left){p.holes=[];const q=new Shape();q.moveTo(x0,-15);q.lineTo(x1,-15);q.lineTo(x1,21);q.lineTo(x0,21);q.lineTo(x0,6.4);q.lineTo(cut1,6.4);q.lineTo(cut1,-6.4);q.lineTo(x0,-6.4);q.closePath();hole(q,19.15,0,1.1);return q;}hole(p,-8.15,0,1.1);return p;};
    const fork=new Shape();fork.moveTo(10,12);fork.lineTo(10,20);fork.lineTo(-12,58);fork.lineTo(-18,58);fork.lineTo(-18,12);fork.closePath();hole(fork,-15,55,1.4);const light=new Path();light.moveTo(4,20);light.lineTo(-10,50);light.lineTo(-10,20);light.closePath();fork.holes.push(light);windowHole(fork,0,15.5,12.6,2.4);const rightFork=fork.clone();hole(rightFork,-15,45,.7);const pocketFork=fork.clone();pocketFork.holes=pocketFork.holes.filter((_,i)=>i!==0);windowHole(pocketFork,-15,50.4,4.3,12.2);const tiltArm=rect(11,4,5,0);hole(tiltArm,10,0,.65);
    const carrierPlate=rect(16,33.5,0,-4.75);windowHole(carrierPlate,0,-5.5,13,24);for(const y of[-19.15,8.15])hole(carrierPlate,0,y,1.1);
    const lug=rect(8,16,0,4);hole(lug,0,0,1.4);
    const top=rect(38,36);for(const[x,z]of[[-12,-11],[12,-11],[-12,11],[12,11]])hole(top,x,z,1.1);
    const backing=rect(67,67);for(const x of[-15,15])windowHole(backing,x,-27,10.6,7.6);const shaft=ring(1.95,.6),head=ring(1.7,0);head.holes=[];const cross=new Path();cross.moveTo(-.175,-1.25);for(const[x,y]of[[.175,-1.25],[.175,-.175],[1.25,-.175],[1.25,.175],[.175,.175],[.175,1.25],[-.175,1.25],[-.175,.175],[-1.25,.175],[-1.25,-.175],[-.175,-.175]])cross.lineTo(x,y);cross.closePath();head.holes.push(cross);
    return {base,grommets,servoShell,ears,gearcase,panHorn,seamLug,floor:[floorHalf(true),floorHalf(false)],fork,rightFork,pocketFork,tiltArm,carrierPlate,lug,top,shaft,head,backing};
  },[]);
  const renderCache=useMemo(()=>({rings:new Map<string,Shape>(),extrusion:new Map<number,{depth:number;bevelEnabled:false;curveSegments:number}>()}),[]),cachedRing=(r:number,b:number)=>{const key=r+'/'+b;let shape=renderCache.rings.get(key);if(!shape){shape=ring(r,b);renderCache.rings.set(key,shape);}return shape;},extrusion=(depth:number)=>{let options=renderCache.extrusion.get(depth);if(!options){options={depth,bevelEnabled:false,curveSegments:32};renderCache.extrusion.set(depth,options);}return options;};
  const c=(id:string,color:string)=>selected===id?'#b78be8':color;
  const tag=(id:string,children:ReactNode)=><group name={id} key={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{children}</group>;
  const box=(id:string,p:Point,size:Point,color:string,metal=0)=><mesh position={p} castShadow><boxGeometry args={size}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.28:.58}/></mesh>;
  const ex=(id:string,shape:Shape,p:Point,depth:number,color:string,rotation:Point=[-Math.PI/2,0,0],glass=false)=><mesh position={p} rotation={rotation} castShadow><extrudeGeometry args={[shape,extrusion(depth)]}/>{glass?<meshPhysicalMaterial color={c(id,color)} transparent opacity={.76} roughness={.28} clearcoat={.7}/>:<meshStandardMaterial color={c(id,color)} roughness={.56}/>}</mesh>;
  const disc=(id:string,p:Point,r:number,h:number,color:string,metal=0)=><mesh position={p} castShadow><cylinderGeometry args={[r,r,h,32]}/><meshStandardMaterial color={c(id,color)} metalness={metal} roughness={metal?.28:.55}/></mesh>;
  const screw=(id:string,p:Point,length=4)=>tag(id,<group position={p}>{disc(id,[0,-length/2,0],.6,length,'#a5adb8',.8)}{disc(id,[0,.3,0],1.7,.6,'#b4bec6',.8)}{ex(id,s.head,[0,.6,0],.18,'#c3cbd1')}</group>);
  const servo=(axis:'pan'|'tilt')=>{const id=(part:string)=>`tracker-${axis}-${part}`;return <>
    {tag(id('case'),<>{ex(id('case'),s.servoShell,[0,-27.5,0],21,'#244ca8',undefined,true)}{box(id('case'),[5.5,-27,0],[23,1,12],'#20519e')}{disc(id('case'),[11,-18,0],3.4,13,'#b7c1c4',.8)}{box(id('case'),[4,-25,0],[15,.7,8],'#3c8370')}{[0,6,11].map((x,i)=><group key={x}>{disc(id('case'),[x,-6.9-i*.8,0],i===0?4.2:2.3,1.1,'#e5e0ce')}{Array.from({length:16},(_,n)=><group key={n} position={[x+Math.cos(n*Math.PI/8)*(i===0?4.1:2.2),-6.9-i*.8,Math.sin(n*Math.PI/8)*(i===0?4.1:2.2)]} rotation={[0,-n*Math.PI/8,0]}>{box(id('case'),[0,0,0],[.45,1.1,.45],'#e5e0ce')}</group>)}</group>)}</>)}
    {tag(id('gearbox'),<>{ex(id('gearbox'),s.gearcase,[0,-6.5,0],3,'#244ca8',undefined,true)}{ex(id('gearbox'),cachedRing(4.6,1.98),[0,-4.55,0],1.3,'#2352b2')}</>)}
    {tag(id('ears'),<>{s.ears.map((ear,i)=><group key={i}>{ex(id('ears'),ear,[0,-10.5,0],2,'#2451ad',undefined,true)}</group>)}</>)}
    {tag(id('label'),<group position={[5.5,-17,6.02]}>{box(id('label'),[0,0,0],[16,11,.08],'#d7bc77')}{box(id('label'),[0,0,.055],[15,10,.04],'#28282c')}<Text ref={m=>{if(m)m.gpuAccelerateSDF=false;}} raycast={()=>{}} position={[0,2.5,.1]} font={font} fontSize={1.55} color="#d7bc77">MICRO SERVO</Text><Text ref={m=>{if(m)m.gpuAccelerateSDF=false;}} raycast={()=>{}} position={[0,-1,.1]} font={font} fontSize={2.4} color="#d7bc77">SG90 · 9g</Text></group>)}
    {tag(id('case-screws'),<>{[-4.6,15.6].flatMap(x=>[-4.7,4.7].map(z=><group key={x+','+z}>{disc(id('case-screws'),[x,-17.5,z],.35,20.5,'#b6bfc6',.7)}{disc(id('case-screws'),[x,-27.7,z],.9,.45,'#9ba6b1',.7)}</group>))}</>)}
    {tag(id('grommet'),ex(id('grommet'),s.grommets[axis],[16.55,-24.2,0],2.5,'#282a30',[0,Math.PI/2,0]))}
  </>;};
  return <group name="tracker-mechanics" userData={{units:'mm',dimensions:M}}>
    {tag('tracker-base',ex('tracker-base',s.base,[0,0,0],3,'#22262c'))}
    {tag('tracker-pan-horn',<>{ex('tracker-pan-horn',s.panHorn,[0,3,0],1.6,'#e7e5da')}{ex('tracker-pan-horn',cachedRing(3.3,1.95),[0,4.6,0],2.4,'#e7e5da')}{[[-6,0],[6,0],[0,-6],[0,6]].map(([x,z])=><group key={x+','+z}>{disc('tracker-pan-horn',[x,3.4,z],.55,3,'#959fa9',.7)}{disc('tracker-pan-horn',[x,4.9,z],1.2,.5,'#adb8c3',.7)}</group>)}</>)}
    {tag('tracker-pan-shaft',ex('tracker-pan-shaft',s.shaft,[0,6,0],3.5,'#eae7d9'))}
    <group position={[0,0,0]} rotation={[Math.PI,0,0]}>{screw('tracker-pan-retainer',[0,0,0],7.2)}</group>
    <group name="tracker-pan-motion" rotation={[0,pose.yaw,0]}>
      <group position={M.panShaft} rotation={[Math.PI,0,0]}>{servo('pan')}</group>
      {['left','right'].map((side,i)=>{const id='tracker-pan-'+side;return tag(id,<>{ex(id,s.floor[i],[0,10,0],2,'#25292e')}{i===0?ex(id,s.fork,[-23,0,0],2,'#25292e',[0,Math.PI/2,0]):<>{ex(id,s.pocketFork,[21,0,0],1.2,'#25292e',[0,Math.PI/2,0])}{ex(id,s.rightFork,[22.2,0,0],.8,'#25292e',[0,Math.PI/2,0])}</>}{ex(id,cachedRing(1.8,1.1),[i===0?-8.15:19.15,12,0],2.5,'#25292e')}{[-11,17].map(z=><group key={z}>{ex(id,s.seamLug,[i===0?2.5:5.5,14.5,z],3,'#25292e',[0,Math.PI/2,0])}</group>)}</>);})}
      {[-11,17].map((z,i)=><group key={z} position={[8.5,14.5,z]} rotation={[0,0,-Math.PI/2]}>{screw('tracker-pan-join-'+i,[0,0,0],6)}</group>)}
      {tag('tracker-tilt-horn',<group position={[19,55,15]} rotation={[0,0,-Math.PI/2]}>{ex('tracker-tilt-horn',cachedRing(3.3,1.95),[0,-1,0],2.5,'#e4e2d5')}{ex('tracker-tilt-horn',s.tiltArm,[0,1.4,0],1.6,'#e4e2d5')}{disc('tracker-tilt-horn',[10,2.65,0],.55,2.5,'#acb6bf',.7)}{disc('tracker-tilt-horn',[10,1.15,0],1.15,.5,'#acb6bf',.7)}</group>)}
      {tag('tracker-tilt-shaft',<group position={[19,55,15]} rotation={[0,0,-Math.PI/2]}>{ex('tracker-tilt-shaft',s.shaft,[0,-3.5,0],3.5,'#e9e5d6')}</group>)}
      <group position={[23,55,15]} rotation={[0,0,-Math.PI/2]}>{screw('tracker-tilt-retainer',[0,0,0],5.5)}</group>
      {tag('tracker-tilt-pivot',<group position={[-23,55,15]} rotation={[0,0,-Math.PI/2]}>{disc('tracker-tilt-pivot',[0,2,0],1.15,4,'#333942')}{disc('tracker-tilt-pivot',[0,-.5,0],2.3,1,'#333942')}</group>)}
      <group name="tracker-tilt-motion" position={M.tiltPivot} rotation={[pose.tilt,0,0]}>
        {tag('tracker-tilt-carrier',<>{ex('tracker-tilt-carrier',s.top,[0,10.5,0],1.5,'#25292e')}{ex('tracker-tilt-carrier',s.lug,[-21,0,0],2,'#25292e',[0,Math.PI/2,0])}{ex('tracker-tilt-carrier',s.carrierPlate,[6.5,0,0],2,'#25292e',[0,Math.PI/2,0])}</>)}
        <group position={[19,0,0]} rotation={[0,0,-Math.PI/2]}>{servo('tilt')}</group>
        {[8.15,-19.15].map((y,i)=><group key={y} position={[10.5,y,0]} rotation={[0,0,-Math.PI/2]}>{screw('tracker-tilt-mount-'+i,[0,0,0],4)}</group>)}
        {panel&&<>{tag('tracker-backing',ex('tracker-backing',s.backing,[0,12,0],1.5,'#bca477'))}
        {tag('tracker-panel',<>{box('tracker-panel',[0,15.05,0],M.panel,'#a9adb3')}<mesh position={[0,16.625,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[63.5,63.5]}/><meshPhysicalMaterial map={etfe} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} color={selected==='tracker-panel'?'#b78be8':'#d0d7e2'} roughness={.62} clearcoat={.12} clearcoatRoughness={.65} specularIntensity={.25}/></mesh>{Array.from({length:9},(_,i)=><group key={i}><mesh position={[(i-4)*6.2,16.637,0]}><boxGeometry args={[.06,.012,62]}/><meshStandardMaterial color={c('tracker-panel','#30394a')} roughness={.58} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2}/></mesh></group>)}{[-1,1].map(side=><group key={side}>{box('tracker-panel',[side*15,13.48,27],[7,.04,4],'#b5a067',.7)}</group>)}</>)}
        {tag('tracker-panel-insulation',<>{[-1,1].map(side=><group key={side}>{box('tracker-panel-insulation',[side*15,13.36,27],[10,.2,7],'#30323a')}</group>)}</>)}
        </>}
        <group name="tracker-payload-datum" position={[0,M.payloadOffset,0]}>{children}</group>
      </group>
    </group>
  </group>;
}
