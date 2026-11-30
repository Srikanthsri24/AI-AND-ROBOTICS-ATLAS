import{memo,useMemo,type ReactNode}from'react';
import{Text,RoundedBox,useTexture}from'@react-three/drei';
import{CatmullRomCurve3,Vector3,SRGBColorSpace}from'three';
import exhibit from'../data/toshali-exhibit.json';
import{toshaliLift,toshaliProgress,type ToshaliBench}from'../data/toshali-bench-runtime';
type P=[number,number,number];
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href,odiaFont=new URL('./fonts/toshali/NotoSansOriya.ttf',document.baseURI).href;
function Model({state,selected,choose}:{state:ToshaliBench;selected:string;choose:(id:string)=>void}){
 const photos=useTexture(exhibit.crafts.map(c=>'./images/toshali-crafts/'+c.id+'.jpg'));useMemo(()=>{photos.forEach(t=>{t.colorSpace=SRGBColorSpace;});},[photos]);
 const mat=(id:string,c:string,metal=0)=><meshStandardMaterial color={selected===id?'#c4a2ff':c} metalness={metal} roughness={metal?.32:.67}/>;
 const part=(id:string,node:ReactNode)=><group key={id} name={id} userData={{partId:id}} onClick={e=>{e.stopPropagation();choose(id)}}>{node}</group>;
 const box=(id:string,name:string,at:P,size:P,c:string,metal=0)=><RoundedBox key={name} name={name} position={at} args={size} radius={Math.min(...size)/10} smoothness={2} castShadow receiveShadow>{mat(id,c,metal)}</RoundedBox>;
 const text=(value:string,at:P,size:number,width:number,c='#eee8f6',flat=false)=><Text font={/[଀-୿]/.test(value)?odiaFont:font} position={at} rotation={flat?[-Math.PI/2,0,0]:[0,0,0]} fontSize={size} maxWidth={width} lineHeight={1.3} anchorY="top" color={c} raycast={()=>{}}>{value}</Text>;
 const progress=toshaliProgress(state),last=state.trials.at(-1),craft=exhibit.crafts.findIndex(c=>c.id===last?.result.craftId),connect=state.connected?1:state.motion?.kind==='connect'?progress:0,plugZ=70+18*(1-connect);
 const printable=(value:string)=>value.length>70?'Long visitor phrase: see input panel':/^[\x20-\x7e\u00c0-\u024f\u0b00-\u0b7f]*$/.test(value)?value:'Visitor phrase: see input panel';
 const picture=(id:string,index:number,at:P,w:number,h:number)=>{const image=photos[index].image as{width:number;height:number},scale=Math.min(w/image.width,h/image.height);return <mesh name={id} position={at}><planeGeometry args={[image.width*scale,image.height*scale]}/><meshStandardMaterial map={photos[index]} color={selected===id||(id==='tb-result-photo'&&selected==='tb-display')?'#c4a2ff':'#fff'} roughness={.72}/></mesh>;};
 const cord=(height:number)=>new CatmullRomCurve3([new Vector3(-310,44,41),new Vector3(-418,height,10),new Vector3(-365,height,-15),new Vector3(-300,43,-110+plugZ+24)]);
 let low=55,high=260;for(let i=0;i<26;i++){const mid=(low+high)/2;if(cord(mid).getLength()<260)low=mid;else high=mid;}const lead=cord((low+high)/2);
 return <group name="toshali-bench-model" userData={{units:'mm',scope:'authored offline word-overlap visitor exhibit'}}>
 {part('tb-desk',<>{box('tb-desk','tb-table-top',[70,20,0],[1120,32,500],'#b0a18c')}{[-1,1].flatMap(x=>[-1,1].map(z=>box('tb-desk','tb-leg-'+x+'-'+z,[70+x*510,-180,z*205],[28,368,28],'#657082',.75)))}{[-1,1].map(z=>box('tb-desk','tb-brace-'+z,[70,-270,z*205],[1035,18,18],'#818997',.6))}</>)}
 <group name="tb-terminal-placement" position={[-300,36+toshaliLift(state,'terminal'),-110]}>
 {part('tb-base',<>{box('tb-base','tb-base-bottom',[0,1,0],[250,2,140],'#777e8b',.65)}{box('tb-base','tb-base-top',[0,13,0],[250,2,140],'#aeb1bc',.7)}{[-1,1].map(x=>box('tb-base','tb-base-side-'+x,[x*124,7,0],[2,10,140],'#777e8b',.65))}{box('tb-base','tb-base-back',[0,7,-69],[250,10,2],'#777e8b',.65)}{[-1,1].map(x=>box('tb-base','tb-base-front-'+x,[x*66.75,7,69],[116.5,10,2],'#777e8b',.65))}{[2.5,11.5].map(y=>box('tb-base','tb-base-slot-edge-'+y,[0,y,69],[17,3,2],'#777e8b',.65))}</>)}
 {part('tb-port',<>{[-1,1].map(x=>box('tb-port','tb-port-wall-'+x,[x*7.6,7,63],[.3,5.6,14],'#c2c8cb',.85))}{[4.2,9.8].map(y=>box('tb-port','tb-port-cap-'+y,[0,y,63],[15.5,.3,14],'#c2c8cb',.85))}{box('tb-port','tb-port-tongue',[0,8.1,63],[10,1,12],'#d9d0be')}{[-3.5,-1.17,1.17,3.5].map(x=>box('tb-port','tb-port-contact-'+x,[x,7.5,64],[.7,.2,6],'#bca96b',.8))}</>)}
 {part('tb-stand',<>{box('tb-stand','tb-support',[0,65,-24],[38,104,18],'#7d8999',.75)}<mesh name="tb-pivot" position={[0,114,-24]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[12,12,66,32]}/>{mat('tb-stand','#b3bbc6',.8)}</mesh>{[-1,1].map(x=><mesh key={x} position={[x*34,114,-24]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[6,6,3,6]}/>{mat('tb-stand','#8b929d',.8)}</mesh>)}</>)}
 {part('tb-display',<group name="tb-display-head" position={[0,175,-12]}>{box('tb-display','tb-display-shell',[0,0,-5],[268,192,14],'#5b6070',.6)}{box('tb-display','tb-display-glass',[0,0,2.3],[250,174,.5],'#17273d')}{text('CRAFT GUIDE · OFFLINE',[0,78,3],6.5,230)}{text(state.motion?.kind==='classify'?'Comparing example words…':last?'LAST COMPLETED REQUEST':'Arrange the visitor station',[0,63,3],4.5,230,'#c6b0de')}{text(last?printable(last.phrase):'Type an Odia or English craft phrase',[0,51,3],5.5,230)}
 {last&&<>{text(last.result.reason==='match'?'Matched craft':last.result.reason==='ambiguous'?'Choose one craft':'Try a craft phrase',[-60,29,3],6,110,'#ddc8ed')}{last.result.ranks.map((r,i)=><group key={r.id}>{text(exhibit.crafts.find(c=>c.id===r.id)!.title,[-61,13-i*23,3],4.2,112)}{box('tb-display','tb-score-'+r.id,[-115+r.score*50,4-i*23,3.1],[Math.max(.2,r.score*100),3,.3],'#b79acb')}{text(Math.round(r.score*100)+'%',[-7,6-i*23,3.3],4,25)}</group>)}{craft>=0&&picture('tb-result-photo',craft,[65,-4,3.2],94,100)}</>}
 {text('Word overlap, not probability · 50% cutoff / 20 point lead',[0,-74,3],4,230,'#a7bed0')}
 </group>)}
 </group>
 <group name="tb-keyboard-placement" position={[-300,toshaliLift(state,'keyboard'),95]}>
 {part('tb-keyboard',<>{box('tb-keyboard','tb-keyboard-body',[0,44,0],[250,12,90],'#777784',.5)}{[-1,1].map(x=>box('tb-keyboard','tb-keyboard-foot-'+x,[x*100,37,-28],[20,2,12],'#3d4050'))}</>)}
 {part('tb-keys',<>{Array.from({length:48},(_,i)=>box('tb-keys','tb-key-'+i,[-110+(i%12)*20,52,-28+Math.floor(i/12)*15],[17,4,12],'#d8d3dd'))}{box('tb-keys','tb-spacebar',[0,52,33],[100,4,12],'#d8d3dd')}{text('VISITOR KEYBOARD',[0,55,39],4,220,'#4c4160',true)}</>)}
 </group>
 {state.fitted.includes('terminal')&&state.fitted.includes('keyboard')&&part('tb-lead',<>{box('tb-lead','tb-keyboard-strain',[-310,44,46],[8,8,10],'#484458')}<mesh name="tb-keyboard-cord"><tubeGeometry args={[lead,96,1.4,12,false]}/>{mat('tb-lead','#4f485d')}</mesh><group name="tb-keyboard-plug" position={[-300,43,-110+plugZ]}>{box('tb-lead','tb-plug-strain',[0,0,20],[6,6,8],'#484458')}{box('tb-lead','tb-usb-grip',[0,0,8],[15,7,16],'#484458')}{[-1,1].map(x=>box('tb-lead','tb-plug-wall-'+x,[x*6.05,0,-6],[.3,4,12],'#b7c0ca',.85))}{[-1,1].map(y=>box('tb-lead','tb-plug-cap-'+y,[0,y*1.85,-6],[12.4,.3,12],'#b7c0ca',.85))}{box('tb-lead','tb-plug-tongue',[0,-.2,-6],[10,1,11],'#d3cab8')}{[-3.5,-1.17,1.17,3.5].map(x=>box('tb-lead','tb-plug-contact-'+x,[x,.35,-6],[.7,.1,7],'#bca96b',.8))}</group></>)}
 {exhibit.crafts.map((c,i)=><group key={c.id} name={'tb-card-'+c.id} position={[30+i*190,36+toshaliLift(state,c.id as 'pattachitra'),-80]}>
 {part('tb-'+c.id+'-stand',<>{box('tb-'+c.id+'-stand','tb-card-foot-'+c.id,[0,3,0],[158,6,90],'#9c8a73')}{[-1,1].map(x=>box('tb-'+c.id+'-stand','tb-card-post-'+c.id+'-'+x,[x*61,62,-12],[8,112,8],'#7c8795',.65))}{box('tb-'+c.id+'-stand','tb-card-frame-'+c.id,[0,112,0],[158,148,8],'#78634d')}{[-1,1].flatMap(x=>[65,115].map(y=>box('tb-'+c.id+'-stand','tb-frame-spacer-'+c.id+'-'+x+'-'+y,[x*61,y,-6],[8,8,4],'#b5a890')))}{box('tb-'+c.id+'-stand','tb-card-mat-'+c.id,[0,113,4.5],[145,135,1],'#eee1c9')}</>)}
 {part('tb-'+c.id+'-photo',picture('tb-'+c.id+'-photo',i,[0,128,5.2],136,94))}
 {part('tb-'+c.id+'-examples',<>{box('tb-'+c.id+'-examples','tb-examples-foot-'+c.id,[0,7,21],[154,2,6],'#8d8271')}{box('tb-'+c.id+'-examples','tb-examples-card-'+c.id,[0,28,21],[154,40,2],'#ede2cd')}{text(c.title,[0,78,5.3],5.8,142,'#594264')}{text(c.odia,[0,66,5.3],5.7,142,'#594264')}{text(c.examples[0]+'\n'+c.examples[1],[0,42,22.2],5,142,'#594264')}</>)}
 </group>)}
 {part('tb-flow',<group position={[130,38,130]}>{box('tb-flow','tb-flow-board',[0,0,0],[520,2,92],'#f0e6d2')}{text('1. WORDS  /  2. EXAMPLES  /  3. DECISION',[0,1.1,0],9,490,'#70527f',true)}{state.motion?.kind==='classify'&&<mesh name="tb-processing-light" position={[-230+460*progress,5,25]}><sphereGeometry args={[4,20,16]}/>{mat('tb-flow','#af8dc9')}</mesh>}</group>)}
 </group>;
}
export default memo(Model);
