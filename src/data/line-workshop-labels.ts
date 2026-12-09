import {lineHarnessWires} from './line-harness';
import {lineHarnessPort} from './line-harness-ports';
import {lineHarnessNodeLabel} from './line-harness-assembly';
import type {LineQtrPart} from './line-qtr-parts';
/** Connected-workshop descriptions override bare contact-study instructions.
 * These describe intended wiring, never claim observed electrical continuity. */
export function lineWorkshopCatalog(base:ReadonlyMap<string,LineQtrPart>){
 const catalog=new Map(base);
 const replace=(id:string,description:string)=>{const part=catalog.get(id);if(part)catalog.set(id,{...part,description});};
 replace('room-uno-pcb','This mounted Uno R3 runs the line-following sketch. USB supplies logic power; a separate switched AA pack supplies the motor driver VM input. Both circuits share the assigned ground reference.');
 replace('room-uno-element-X2','The USB-B socket powers Uno logic from the separate bank through the fitted cable. For a real upload or serial calibration, replace the bank with a computer running Arduino IDE at 115200 baud. A power bank cannot upload code. The wheel motors use the separate AA supply.');
 for(const wire of lineHarnessWires)for(const node of wire.nodes){
  const port=lineHarnessPort(node),id=port.fixedOwner,part=catalog.get(id);if(!part)throw new Error('Missing fixed contact explanation '+id);
  const related=lineHarnessWires.filter(w=>w.nodes.some(n=>lineHarnessPort(n).fixedOwner===id));
  const connections=related.map(w=>w.nodes.map(lineHarnessNodeLabel).join(' → ')+'. '+w.why).join(' ');
  const physical=port.location==='breadboard'?'The five holes in this bank and column share one metal tie; adjacent columns and the opposite bank remain separate.':port.location==='uno'?'This factory socket grips a removable male pin. Hold its insulated grip when fitting or withdrawing it.':port.family==='prepared'?'This teacher-prepared joint remains fixed. Inspect its sleeve rather than trying to unplug the motor tab or battery lug.':'This prepared square header pin meets a removable female spring contact. Hold the insulated housing when fitting it.';
  replace(id,physical+' Intended connection: '+connections+' Check the live circuit to confirm the connection is actually seated.');
 }
 return catalog;
}
