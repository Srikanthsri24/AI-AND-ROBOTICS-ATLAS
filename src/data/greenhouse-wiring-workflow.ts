import {greenhouseReferencePose,greenhouseReferenceJumpers,greenhouseReferenceEndLabel} from './greenhouse-reference-jumpers';
import {greenhouseSoilHarnessPose,greenhouseSoilHarnessSteps} from './greenhouse-soil-harness';
import {greenhouseTemperatureHarnessPose,greenhouseTemperatureHarnessSteps} from './greenhouse-temperature-harness';
import {greenhouseDriverHarnessPose,greenhouseDriverConductors,greenhouseDriverDestination} from './greenhouse-driver-harness';
import {greenhousePumpLeadPose} from './greenhouse-pump-leads';
import {greenhouseFanOutputPose} from './greenhouse-fan-output';
import {greenhouseSupplyPose} from './greenhouse-load-supply';
import {greenhouseNetworkPose} from './greenhouse-network-fitting';
import type {GreenhouseFittings} from './greenhouse-fitted-circuit';
import type {GreenhouseUsbMotion} from './greenhouse-usb';

/** One ordered connection lesson. These ranges consume the actual model fitting
 * functions, rather than an independent set of completion checkboxes. Physical
 * installation/threading and calibration are separate preceding/following work. */
export const greenhouseWiringSections=[
 {id:'soil',start:0,count:4,title:'Connect the soil probe',why:'The prepared probe lead carries sensor supply, reference and its separate A0 output. Sources remain OFF.'},
 {id:'temperature',start:4,count:3,title:'Connect the shaded temperature sensor',why:'The prepared TMP36 pigtail supplies its own analog voltage to A1; its three insulated joints stay separate.'},
 {id:'references',start:7,count:6,title:'Establish the two power references',why:'The sensor positive strip stays separate from load positive. Only the two negative references join.'},
 {id:'drivers',start:13,count:8,title:'Connect both driver inputs',why:'D5 and D6 command different MOSFET drivers. Their V+ and ground leads use the independent load strips.'},
 {id:'pump',start:21,count:4,title:'Connect the pump output',why:'OUT+ and OUT− carry motor current. They are separate from the driver’s three-wire logic connector.'},
 {id:'fan',start:25,count:3,title:'Connect the exhaust fan output',why:'The keyed adapter and prepared output ends keep fan polarity correct through its protected driver.'},
 {id:'supply',start:28,count:5,title:'Fit the independent load supply',why:'A10 and A13 feed the load strips. Fit their clamps and board ends before the low-voltage barrel plug; keep the source OFF.'},
 {id:'usb',start:33,count:2,title:'Fit the programming data cable',why:'USB powers the Uno, shield and sensors. It does not replace the independent motor supply.'},
 {id:'network',start:35,count:2,title:'Fit the private Ethernet cable',why:'The cable carries dashboard data. A loaded program and the correct private host address are also required.'},
] as const;
export const greenhouseWiringStepCount=37;
export type GreenhouseWiringIsolation={usbOn:boolean;loadOn:boolean};
export const greenhouseWiringAllowed=(s:GreenhouseWiringIsolation)=>!s.usbOn&&!s.loadOn;
export function greenhouseWiringPose(progress:number){
 if(!Number.isFinite(progress)||progress<0||progress>greenhouseWiringStepCount)throw new RangeError('Invalid greenhouse wiring progress');
 const section=(start:number,count:number)=>Math.max(0,Math.min(count,progress-start));
 const fittings:GreenhouseFittings={references:greenhouseReferencePose(section(7,6)),soil:greenhouseSoilHarnessPose(section(0,4)),temperature:greenhouseTemperatureHarnessPose(section(4,3)),drivers:greenhouseDriverHarnessPose(section(13,8)),pump:greenhousePumpLeadPose(section(21,4)),fan:greenhouseFanOutputPose(section(25,3)),supply:greenhouseSupplyPose(section(28,5))};
 const ease=(p:number)=>12*(1-p*p*(3-2*p)),usb:GreenhouseUsbMotion={hostWithdrawal:ease(section(33,1)),unoWithdrawal:ease(section(34,1))};
 const active=greenhouseWiringSections.find(s=>progress<s.start+s.count)??greenhouseWiringSections.at(-1)!;
 return {fittings,usb,network:greenhouseNetworkPose(section(35,2)),active,localProgress:section(active.start,active.count),complete:progress===greenhouseWiringStepCount};
}
/** An ON source pauses fitting immediately; it never silently earns a step. */
export function greenhouseWiringAdvance(progress:number,elapsedMs:number,isolation:GreenhouseWiringIsolation){
 greenhouseWiringPose(progress);if(!Number.isFinite(elapsedMs)||elapsedMs<0)throw new RangeError('Invalid fitting interval');
 return greenhouseWiringAllowed(isolation)?Math.min(greenhouseWiringStepCount,progress+elapsedMs/1600):progress;
}
export function greenhouseWiringApproach(progress:number,target:number,elapsedMs:number,isolation:GreenhouseWiringIsolation){
 greenhouseWiringPose(target);greenhouseWiringAdvance(progress,elapsedMs,isolation);if(!greenhouseWiringAllowed(isolation))return progress;
 const distance=elapsedMs/1600;return target>=progress?Math.min(target,progress+distance):Math.max(target,progress-distance);
}

const instruction=(title:string,how:string)=>({title,how});
export const greenhouseWiringInstructions=[
 ...greenhouseSoilHarnessSteps.map(([title,how])=>instruction(title,how)),
 ...greenhouseTemperatureHarnessSteps.map(([title,how])=>instruction(title,how)),
 ...greenhouseReferenceJumpers.flatMap(j=>j.ends.map(end=>instruction('Fit '+greenhouseReferenceEndLabel(end),'Hold the insulated male grip and seat its pin in '+greenhouseReferenceEndLabel(end)+'. '+j.why))),
 ...(['pump','fan'] as const).flatMap(channel=>[
  instruction('Fit the '+channel+' driver input plug','Align the prepared three-position housing with this driver’s keyed input. GND, V+ and SIG move together. Keep the neighbouring output connector separate.'),
  ...greenhouseDriverConductors.map(conductor=>{const d=greenhouseDriverDestination(channel,conductor);return instruction('Fit '+channel+' '+conductor+' at '+d.label,'Seat this conductor in '+d.label+'. '+(conductor==='signal'?'This carries the Uno command; it does not power the motor.':conductor==='vin'?'This is the independent load-positive strip, not sensor 5 V.':'This return joins the independent load-negative strip and common reference.'));}),
 ]),
 ...(['positive','negative'] as const).flatMap(p=>[
  instruction('Fit the pump '+p+' motor contact','Slide the prepared hollow female contact straight onto the matching motor tab. Keep the individual insulated boots separate; hold the housing rather than pulling its wire.'),
  instruction('Clamp pump '+p+' at '+(p==='positive'?'OUT+':'OUT−'),'Press the matching orange release, insert the prepared copper end along the terminal axis, then release the spring. Keep its jacket outside the terminal.'),
 ]),
 instruction('Fit the keyed fan adapter','Match both polarities and slide the prepared right-angle adapter onto the recessed fan contacts. Its fixed-length leads follow their separate wall entry and supported service bends.'),
 instruction('Clamp fan positive at OUT+','Press the fan driver’s OUT+ release, fit the red prepared end, then let the leaf retain the copper. D6 remains on the separate input.'),
 instruction('Clamp fan return at OUT−','Fit the black prepared end into the fan driver’s OUT− terminal using its own orange release. Do not join it to OUT+ or the pump output.'),
 instruction('Clamp the load-positive feed','Loosen the positive adapter screw while its prepared square pin enters, then tighten it. Hold the grip outside the opening. The supply remains OFF.'),
 instruction('Fit load positive at A10','Seat the red feed at breadboard A10 on the independent load-positive clip. The sensor-positive clip is column 3 and stays separate.'),
 instruction('Clamp the load-return feed','Loosen the negative adapter screw, insert its separate prepared pin and tighten. Keep the two clamp positions isolated.'),
 instruction('Fit load return at A13','Seat the black feed at A13 on the load-negative clip. The common-reference jumper joins only the two negative strips.'),
 instruction('Fit the low-voltage barrel plug','Align the matching centre-positive plug with the adapter and push using its moulded grip. Keep the sealed load source OFF.'),
 instruction('Fit USB-A at the computer','Lower the host plug into line, then push its hollow shell into the computer port. The four power/data contacts mate with its supported tongue.'),
 instruction('Fit USB-B at the Uno','Align the bevelled shell with Uno X2 and push along its axis. USB will provide logic power after the connection lesson; leave it OFF now.'),
 instruction('Fit Ethernet at the computer','Align the slotted RJ45 plug with the computer front socket. Its boot stays outside and all eight pads align with their own springs.'),
 instruction('Fit Ethernet at the shield','Fit the second plug straight into the shield RJ45 socket. A complete cable, configured private host and loaded sketch are needed for fresh dashboard readings.'),
];
export function greenhouseWiringInstruction(progress:number){greenhouseWiringPose(progress);return greenhouseWiringInstructions[Math.min(greenhouseWiringStepCount-1,Math.floor(progress))];}
export const greenhouseWiringTargets=[
 'greenhouse-soil-plug',...['ground','power','signal'].map(p=>'greenhouse-soil-end-'+p),
 ...['ground','power','signal'].map(p=>'greenhouse-temperature-end-'+p),
 ...greenhouseReferenceJumpers.flatMap(j=>[0,1].map(i=>'greenhouse-reference-'+j.id+'-end-'+i)),
 ...(['pump','fan'] as const).flatMap(c=>['greenhouse-'+c+'-input-plug',...greenhouseDriverConductors.map(p=>'greenhouse-'+c+'-input-'+p+'-end')]),
 ...['positive','negative'].flatMap(p=>['greenhouse-pump-output-'+p+'-receptacle','greenhouse-pump-output-'+p+'-bare']),
 'greenhouse-fan-output-housing','greenhouse-fan-output-positive-bare','greenhouse-fan-output-negative-bare',
 'greenhouse-load-feed-positive-end-0','greenhouse-load-feed-positive-end-1','greenhouse-load-feed-negative-end-0','greenhouse-load-feed-negative-end-1','greenhouse-load-supply-grip',
 'greenhouse-usb-a-grip','greenhouse-usb-b-grip','greenhouse-network-host-plug','greenhouse-network-shield-plug',
] as const;
