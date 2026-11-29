import {createRoot} from 'react-dom/client';
import {useEffect,useRef,useState} from 'react';
import Panel from '../../src/modules/GreenhouseCalibrationPanel';
import {greenhouseCalibrationInitial,greenhouseCalibrationSample,greenhouseCalibrationCapture,type GreenhouseSoilReference,type GreenhouseCalibrationInput} from '../../src/data/greenhouse-calibration';
import {greenhouseWires} from '../../src/data/greenhouse-circuit';
const wires=new Set(greenhouseWires.map(w=>w[0]));
function Fixture(){
 const[state,setState]=useState(greenhouseCalibrationInitial),[kind,setKind]=useState<GreenhouseSoilReference>('dry'),[adc,setAdc]=useState(570),[usbOn,setUsbOn]=useState(true),[loadOn,setLoadOn]=useState(false),[atMs,setAtMs]=useState(0),[message,setMessage]=useState<string|null>(null),clock=useRef(0);
 const input:GreenhouseCalibrationInput={wires,shieldSeated:true,usbSeated:true,usbOn,barrelSeated:true,loadOn,program:'calibration',kind,soilAdc:adc,atMs};
 const current=useRef(input);current.current=input;
 useEffect(()=>{const timer=setInterval(()=>{clock.current+=250;const next={...current.current,atMs:clock.current};setAtMs(clock.current);setState(s=>greenhouseCalibrationSample(s,next));},250);return()=>clearInterval(timer);},[]);
 return <main style={{maxWidth:1100,margin:'auto',padding:20,fontFamily:'system-ui',color:'#433454'}}><p>Private calibration-panel preview. These are example ADC/source controls; full 3D workflow integration is pending.</p><div style={{display:'flex',flexWrap:'wrap',gap:12,alignItems:'center',margin:'20px 0'}}><label>Example soil ADC <input aria-label="Example soil ADC" type="number" min={0} max={1023} value={adc} onChange={e=>setAdc(Number(e.target.value))}/></label><button onClick={()=>setUsbOn(!usbOn)}>USB {usbOn?'ON':'OFF'}</button><button onClick={()=>setLoadOn(!loadOn)}>Load source {loadOn?'ON':'OFF'}</button></div><Panel {...{state,input,message}} onKindChange={next=>{setKind(next);setMessage(null);}} onCapture={()=>{const next=greenhouseCalibrationCapture(state,input);setState(next.state);setMessage(next.reason??'Measured '+kind+' reference recorded.');}} onContinue={()=>setMessage('Measured references are ready for the greenhouse program. Full lesson integration is pending.')}/></main>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
