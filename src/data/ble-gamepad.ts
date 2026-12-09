import type { Build } from './guided-projects';

export const padButtons=['Up','Down','Left','Right','A','B'] as const;
export type PadKey=typeof padButtons[number];
export const padPins=[25,26,27,32,33,14] as const;
export const bleGamepad:Build={
  id:'directory-78',title:'Bluetooth Gamepad for Android Gaming',
  outcome:'Build a six-button tabletop Bluetooth LE gamepad using the prepared six-mini-board kit. Trace every input, assemble the labelled enclosure and test the supplied sketch with the local host exercise.',
  parts:[
    ['ESP32-DevKitC V4 (ESP32-WROOM-32E)','1','Original 38-contact ESP32 board with Bluetooth LE. Six inputs use internal pull-ups; do not substitute a differently pinned board.'],
    ['Prepared 6 mm four-leg tactile switches','6','One switch per control. Prepared legs match E11/E13/F11/F13 on the supplied mini boards.'],
    ['170-contact mini breadboards','6','One 17-column board for each control. A–E and F–J are separate five-hole ties across the trench.'],
    ['Prepared twelve-lead gamepad harness','1 set','Seven female–male leads and five male–male return links. Follow the named pins and separate C11/H11/I11 holes; use the prepared route lengths.'],
    ['Prepared insulating tabletop base','1','300 × 240 × 2 mm teaching reference. Keep flat on the table; this is a tabletop controller.'],
    ['Insulating PCB-edge carriers','2','Lower ledges support the PCB at 17.2 mm; outside fences locate the edges without an overhanging header clip.'],
    ['Labelled button extensions','6','Four direction caps and A/B reach through the faceplate. Fit only after checking all twelve leads.'],
    ['Prepared labelled gamepad faceplate','1','1.5 mm cover with six control openings, four support bores and an opening around the board and USB end.'],
    ['Faceplate supports and retainers','4 pairs','Four 22 mm supports and four matching retainers. The browser shows placement, without tightening force.'],
    ['USB-A to Micro-B data cable','1','Data-capable cable for computer power and Arduino C++ upload; the workshop uses a prepared 220 mm jacket reference.'],
    ['Programming computer','1','Arduino IDE for the physical board. The browser workshop demonstrates upload and a simulated BLE host locally.'],
  ],
  assembly:[
    ['Prepare the tabletop base','Keep USB disconnected. Seat both insulating carriers, lower the ESP32 between their outside fences, position six mini boards, insert each switch across E11/E13/F11/F13 and seat four cover supports. Leave extensions and cover raised.','The nineteen preparation units are seated and the contact holes remain accessible.',[0,1,2,4,5,8]],
    ['Establish the common return','Fit ESP32 GND to Up H11. Continue Up I11 → Left H11, Left I11 → Down H11, Down I11 → Right H11, Right I11 → A H11, then A I11 → B H11. Never stack two plugs in one hole.','Six distinct return leads share the F–J column-11 ties through separate H11/I11 holes.',[0,2,3]],
    ['Connect six independent inputs','Fit GPIO25 to Up C11, GPIO26 to Down C11, GPIO27 to Left C11, GPIO32 to Right C11, GPIO33 to A C11 and GPIO14 to B C11. C11 shares the E11 switch-side tie. Seat both ends of every prepared lead.','All twenty-four actual ends are seated and all twelve prepared leads conduct; no GPIO connects to 5 V.',[0,1,2,3]],
    ['Close the labelled enclosure','After wiring checks, fit each extension onto its own tactile plunger. Align the six faceplate openings and four support bores, lower the cover without trapping wires, then place all four retainers.','The six buttons return freely and the board/USB opening remains clear.',[6,7,8]],
    ['Program and verify the controls','Connect the data cable, upload the supplied Arduino C++ sketch, then release all controls before connecting the host. Test each key, adjacent diagonals, opposite-pair cancellation and neutral after release.','Directions and A/B work independently; disconnecting releases host inputs. The local host exercise is a browser simulation.',[0,9,10]],
  ],
  wiring:[
    ['ESP32 GPIO25 / GPIO26','Up C11 / Down C11','Internal pull-ups; E11 signal-side tie'],
    ['ESP32 GPIO27 / GPIO32','Left C11 / Right C11','Internal pull-ups; E11 signal-side tie'],
    ['ESP32 GPIO33 / GPIO14','A C11 / B C11','Internal pull-ups; E11 signal-side tie'],
    ['ESP32 GND → Up H11','Up I11 → Left H11; Left I11 → Down H11','Separate incoming H11 and outgoing I11 holes'],
    ['Down I11 → Right H11','Right I11 → A H11; A I11 → B H11','Separate incoming H11 and outgoing I11 holes'],
    ['Computer USB-A','ESP32 Micro-B','Power, ground and both data contacts for upload'],
  ],
  test:'Pair the board and test both action buttons and all directions, including neutral on release. Turn Bluetooth off and back on, then reconnect and check that no stale button remains pressed. A compatible game or input tester should show the D-pad as a hat and the action controls as two buttons.',
  demo:['HID input','Neutral','Direction or action','Controller sends no active direction','Cursor moves or collects a token'],
};
