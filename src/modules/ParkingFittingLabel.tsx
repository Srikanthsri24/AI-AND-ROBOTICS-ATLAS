import {useLayoutEffect,useMemo,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Box3,Vector3,type Group,type Object3D} from 'three';

/** Keep the caption outside the actual moving part, with a leader ending at
 * its real surface anchor. This overlay has no hit surface or input handler. */
export default function ParkingFittingLabel({anchor,owner,text}:{anchor:RefObject<Group|null>;owner:RefObject<Object3D|null>;text:string}){
 const {gl}=useThree(),label=useMemo(()=>document.createElement('div'),[]),svg=useMemo(()=>document.createElementNS('http://www.w3.org/2000/svg','svg'),[]),line=useMemo(()=>document.createElementNS('http://www.w3.org/2000/svg','line'),[]),dot=useMemo(()=>document.createElementNS('http://www.w3.org/2000/svg','circle'),[]),point=useMemo(()=>new Vector3(),[]),box=useMemo(()=>new Box3(),[]);
 useLayoutEffect(()=>{
  label.className='tracker-live-label parking-fitting-label';Object.assign(label.style,{position:'absolute',top:'0',left:'0',pointerEvents:'none',whiteSpace:'nowrap',zIndex:'3',display:'none'});
  Object.assign(svg.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2',display:'none'});svg.setAttribute('aria-hidden','true');
  line.setAttribute('stroke','#cab1ec');line.setAttribute('stroke-width','1.5');dot.setAttribute('fill','#cab1ec');dot.setAttribute('r','2.5');svg.append(line,dot);
  const parent=gl.domElement.parentElement;parent?.append(svg,label);return()=>{svg.remove();label.remove();};
 },[gl,label,svg,line,dot]);
 useLayoutEffect(()=>{label.textContent=text;},[label,text]);
 useFrame(({camera,size})=>{
  const target=anchor.current,part=owner.current;let visible=!!target&&!!part&&!!text;
  for(let p=target;p;p=p.parent as Group|null)if(!p.visible)visible=false;
  if(!visible||!target||!part){label.style.display=svg.style.display='none';return;}
  target.getWorldPosition(point).project(camera);if(point.z< -1||point.z>1){label.style.display=svg.style.display='none';return;}
  label.style.display=svg.style.display='block';label.style.maxWidth=`${Math.max(50,size.width-16)}px`;
  const ax=(point.x+1)*size.width/2,ay=(1-point.y)*size.height/2,halfWidth=label.offsetWidth/2,halfHeight=label.offsetHeight/2;
  box.setFromObject(part);let top=Infinity,bottom=-Infinity,right=-Infinity;
  for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z]){point.set(x,y,z).project(camera);top=Math.min(top,(1-point.y)*size.height/2);bottom=Math.max(bottom,(1-point.y)*size.height/2);right=Math.max(right,(point.x+1)*size.width/2);}
  const x=Math.max(halfWidth+8,Math.min(size.width-halfWidth-8,right+halfWidth+16)),preferred=top>=halfHeight*2+24?top-halfHeight-12:bottom+halfHeight+12,y=Math.max(halfHeight+8,Math.min(size.height-halfHeight-8,preferred));
  label.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;
  line.setAttribute('x1',String(ax));line.setAttribute('y1',String(ay));line.setAttribute('x2',String(Math.max(x-halfWidth,Math.min(x+halfWidth,ax))));line.setAttribute('y2',String(y<ay?y+halfHeight:y-halfHeight));dot.setAttribute('cx',String(ax));dot.setAttribute('cy',String(ay));
 });return null;
}
