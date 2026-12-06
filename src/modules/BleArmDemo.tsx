import Workbench from './BleArmAssemblyPreview';
import {bleArmPreparedExample} from '../data/ble-arm-example';
export default function BleArmDemo(){return <Workbench embedded demoOnly initialFlow={bleArmPreparedExample}/>;}
