import { detectionBenchWires } from './detection-bench-wires';
import type { DetectionWorld, DetectionWorldAction } from './detection-bench-world';
import type { DetectionBenchView } from '../modules/DetectionBenchScene';

export type DetectionGuideStep = {
  id: string; chapter: string; title: string; instruction: string; why: string;
  expected: string; view: DetectionBenchView; action: DetectionWorldAction; duration: number;
};
const fit = (chapter: string, view: DetectionBenchView, action: DetectionWorldAction,
  title: string, instruction: string, why: string, expected: string, duration: number): DetectionGuideStep =>
  ({ id: action.type + (('action' in action) ? ':' + action.action : ''), chapter, view, action, title, instruction, why, expected, duration });
export const detectionWorkshopGuide: readonly DetectionGuideStep[] = [
  fit('Radar station','radar',{type:'radar-fit',action:'support'},'Seat the two supports',
    'Keep USB disconnected. Lower both drilled L supports onto the radar base, with their upright faces behind the carrier.',
    'The supports hold the sensor independently of its cable. A cable must not carry the board’s weight.',
    'Both lower flanges meet the base; the upright holes remain visible.',1600),
  fit('Radar station','radar',{type:'radar-fit',action:'base-bolts'},'Retain the supports',
    'Pass the two base bolts through the support flanges and base. Fit their washers and underside nuts.',
    'The base hardware retains the upright while the feet keep its nuts clear of the tabletop.',
    'Each shaft passes through its actual holes; both nuts sit above the work surface.',1800),
  fit('Radar station','radar',{type:'radar-fit',action:'spacers'},'Add four insulating sleeves',
    'Place a hollow sleeve at each carrier mounting hole, between the support and the back of the PCB.',
    'The sleeves leave clearance for the rear electronics and prevent the support pressing onto the PCB.',
    'Four sleeve bores align with the four carrier holes.',1600),
  fit('Radar station','radar',{type:'radar-fit',action:'board'},'Lower the radar carrier',
    'Face the four gold patches toward the separate motion area. Align all four holes, then seat the PCB on the sleeves.',
    'This station detects motion events. Its gold patch face is not the ultrasonic distance sensor.',
    'The carrier back meets the sleeves; the lower rear cable socket stays accessible.',2000),
  fit('Radar station','radar',{type:'radar-fit',action:'fasteners'},'Clamp the carrier gently',
    'Insert the four front screws and washers through the PCB, sleeves and supports. Fit the four rear nuts.',
    'All four fasteners retain the board without using its copper patches or cable as a support.',
    'Washers meet the PCB and rear nuts meet the supports. Reference dimensions must be checked against a real kit.',2400),
  fit('Controller & reader','reader',{type:'reader-fit',action:'uno'},'Seat the Arduino Uno',
    'Keep the USB-B socket accessible. Align the Uno’s mounting holes with its four insulating posts and lower it squarely.',
    'The Uno runs the sketch. Its ATmega328P counts radar edges, times sonar echoes and asks the PN532 for a tag ID.',
    'The board rests on the posts, with space under the PCB.',2000),
  fit('Controller & reader','reader',{type:'reader-fit',action:'uno-screws'},'Retain the Uno',
    'Fit the mounting screws into the aligned post bores. Do not use the board’s headers as mounting points.',
    'A retained controller stays aligned while its shield and external jumpers are fitted.',
    'Each screw passes through a real board hole into a supporting post.',1800),
  fit('Controller & reader','reader',{type:'reader-fit',action:'shield'},'Stack the PN532 shield',
    'Align all four header banks before lowering the shield. This v1.3 shield uses default I²C: leave both selector solder jumpers open.',
    'The stack carries power, SDA on A4 and SCL on A5. D2 is the reader IRQ; D4 is reserved by the library constructor. Do not add sensor wires there.',
    'All shield pins enter their matching Uno sockets; upper stackable sockets remain accessible.',2400),
  fit('Controller & reader','reader',{type:'reader-fit',action:'antenna-screws'},'Support the reader’s outer end',
    'Fit the two antenna-end retaining screws into the aligned posts without covering the copper loop.',
    'The extended shield needs support when a card is presented. A tag must approach the antenna loop, not the Uno processor.',
    'The outer PCB is supported and the copper loop stays exposed.',1800),
  fit('Ultrasonic station','sonar',{type:'sonar-fit',action:'sleeves'},'Place the sonar sleeves',
    'Place the four insulating sleeves on the bracket’s mounting positions with their bores aligned.',
    'The sleeves separate the sensor PCB from its mounting bracket.',
    'Four clear bores wait behind the PCB openings.',1600),
  fit('Ultrasonic station','sonar',{type:'sonar-fit',action:'sensor'},'Seat the HC-SR04',
    'Face the two round transducers down the ruler lane. Lower the sensor onto its four sleeves with the four-pin header accessible below.',
    'One transducer sends a burst and the other receives the return. Their target lane is separate from the radar motion fixture.',
    'The board meets the sleeves and neither transducer is obstructed.',2000),
  fit('Ultrasonic station','sonar',{type:'sonar-fit',action:'fasteners'},'Retain the sonar board',
    'Fit the four small reference fasteners through the PCB and sleeves into the bracket.',
    'The board must stay square to a flat target for the timed reflection comparison.',
    'The physical openings, shafts and sleeves align; the downward header remains clear.',2200),
  fit('Power & signals','radar',{type:'plug'},'Seat the radar harness',
    'Align the keyed three-contact housing with the lower rear radar socket. Seat the complete plug before fitting its separate tails.',
    'The common housing preserves GND, VCC and signal order. The three tails still need different destinations.',
    'The plug seats around all three actual metal contacts.',1800),
  ...detectionBenchWires.map(w => ({
    id:'wire:'+w.key,chapter:'Power & signals',title:'Fit '+w.key,view:'power' as const,
    action:{type:'wire',key:w.key} as DetectionWorldAction,duration:2000,
    instruction:`With USB disconnected, seat the lead from ${w.from.label} to ${w.to.label}. Follow the printed contacts, not colour alone.`,
    why:w.purpose,
    expected:`Both ends are fully seated. ${w.from.label} → ${w.to.label}. The mini-board uses separate five-contact ties A–E5 (+5 V) and A–E13 (GND), not continuous power rails.`,
  })),
  fit('Check & program','power',{type:'check'},'Check before adding power',
    'Check all three mounts, nine leads, keyed radar plug and both separate distribution ties. Confirm default I²C with both selector solder jumpers open.',
    '5 V and ground must never share a tie. D3 is radar signal; D5 is TRIG; D6 is ECHO. D2 and D4 stay reserved for the reader.',
    'All actual kit connections are present. Only a checked kit can receive its final powered USB connection.',0),
  fit('Check & program','usb',{type:'usb',action:'host-in'},'Connect the laptop end',
    'Seat the rectangular USB-A plug in the laptop’s open USB port. Use a USB data cable for the real upload and Serial Monitor.',
    'A cable needs both ends connected. This action alone does not power the Uno.',
    'The USB-A metal contacts overlap their matching laptop contacts.',1800),
  fit('Check & program','usb',{type:'usb',action:'uno-in'},'Connect the checked Uno',
    'After the wiring check, seat the square USB-B plug in the Uno. Keep all jumper wiring unchanged while powered.',
    'The fitted cable supplies the controller, shield and shared sensor distribution.',
    'Both ends are seated and the powered indicators respond. The sketch still needs to start.',1800),
  fit('Check & program','display',{type:'start'},'Start the reference sketch',
    'For a real kit, upload the downloaded Arduino C++ sketch with the Adafruit PN532 library, then open Serial Monitor at 115200 baud. Here, Start runs the browser reference.',
    'Each report separately contains a motion-edge count, sonar centimetres and tag UID. A tag ID does not measure distance or prove movement.',
    'After the first report interval, fresh rows appear. No browser compile or upload is implied.',0),
];
export function detectionGuideDone(s:DetectionWorld, step:DetectionGuideStep):boolean {
  const a=step.action,h=s.hardware;
  if(a.type==='radar-fit') return h.radar[a.action==='base-bolts'?'baseBolts':a.action]===1;
  if(a.type==='reader-fit') return h.reader[a.action==='uno-screws'?'unoScrews':a.action==='antenna-screws'?'antennaScrews':a.action]===1;
  if(a.type==='sonar-fit') return h.sonar[a.action]===1;
  if(a.type==='wire') return h.wires[a.key]===1;
  if(a.type==='plug') return h.radarPlug===1;
  if(a.type==='check') return s.checked;
  if(a.type==='usb') return a.action==='host-in'?h.usb.hostWithdrawal===0:h.usb.unoWithdrawal===0;
  return a.type==='start'&&s.program.running;
}
export const detectionGuideNext=(s:DetectionWorld)=>detectionWorkshopGuide.findIndex(step=>!detectionGuideDone(s,step));
