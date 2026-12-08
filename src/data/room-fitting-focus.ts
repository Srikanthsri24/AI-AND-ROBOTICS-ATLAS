import type{RoomBuildStep}from'./room-build';
import{roomFeedSteps,roomFeedWires}from'./room-feeds';
import{roomSensorWireSteps,roomSensorWireSpecs}from'./room-sensor-wires';
import{roomDialWireSteps,roomDialWireSpecs}from'./room-dial-wires';
import{roomHarnessSteps}from'./room-driver-harness';
import{roomReferenceSteps}from'./room-reference';
import{roomFanOutputSteps}from'./room-fan-output';
/** During fitting, point at the opaque socket or harness grip the learner holds.
 * Its covered metal leaves remain separately selectable in inspection. */
export function roomFittingPart(step:RoomBuildStep){return step.phase==='sensor-wires'&&step.part.endsWith('-sensor-contact')||step.phase==='reference'&&step.part==='room-reference-driver-contact'||step.phase==='harness'&&step.part.endsWith('-contact')?step.part.replace(/-contact$/,'-grip'):step.part;}
/** Frame real moving ends with their real receiving hardware, not the whole loom. */
export function roomFittingContext(step:RoomBuildStep):string[]{
 const index=Number(step.id.split(':').at(-1));
 if(step.phase==='feeds'){const s=roomFeedSteps[index],w=roomFeedWires.find(w=>w.key===s.wire)!;return['room-feed-'+s.wire+'-'+s.end+'-mover',s.end==='uno'?'room-uno-socket-'+w.socket:'room-distribution-strip-'+(s.wire==='5v'?'0-upper':'16-lower')];}
 if(step.phase==='sensor-wires'){const s=roomSensorWireSteps[index],w=roomSensorWireSpecs.find(w=>w.key===s.wire)!;return['room-sensor-wire-'+s.wire+'-'+s.end+'-mover',s.end==='sensor'?'tracker-sht-header-'+w.pad:w.kind==='uno'?'room-uno-socket-'+w.source:'room-distribution-strip-'+(s.wire==='VIN'?'0-upper':'16-lower')];}
 if(step.phase==='dial-wires'){const s=roomDialWireSteps[index],w=roomDialWireSpecs.find(w=>w.key===s.wire)!;return['room-dial-wire-'+s.wire+'-source-mover',w.kind==='uno'?'room-uno-socket-A0':'room-distribution-strip-'+(s.wire==='high'?'0-upper':'16-lower')];}
 if(step.phase==='harness'){const s=roomHarnessSteps[index];return s.key==='plug'?['room-harness-plug-mover','room-driver-socket']:['room-harness-'+s.key+'-mover',s.key==='signal'?'room-uno-socket-D6':'room-supply-terminal-housing'];}
 if(step.phase==='reference'){const s=roomReferenceSteps[index];return['room-reference-'+s.end+'-mover',s.end==='uno'?'room-uno-socket-GND-P2':'room-reference-header'];}
 if(step.phase==='fan-wires'){const s=roomFanOutputSteps[index];return['room-fan-output-'+s.key+'-end-mover','room-driver-terminal-block'];}
 return[step.mechanical?.node??step.part];
}
/** D6 is on the far digital header; view from outside that edge rather than
 * through the fitted analog leads and central board components. */
export function roomFittingDirection(step:RoomBuildStep):readonly[number,number,number]|null{return step.phase==='harness'&&roomHarnessSteps[Number(step.id.split(':').at(-1))].key==='signal'?[.3,.9,-1]:null;}
