import {greenhouseUsbMated,type GreenhouseUsbMotion} from './greenhouse-usb';
import {greenhouseCircuit,type GreenhouseCircuitInput,type GreenhouseWireId} from './greenhouse-circuit';
import {greenhouseSoilHarnessContacts,type GreenhouseSoilHarnessState} from './greenhouse-soil-harness';
import {greenhouseTemperatureHarnessContacts,type GreenhouseTemperatureHarnessState} from './greenhouse-temperature-harness';
import {greenhouseReferenceContacts,type GreenhouseReferenceState} from './greenhouse-reference-jumpers';
import {greenhouseDriverHarnessContacts,type GreenhouseDriverHarnessState} from './greenhouse-driver-harness';
import type {GreenhousePumpLeadState} from './greenhouse-pump-leads';
import type {GreenhouseFanOutputState} from './greenhouse-fan-output';
import type {GreenhouseSupplyState} from './greenhouse-load-supply';

/** The same fitting states drive the authored geometry and circuit. A partially
 * touching contact is not accepted as a retained classroom connection. */
export type GreenhouseFittings={
 soil:GreenhouseSoilHarnessState;
 temperature:GreenhouseTemperatureHarnessState;
 references:GreenhouseReferenceState;
 drivers:GreenhouseDriverHarnessState;
 pump:GreenhousePumpLeadState;
 fan:GreenhouseFanOutputState;
 supply:GreenhouseSupplyState;
};
function phase(value:number){
 if(!Number.isFinite(value)||value<0||value>1)throw new RangeError('Fitting phases must be finite values from zero to one');
 return value===1;
}
export function greenhouseFittedWires(f:GreenhouseFittings):ReadonlySet<GreenhouseWireId>{
 // Validate all individual ends, even if a shared plug is still disconnected.
 for(const n of [f.soil.plug,...Object.values(f.soil.ends),...Object.values(f.temperature),...Object.values(f.references).flat(),...Object.values(f.drivers).flatMap(d=>[d.plug,...Object.values(d.ends)]),...Object.values(f.pump).flat(),f.fan.plug,...Object.values(f.fan.ends),f.supply.barrel,...Object.values(f.supply.feeds).flat()])phase(n);
 const wires=new Set<GreenhouseWireId>();
 for(const c of greenhouseSoilHarnessContacts(f.soil))if(c.seated)wires.add(c.wire);
 for(const c of greenhouseTemperatureHarnessContacts(f.temperature))if(c.seated)wires.add(c.wire);
 for(const c of greenhouseReferenceContacts(f.references))if(c.seated)wires.add(c.wire);
 for(const c of greenhouseDriverHarnessContacts(f.drivers))if(c.seated)wires.add(c.wire as GreenhouseWireId);
 for(const p of ['positive','negative'] as const){
  if(f.pump[p].every(phase))wires.add(`pump-${p}`);
  if(phase(f.fan.plug)&&phase(f.fan.ends[p]))wires.add(`fan-${p}`);
  if(f.supply.feeds[p].every(phase))wires.add(p==='positive'?'load-5v':'load-ground');
 }
 return wires;
}
export type GreenhouseFittedSources=Pick<GreenhouseCircuitInput,'shieldSeated'|'usbSeated'|'usbOn'|'loadOn'>;
export function greenhouseFittedCircuitInput(f:GreenhouseFittings,sources:GreenhouseFittedSources):GreenhouseCircuitInput{
 return {...sources,wires:greenhouseFittedWires(f),barrelSeated:phase(f.supply.barrel)};
}
export const greenhouseFittedCircuit=(f:GreenhouseFittings,sources:GreenhouseFittedSources)=>greenhouseCircuit(greenhouseFittedCircuitInput(f,sources));

/** UI source state must use the same two plug withdrawals as the rendered USB
 * cable. A switch cannot turn a disconnected Uno on. */
export type GreenhousePhysicalSources=Omit<GreenhouseFittedSources,'usbSeated'>&{usb:GreenhouseUsbMotion};
export function greenhousePhysicalCircuitInput(f:GreenhouseFittings,sources:GreenhousePhysicalSources):GreenhouseCircuitInput{
 return greenhouseFittedCircuitInput(f,{shieldSeated:sources.shieldSeated,usbOn:sources.usbOn,loadOn:sources.loadOn,usbSeated:greenhouseUsbMated(true,sources.usb)});
}
