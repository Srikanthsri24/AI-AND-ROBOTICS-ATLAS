import{memo,type ReactNode}from'react';
import{RoundedBox,Text}from'@react-three/drei';
type P=[number,number,number];
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
const legends=[
 ['1','2','3','4','5','6','7','8','9','0','-','='],
 ['Q','W','E','R','T','Y','U','I','O','P','[',']'],
 ['A','S','D','F','G','H','J','K','L',';',"'",'Enter'],
 ['Z','X','C','V','B','N','M',',','.','/','Shift','Bksp'],
].flat();
function Keyboard({selected,choose}:{selected:string;choose:(id:string)=>void}){
 const part=(id:string,node:ReactNode)=><group name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{node}</group>;
 const box=(id:string,name:string,at:P,size:P,c:string)=><RoundedBox name={name} position={at} args={size} radius={Math.min(...size)/10} smoothness={2} castShadow receiveShadow><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={id==='tb-keyboard'?.5:0} roughness={.6}/></RoundedBox>;
 const ink=(value:string,at:P,size:number,width:number)=><Text font={font} position={at} rotation={[-Math.PI/2,0,0]} fontSize={size} maxWidth={width} anchorY="top" color="#4c4160" raycast={()=>{}}>{value}</Text>;
 return <>
 {part('tb-keyboard',<>{box('tb-keyboard','tb-keyboard-body',[0,44,0],[250,12,90],'#777784')}{[-1,1].flatMap(x=>[-1,1].map(z=><group key={x+','+z}>{box('tb-keyboard','tb-keyboard-foot-'+x+'-'+z,[x*100,37,z*28],[20,2,12],'#3d4050')}</group>))}{ink('VISITOR KEYBOARD',[0,50.08,40],2.8,220)}</>)}
 {part('tb-keys',<>{legends.map((label,i)=><group key={i}>{box('tb-keys','tb-key-'+i,[-110+(i%12)*20,52,-28+Math.floor(i/12)*15],[17,4,12],'#d8d3dd')}{ink(label,[-110+(i%12)*20,54.08,-29.6+Math.floor(i/12)*15],2.5,14)}</group>)}{box('tb-keys','tb-spacebar',[0,52,33],[100,4,12],'#d8d3dd')}</>)}
 </>;
}
export default memo(Keyboard);
