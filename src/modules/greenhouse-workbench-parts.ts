import {greenhouseWallRetainerParts} from '../data/greenhouse-wall-retainers';
import {greenhouseControllerMountingParts} from '../data/greenhouse-controller-mounting';
import {greenhouseSoilPlugRestPart} from './GreenhouseSoilPlugRest';
import {greenhouseProbeRestPart} from '../data/greenhouse-probe-workshop';
import {greenhouseRoofRetainerParts} from '../data/greenhouse-roof-retention';
import {greenhouseLoomParts} from './GreenhouseCableLoom';
import {tapPumpParts} from './TapPeristalticPump';
import {greenhouseUnoParts} from '../data/greenhouse-uno-parts';
import {greenhouseCabinetParts} from '../data/greenhouse-bench-layout';
import {greenhouseSensorParts} from '../data/greenhouse-sensors';
import {greenhouseDriverParts} from '../data/greenhouse-drivers';
import {greenhouseFanParts} from '../data/greenhouse-fan';
import {greenhousePlumbingParts} from '../data/greenhouse-plumbing';
import {greenhouseEthernetParts,type GreenhousePart} from '../data/greenhouse-ethernet';
import {greenhouseSoilHarnessParts} from '../data/greenhouse-soil-harness';
import {greenhouseTemperatureHarnessParts} from '../data/greenhouse-temperature-harness';
import {greenhouseReferenceParts} from '../data/greenhouse-reference-jumpers';
import {greenhouseDriverHarnessParts} from '../data/greenhouse-driver-harness';
import {greenhousePumpLeadParts} from '../data/greenhouse-pump-leads';
import {greenhouseFanOutputParts} from '../data/greenhouse-fan-output';
import {greenhouseSupplyParts} from '../data/greenhouse-load-supply';
import {greenhouseUsbParts} from '../data/greenhouse-usb';
import {greenhouseNetworkParts} from '../data/greenhouse-network-fitting';
const pump:Record<string,readonly[string,string]>={
 'tap-pump-rotor':['Pump rotor carrier','Carries the compression rollers around the fixed track. Its movement comes from actual powered pump time; turning alone does not prove that water has reached the plant.'],
 'tap-pump-rollers':['Pump compression rollers','Successive rollers squeeze the silicone tube against its track and advance liquid toward the greenhouse outlet. The motor and water stay separated by the tube.'],
 'tap-pump-inlet':['Pump inlet lead','Joins the reservoir intake hose through the prepared inlet union. Its bore remains open for air and water to enter the pump tube.'],
 'tap-pump-outlet':['Pump delivery lead','Joins the fixed greenhouse delivery hose. Water must fill the upstream line before it can fall from the receiving outlet.'],
 'tap-pump-mount':['Pump mounting flange','Two mounting bores, 50 mm apart, fasten the pump to its raised greenhouse bracket. The flange supports the motor rather than carrying water.'],
};
export const greenhouseWorkbenchParts:readonly GreenhousePart[]=[...greenhouseWallRetainerParts,...greenhouseControllerMountingParts,greenhouseProbeRestPart,greenhouseSoilPlugRestPart,...greenhouseRoofRetainerParts,
 ...greenhouseLoomParts,...greenhouseUnoParts,...greenhouseCabinetParts,...greenhouseSensorParts,...greenhouseDriverParts,...greenhouseFanParts,...greenhousePlumbingParts,...greenhouseEthernetParts,
 ...tapPumpParts.map(([id,label,description])=>({id:'greenhouse-'+id.slice(4),label:pump[id]?.[0]??label,description:pump[id]?.[1]??description})),
 ...greenhouseSoilHarnessParts,...greenhouseTemperatureHarnessParts,...greenhouseReferenceParts,...greenhouseDriverHarnessParts,...greenhousePumpLeadParts,...greenhouseFanOutputParts,...greenhouseSupplyParts,
 ...greenhouseUsbParts.map(([id,label,what,how])=>({id,label,description:what+' '+how})),...greenhouseNetworkParts,
];
