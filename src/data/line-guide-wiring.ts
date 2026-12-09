import{lineReferenceLeads}from'./line-workshop-circuit';
const purposes:Record<string,string>={
 'logic-feed':'A1, B1 and C1 share the five-contact A–E tie in column 1. Use separate holes for the three plugs; this board has no long power rail.',
 'sensor-vcc':'B1 supplies the sensor from the same 5 V tie. Keep the separate AA motor supply off this tie.',
 'driver-vcc':'C1 powers driver logic. Motor energy enters VM through a different lead.',
 'sensor-gnd':'Dedicated sensor return and analogue reference.',
 'left-reading':'Physical left optical channel 1 feeds A0.',
 'centre-reading':'Physical centre optical channel 3 feeds A1. OUT2 and OUT4 are unpopulated on this board.',
 'right-reading':'Physical right optical channel 5 feeds A2.',
 'driver-reference':'Common logic reference. The AA return has its own direct GND1 lead.',
 'left-pwm':'Channel A speed command for the left wheel.',
 'right-pwm':'Channel B speed command for the right wheel.',
 'left-direction-1':'First left-wheel direction input; the sketch drives this HIGH.',
 'left-direction-2':'Second left-wheel direction input; the sketch drives this LOW.',
 'right-direction-1':'First right-wheel direction input; check physical forward polarity on a wheel stand.',
 'right-direction-2':'Second right-wheel direction input; separate from the speed command.',
 'standby':'The sketch pulls STBY LOW on Stop or line loss. This carrier has a 10 kΩ pull-up, so an open STBY lead may leave the driver enabled.',
 'start-input':'C11 shares its tie with switch leg E11. INPUT_PULLUP holds D2 HIGH until the button joins the two switch banks.',
 'start-return':'H11 shares its tie with switch leg F11 and completes the button path to ground. The sketch debounces a fresh press for 35 ms.',
 'left-motor-1':'Teacher-prepared tab joint at the motor; removable socket at A01. The two motor outputs are switched, not permanent supply rails.',
 'left-motor-2':'Completes channel A through the left motor. Verify forward polarity with both wheels raised.',
 'right-motor-1':'Teacher-prepared tab joint at the motor; removable socket at B01.',
 'right-motor-2':'Completes channel B through the right motor, without passing motor current through the breadboard.',
 'wheel-positive':'Separate nominal 6 V motor supply. Keep the holder OFF while fitting, uploading and capturing references.',
 'wheel-return':'Direct motor-current return to GND1. The GND2 lead separately joins the Uno reference.',
};
export function lineGuideNodeLabel(node:string){const named:Record<string,string>={'uno:GND-P1':'Uno GND beside 5 V','uno:GND-P2':'Uno GND beside VIN','uno:GND-D':'Uno GND beside AREF','pack:+':'AA pack switched positive','pack:-':'AA pack negative'};if(named[node])return named[node];const bb=/^bb:(\d+):([A-J])$/.exec(node);if(bb)return'Breadboard '+bb[2]+bb[1];const motor=/^motor:(left|right):([+-])$/.exec(node);if(motor)return(motor[1]==='left'?'Left':'Right')+' motor '+(motor[2]==='+'?'positive tab':'return tab');return node.replace('uno:','Uno ').replace('sensor:','QTR ').replace('driver:','Driver ');}
export const lineGuideConnections=lineReferenceLeads.map(w=>{const purpose=purposes[w.id];if(!purpose)throw new Error('Missing guide explanation '+w.id);return{...w,fromLabel:lineGuideNodeLabel(w.from),toLabel:lineGuideNodeLabel(w.to),purpose};});
export const lineGuideWiring:[string,string,string][]=lineGuideConnections.map(w=>[w.fromLabel,w.toLabel,w.purpose]);
export const lineGuidePreparedEnds=lineReferenceLeads.flatMap(w=>[w.from,w.to]).filter(n=>n.startsWith('motor:')||n.startsWith('pack:')).length;
