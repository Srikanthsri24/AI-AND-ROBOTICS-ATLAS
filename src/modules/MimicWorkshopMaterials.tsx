import {createContext,useContext,useMemo,useEffect,type ReactNode} from 'react';
import {CanvasTexture,SRGBColorSpace,RepeatWrapping,DoubleSide,type Texture} from 'three';
type Surface='paper'|'edge'|'fabric'|'tape'|'cable';
type Maps=Record<Surface,{map:Texture;bumpMap:Texture}>;
const Context=createContext<Maps|null>(null);
function texture(kind:Surface,bump:boolean){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d')!,pixels=ctx.createImageData(512,512);let seed=1297;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const noise=random(),woven=kind==='fabric'||kind==='tape',cross=(x%8<3?1:0)+(y%8<3?1:0),layer=kind==='edge'?Math.sin(y*Math.PI/9):0;
  const value=bump?Math.round(128+(noise-.5)*40+(woven?(cross-1)*50:layer*35)):Math.round(245+(noise-.5)*15-(woven?cross*8:Math.max(0,layer)*15));
  const i=(y*512+x)*4;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=Math.max(0,Math.min(255,value));pixels.data[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 if(kind==='paper'){
  ctx.lineWidth=.5;ctx.strokeStyle=bump?'#8c8c8c':'#dadada';
  for(let i=0;i<950;i++){const x=random()*512,y=random()*512;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*6,y+random()*2);ctx.stroke();}
 }
 const map=new CanvasTexture(canvas);if(!bump)map.colorSpace=SRGBColorSpace;map.wrapS=map.wrapT=RepeatWrapping;map.anisotropy=4;return map;
}
export function MimicMaterialProvider({children}:{children:ReactNode}){
 const maps=useMemo(()=>{const make=(kind:Surface)=>({map:texture(kind,false),bumpMap:texture(kind,true)});return{paper:make('paper'),edge:make('edge'),fabric:make('fabric'),tape:make('tape'),cable:make('cable')};},[]);
 useEffect(()=>()=>{Object.values(maps).forEach(m=>{m.map.dispose();m.bumpMap.dispose();});},[maps]);return <Context.Provider value={maps}>{children}</Context.Provider>;
}
export function MimicMaterial({surface,color,attach}:{surface:Surface;color:string;attach?:string}){
 const maps=useContext(Context);return <meshStandardMaterial attach={attach} color={color} map={maps?.[surface].map} bumpMap={maps?.[surface].bumpMap} bumpScale={surface==='fabric'?.12:surface==='tape'?.06:surface==='cable'?.018:.04} roughness={surface==='cable'?.54:.9} side={DoubleSide}/>;
}
