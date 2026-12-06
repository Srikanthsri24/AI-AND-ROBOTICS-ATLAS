import {createRoot} from 'react-dom/client';
import Preview from '../../src/modules/BleArmAssemblyPreview';
import {preparedWiring} from './ble-arm-prepared';
createRoot(document.getElementById('root')!).render(<Preview initialFlow={()=>preparedWiring(new URLSearchParams(location.search).get('before'))}/>);
