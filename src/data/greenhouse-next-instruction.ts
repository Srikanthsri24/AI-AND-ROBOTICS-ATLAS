import {greenhouseHeldPart} from './greenhouse-handling';
import type {GreenhouseLesson,GreenhouseLessonInput} from './greenhouse-lesson';
import type {GreenhouseLessonView} from './greenhouse-lesson-views';
import {greenhouseLinePrimed} from './greenhouse-pump-calibration';
import {greenhouseCapturedReferences} from './greenhouse-calibration';
import {greenhouseLoadedReferencesMatch} from './greenhouse-programming';
export type GreenhouseNextInstruction={title:string;explanation:string;view:GreenhouseLessonView;part:string;carryKind?:'receiver'|'probe';sample?:'dry'|'wet'};
/** Advice only. Reading/opening an instruction never earns a physical fit,
 * fills a tube, records a sample, changes power or loads a program. */
export function greenhouseNextInstruction(s:GreenhouseLesson,i:GreenhouseLessonInput):GreenhouseNextInstruction{
 const step=(title:string,explanation:string,view:GreenhouseLessonView,part:string,extra:Pick<GreenhouseNextInstruction,'carryKind'|'sample'>={}):GreenhouseNextInstruction=>({title,explanation,view,part,...extra});
 const off=()=>step('Switch both sources OFF','Use the USB logic and load-supply controls above. A stopped motor alone does not mean the apparatus is isolated.','receiver','greenhouse-load-supply-case');
 const disconnect=()=>step('Disconnect the keyed soil cable','Keep both sources OFF. Animate the cable removal before carrying the probe or plant; the installed loom stays in place.','receiver','greenhouse-soil-plug');
 const removeProbe=()=>step('Remove and stage the soil probe','Open the service pane fully, choose Soil probe and reverse one movement at a time. The loose probe clears the watering bar before the plant moves.','receiver','greenhouse-soil-pcb',{carryKind:'probe'});
 if(s.conditioning.mode!=='idle')return step(s.conditioning.mode==='settling'?'Let the soil-watering drops settle':'Watch the reference soil receive water','The supervised p command stops after 15 seconds. Existing cup measurements stay in the notebook; this pulse waters the plant rather than measuring flow.','program','greenhouse-pot-soil');
 if(s.pump.mode!=='idle')return step(s.pump.mode==='settling'?'Let the last drops reach the cup':'Watch the supervised pump trial',s.pump.mode==='settling'?'The motor is OFF. Wait for the falling water before reading the additional collected volume.':'Follow water through the actual tubing. Stop pump now interrupts the trial and preserves water already in the line and cup.','pump','greenhouse-pump-rotor');
 const held=greenhouseHeldPart(s,i);if(held)return step('Finish the held part movement',held.message,(held.action.kind==='roof'||held.action.kind==='roof-panel')?'program':'receiver',held.part,held.action.kind==='carry'?{carryKind:held.action.part}:{});
 if(!s.roofPanel.earned){if(i.usbOn||i.loadOn)return off();const clip=s.roof.fit.findIndex(v=>v!==0);if(clip!==-1)return step('Withdraw both roof clips','Keep both sources OFF. Withdraw each retaining clip completely before lifting the clear panel. The panel stays on its supporting rails.','program',clip===0?'greenhouse-roof-retainer-left':'greenhouse-roof-retainer-right');return step(s.roofPanel.fit===0?'Lower the clear roof onto its rails':'Lift the clear roof panel','Use the roof-panel controls. Lift the panel clear, then lower it flat onto the upper rails before inserting either retaining clip.','program','greenhouse-panel-roof');}
 if(!s.roof.earned.every(Boolean)){if(i.usbOn||i.loadOn)return off();const clip=s.roof.earned[0]?1:0,side=clip?'right':'left',part=clip?'greenhouse-roof-retainer-right':'greenhouse-roof-retainer-left';return s.roof.fit[clip]===0?step('Secure the '+side+' roof clip','Keep the cover flat on its rails. Slide this clip forward: its upper lip covers the roof and its lower lip passes through the rear-panel notch. Seat it fully, then fit the other clip.','program',part):step('Check the '+side+' roof clip','With both sources OFF, pull this clip clear and refit it fully. Its two lips hold the roof and rail together.','program',part);}
 if(!s.pump.result){
  if(s.receiver.receiverCursor!==0||s.receiver.probeCursor!==0||i.fittings.soil.plug!==0){
   if(i.usbOn||i.loadOn)return off();
   if(i.fittings.soil.plug!==0)return disconnect();
   if(s.receiver.probeCursor!==0||s.probeTransit!==0)return removeProbe();
   return step('Prepare the calibration cup','Choose Cup and plant, then reverse the carrying steps until the plant is staged and the cup sits beneath the fixed outlet. Keep the hose and collected water in place.','receiver','greenhouse-catch-cup',{carryKind:'receiver'});
  }
  if(s.program.kind!=='pump-calibration')return step('Load the Pump flow example','Enable USB logic with load power OFF. In Program, select Pump flow and load it into the model; this sketch keeps the fan command OFF.','program','greenhouse-uno-mcu');
  if(!i.usbOn)return step('Enable USB logic power','The pump-calibration sketch needs the Uno powered through its fitted USB cable. The independent supply powers the motor, not the Uno.','pump','greenhouse-usb-b-shield');
  if(!i.loadOn)return step('Enable the independent load supply','Check the seated cup, reservoir and retained pump wiring. The D5 command needs the driver and its separate load supply to turn the pump.','pump','greenhouse-load-supply-case');
  return greenhouseLinePrimed(s.working.operation.fluid)?step('Collect a five-second flow trial','Run flow trial, then wait for the last drops. The lesson divides additional cup water by actual powered time; priming water remains as the baseline.','pump','greenhouse-catch-cup'):step('Prime the complete tube','Run the prime trial. Watch water replace air in the inlet, pump tube and outlet before expecting delivery into the cup.','pump','greenhouse-outlet-hose');
 }
 if(s.receiver.receiverCursor!==12||s.receiver.probeCursor!==7){
  if(i.usbOn||i.loadOn)return off();
  if(i.fittings.soil.plug!==0)return disconnect();
  if(s.receiver.receiverCursor!==12){if(s.receiver.probeCursor!==0||s.probeTransit!==0)return removeProbe();return step('Fit the plant beneath the outlet','Open the service pane fully. Animate Cup and plant forward one instruction at a time; the cup keeps its measured water on the dry bench.','receiver','greenhouse-plant-pot',{carryKind:'receiver'});}
  return step('Insert the loose soil probe','Animate Soil probe forward. Follow the carrying angle and depth mark; its upper circuit and connector stay above the soil.','receiver','greenhouse-soil-pcb',{carryKind:'probe'});
 }
 if(i.fittings.soil.plug!==1){if(i.usbOn||i.loadOn)return off();return step('Reconnect the keyed soil cable','The probe and plant are seated. With both sources OFF, animate the keyed plug into the upper connector to restore supply, ground and A0.','receiver','greenhouse-soil-plug');}
 const refs=greenhouseCapturedReferences(s.soil);
 if(!refs){
  if(s.soil.dry!==null&&s.conditioning.poweredMs===0)return step('Water the same reference soil','Keep the recorded dry count. Use Prepare the watered reference: load Pump flow with load power OFF, then run its supervised plant-watering pulse. Afterwards reload Soil references and let the wet reading settle.','program','greenhouse-pot-soil');
  if(i.loadOn)return off();
  if(s.program.kind!=='calibration')return step('Load Soil references','Enable USB logic, keep load power OFF and select Soil references in Program. This sketch reads the probe while holding both motor commands LOW.','program','greenhouse-soil-pcb');
  if(!i.usbOn)return step('Enable USB for the reference readings','Keep load power OFF. Run the bench clock and let five fresh, steady readings accumulate from the seated probe.','soil','greenhouse-usb-b-shield');
  const sample=s.soil.dry===null?'dry':'wet';return step(sample==='dry'?'Record the dry reference':'Record the watered, drained reference','Use the same potting mix and marked insertion depth. Start the bench clock, wait for five steady readings, then record the measured count; opening this instruction does not create a measurement.','soil','greenhouse-soil-mark',{sample});
 }
 if(!greenhouseLoadedReferencesMatch(s.program,refs)){
  if(i.loadOn)return off();
  return step('Load your measured greenhouse logic','Enable USB logic with load power OFF. Select Greenhouse logic; the generated Arduino C++ uses your recorded dry and wet counts.','program','greenhouse-uno-mcu');
 }
 return step('Run and explain the whole system','Open Working system, enable the required sources and press Run model. Compare Uno commands with actual pump/fan motion, water delivery and the private page responses.','working','');
}
