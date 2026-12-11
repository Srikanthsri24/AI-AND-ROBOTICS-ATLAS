import { recycling82Parts } from './Recycling82MechanicalHardware';
import { recycling82DriveParts } from './Recycling82ServoDrives';
import { recycling82ColorParts } from './Recycling82ColorReader';
import { recycling82LightParts } from './Recycling82Illumination';
import { recycling82BeamParts } from './Recycling82BeamSensors';
import { recycling82CableBridgeParts } from './Recycling82CableBridge';
import { recycling82ReferenceParts } from './Recycling82ReferenceCard';
import { recycling82ElectricalParts } from '../data/recycling82-electrical-layout';
import { recycling82CoreParts } from '../data/recycling82-core-harness';
import { recycling82OpticalTailParts } from '../data/recycling82-optical-layout';
import { recycling82ServoTailParts } from '../data/recycling82-servo-pigtails';
import { recycling82UsbParts } from '../data/recycling82-usb';
/** The guide inspector and complete workbench use the same part explanations. */
export const recycling82PartsRegistry = new Map([
  ...recycling82CableBridgeParts, ...recycling82Parts, ...recycling82DriveParts,
  ...recycling82ColorParts, ...recycling82LightParts, ...recycling82BeamParts,
  ...recycling82ElectricalParts, ...recycling82CoreParts, ...recycling82OpticalTailParts,
  ...recycling82ServoTailParts, ...recycling82UsbParts, ...recycling82ReferenceParts,
]);
