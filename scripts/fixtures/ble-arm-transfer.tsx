import {createRoot} from 'react-dom/client';
import Preview from '../../src/modules/BleArmAssemblyPreview';
import {preparedOperating} from './ble-arm-prepared';
createRoot(document.getElementById('root')!).render(<Preview initialFlow={preparedOperating}/>);
