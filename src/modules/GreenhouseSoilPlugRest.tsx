/** Open cradle on the inner wall: the unplugged housing rests on the arm,
 * leaving the measuring cup and planting corridor clear. Dimensions are mm. */
export const greenhouseSoilPlugRestPart={id:'greenhouse-soil-plug-rest',label:'Disconnected probe-plug cradle',description:'With both sources OFF, withdraw the keyed plug straight off its pins. Gather the loose bundle in front of the delivery hose, lift it above the plant, then bring it back and lower the housing onto this open support. Lift it out before returning to the probe; never pull the individual wires.'};
export default function GreenhouseSoilPlugRest({selected,choose}:{selected:string;choose:(id:string)=>void}){
 const id=greenhouseSoilPlugRestPart.id,color=selected===id?'#c4a2ff':'#766080';
 return <group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id);}}>{[
 {at:[229.25,220,-20],size:[1.5,14,14]},
 {at:[203,216.7,-20],size:[52,2,8]},
 ...[-1,1].map(side=>({at:[184,219.2,-20+side*4.05],size:[14,3,.5]})),
 ].map((p,n)=><mesh key={n} position={p.at as[number,number,number]} castShadow receiveShadow><boxGeometry args={p.size as[number,number,number]}/><meshStandardMaterial color={color} roughness={.65}/></mesh>)}</group>;
}
