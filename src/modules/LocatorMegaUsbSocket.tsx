import{useMemo}from'react';import{locatorBProfile,locatorProfileHole,locatorMegaUsb as D,locatorUsbContactRows}from'../data/locator-mega-usb';
/** The retained drawing supplies the envelope and island; contact finger heights
 * and interiors remain explicit teaching envelopes, not certified factory CAD. */
export default function LocatorMegaUsbSocket({selected=false}:{selected?:boolean}){const shapes=useMemo(()=>{const shell=locatorProfileHole(locatorBProfile(12.2,10.3,0,.16),11.6,9.7,0,.16),front=locatorProfileHole(locatorBProfile(11.6,9.7,0,.16),8.45,7.78,1.4);return{shell,front};},[]),color=(c:string)=>selected?'#b88af4':c;return<group position={[0,D.centre,0]}>
 <mesh position={[0,0,D.back]} castShadow receiveShadow><extrudeGeometry args={[shapes.shell,{depth:D.bodyLength,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}]}/><meshStandardMaterial color={color('#bdc6ce')} metalness={.82} roughness={.3}/></mesh>
 <mesh position={[0,0,D.front-1.2]} castShadow><extrudeGeometry args={[shapes.front,{depth:1.1,bevelEnabled:false}]}/><meshStandardMaterial color={color('#ddd9cb')} roughness={.62}/></mesh>
 <mesh position={[0,0,4.3]} castShadow><boxGeometry args={[5.6,3.18,10.8]}/><meshStandardMaterial color={color('#ddd9cb')} roughness={.62}/></mesh>
 {[-1.25,1.25].flatMap(x=>locatorUsbContactRows.map(y=><mesh key={x+','+y} name={'locator-mega-usb-finger-'+x+'-'+y} position={[x,y,5.2]} castShadow><boxGeometry args={[.8,.2,5]}/><meshStandardMaterial color={color('#c6ae75')} metalness={.8} roughness={.3}/></mesh>))}
 <mesh position={[0,0,D.back+.3]}><boxGeometry args={[11.4,9.5,.6]}/><meshStandardMaterial color={color('#ddd9cb')} roughness={.62}/></mesh>
 </group>;}
