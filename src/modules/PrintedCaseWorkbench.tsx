import {useRef} from 'react';
import {Text} from '@react-three/drei';
import Hardware from './PrintedCaseHardware';
import Usb from './GreenhouseUsbParts';
import {printedCaseBenchHeight as height,printedCaseUsbTranslation} from '../data/printed-case-usb';
import {printedCasePowered,printedCaseBlink,type PrintedCaseRuntime} from '../data/printed-case-runtime';
import type {GreenhouseUsbMotion} from '../data/greenhouse-usb';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
export default function PrintedCaseWorkbench({state,selected,choose}:{state:PrintedCaseRuntime;selected:string;choose:(id:string)=>void}){
 const motion=useRef<GreenhouseUsbMotion>({unoWithdrawal:12,hostWithdrawal:0});motion.current={unoWithdrawal:state.plugWithdrawal,hostWithdrawal:0};
 return <>
 <group name="printed-case-worktop" userData={{partId:'printed-case-worktop'}} onClick={e=>{e.stopPropagation();choose('printed-case-worktop');}}><mesh position={[27,10.2,55]} castShadow receiveShadow><boxGeometry args={[170,20.4,230]}/><meshStandardMaterial color={selected==='printed-case-worktop'?'#c4a2ff':'#b5a08a'} roughness={.65}/></mesh><mesh position={[27,20.6,55]} receiveShadow><boxGeometry args={[168,.4,228]}/><meshStandardMaterial color={selected==='printed-case-worktop'?'#c4a2ff':'#343b58'} roughness={.8}/></mesh><Text font={font} position={[27,20.85,157]} rotation={[-Math.PI/2,0,0]} fontSize={3} color="#e2d4f7">PRINT · FIT · ENCLOSE · TEST</Text></group>
 <group position={[0,height,0]}><Hardware {...{selected,choose}} lidProgress={state.lid} boardLift={state.boardLift} powered={printedCasePowered(state)} blink={printedCaseBlink(state)} gaugeAt={[55,0,40]}/></group>
 <group position={printedCaseUsbTranslation}><Usb {...{selected,choose,motion}} powered={printedCasePowered(state)} plugWidth={state.plugWidth} plugHeight={state.plugHeight} heading="Printed case · Arduino Blink" statusLabel={printedCasePowered(state)?state.programLoaded?'USB seated · model Blink loaded':'USB seated · board powered':'USB withdrawn · no power'} idleMessage="Fit the shoulder before connecting USB." rows={state.programLoaded?['Arduino C++ · model sketch','pinMode(LED_BUILTIN, OUTPUT);','digitalWrite(..., HIGH); delay(1000);','digitalWrite(..., LOW); delay(1000);']:['Select Uno in Arduino IDE.','Use a USB data cable to upload.']}/></group>
 </>;
}
