import {useMemo,useEffect} from 'react';import {RoundedBox} from '@react-three/drei';import {Shape,ExtrudeGeometry,BufferGeometry,Float32BufferAttribute,CatmullRomCurve3,Vector3,TubeGeometry} from 'three';import {MimicMaterial} from './MimicWorkshopMaterials';
export function MimicGlovePalm({selected}:{selected:boolean}){
 const {palm,cuff,hem}=useMemo(()=>{
  const s=new Shape();s.moveTo(-43,44);s.quadraticCurveTo(-50,39,-49,25);s.quadraticCurveTo(-61,11,-54,-2);s.quadraticCurveTo(-43,-7,-43,-20);s.quadraticCurveTo(-46,-36,-30,-45);s.quadraticCurveTo(-12,-51,3,-50);s.quadraticCurveTo(29,-48,40,-39);s.quadraticCurveTo(49,-30,48,-17);s.lineTo(48,33);s.quadraticCurveTo(48,44,37,44);s.closePath();
  const palm=new ExtrudeGeometry(s,{depth:4.8,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:1,bevelThickness:.55,curveSegments:20}),uv=palm.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/50,uv.getY(i)/50);
  const positions:number[]=[],coords:number[]=[],indices:number[]=[],n=64;
  for(let ring=0;ring<4;ring++)for(let i=0;i<=n;i++){const theta=i/n*Math.PI*2,inner=ring>=2,z=ring%2?77.5:44.5;positions.push((inner?35:36)*Math.cos(theta),(inner?2.1:3)*Math.sin(theta),z);coords.push(i/n,ring%2);}
  const join=(a:number,b:number)=>{for(let i=0;i<n;i++){const x=a*(n+1)+i,y=b*(n+1)+i;indices.push(x,y,x+1,x+1,y,y+1);}};join(0,1);join(3,2);join(1,3);join(2,0);
  const cuff=new BufferGeometry();cuff.setAttribute('position',new Float32BufferAttribute(positions,3));cuff.setAttribute('uv',new Float32BufferAttribute(coords,2));cuff.setIndex(indices);cuff.computeVertexNormals();
  const path=new CatmullRomCurve3(Array.from({length:64},(_,i)=>new Vector3(36*Math.cos(i/64*Math.PI*2),3*Math.sin(i/64*Math.PI*2),77.5)),true);const hem=new TubeGeometry(path,128,.5,8,true);return{palm,cuff,hem};
 },[]);useEffect(()=>()=>{palm.dispose();cuff.dispose();hem.dispose();},[palm,cuff,hem]);
 return <><mesh geometry={palm} position={[0,2.4,0]} rotation={[Math.PI/2,0,0]} castShadow receiveShadow><MimicMaterial surface="fabric" color={selected?'#b78be8':'#466a83'}/></mesh><mesh geometry={cuff} castShadow receiveShadow><MimicMaterial surface="fabric" color={selected?'#b78be8':'#364f68'}/></mesh><mesh geometry={hem} castShadow><MimicMaterial surface="tape" color={selected?'#b78be8':'#526a80'}/></mesh></>;
}
export function MimicGloveLink({width,length,color}:{width:number;length:number;color:string}){return <RoundedBox position={[0,0,-length/2]} args={[width,6,length]} radius={2.7} smoothness={4} castShadow receiveShadow><MimicMaterial surface="fabric" color={color}/></RoundedBox>;}
