import {createRoot} from 'react-dom/client';
import Workbench from '../../src/modules/BleArmAssemblyPreview';
import {preparedWiring,preparedOperating} from './ble-arm-prepared';
import {bleArmAssemblyAct} from '../../src/data/ble-arm-assembly-flow';
function initial(){if(new URLSearchParams(location.search).get('phase')!=='transfer')return preparedWiring('power-positive-bridge-0');let s=bleArmAssemblyAct(preparedOperating(),{type:'begin-transfer'});s=bleArmAssemblyAct(s,{type:'transfer-play'});while(s.transfer!.step<3)s=bleArmAssemblyAct(s,{type:'advance',ms:5});return bleArmAssemblyAct(s,{type:'transfer-pause'});}
createRoot(document.getElementById('root')!).render(<Workbench persist initialFlow={initial}/>);
