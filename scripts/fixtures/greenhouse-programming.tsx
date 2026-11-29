import {createRoot} from 'react-dom/client';
import {useEffect,useState} from 'react';
import Panel from '../../src/modules/GreenhouseProgrammingPanel';
import {greenhouseModelProgramInitial,greenhouseLoadModelProgram,type GreenhouseProgramKind} from '../../src/data/greenhouse-programming';
import {greenhouseOperationInitial} from '../../src/data/greenhouse-operation';
import {greenhouseFluidInitial,greenhouseFluidAdvance} from '../../src/data/greenhouse-fluid';
import {greenhouseWires} from '../../src/data/greenhouse-circuit';
const wires=new Set(greenhouseWires.map(w=>w[0]));
function Fixture(){
 const[program,setProgram]=useState(greenhouseModelProgramInitial),[operation,setOperation]=useState(()=>({...greenhouseOperationInitial(120),fluid:greenhouseFluidAdvance(greenhouseFluidInitial(120,'catch'),{powered:true},15500)})),[usbOn,setUsbOn]=useState(true),[loadOn,setLoadOn]=useState(false),[dry,setDry]=useState(760),[wet,setWet]=useState(340),[message,setMessage]=useState<string|null>(null);
 const input={wires,shieldSeated:true,usbSeated:true,usbOn,barrelSeated:true,loadOn,atMs:Date.now()},references={dry,wet};
 useEffect(()=>{Object.assign(window,{__greenhouseProgrammingPreview:{program,operation}});},[program,operation]);
 const load=(kind:GreenhouseProgramKind)=>{const next=greenhouseLoadModelProgram(program,operation,input,kind,references);setProgram(next.program);setOperation(next.operation);setMessage(next.reason??'Selected example loaded into the model.');};
 return <main style={{maxWidth:1200,margin:'auto',padding:20,fontFamily:'system-ui',color:'#433454'}}><p>Private programming-panel preview · fitted circuit and example notebook values. Full 3D lesson integration is pending.</p><div style={{display:'flex',flexWrap:'wrap',gap:12,alignItems:'center',margin:'20px 0'}}><label>Example dry ADC <input aria-label="Example dry ADC" type="number" value={dry} onChange={e=>setDry(Number(e.target.value))}/></label><label>Example wet ADC <input aria-label="Example wet ADC" type="number" value={wet} onChange={e=>setWet(Number(e.target.value))}/></label><button onClick={()=>setUsbOn(!usbOn)}>USB {usbOn?'ON':'OFF'}</button><button onClick={()=>setLoadOn(!loadOn)}>Load source {loadOn?'ON':'OFF'}</button></div><Panel {...{program,input,message}} measuredReferences={references} onLoad={load} onContinue={()=>setMessage('Example ready for its guided test. Full lesson integration is pending.')}/></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
