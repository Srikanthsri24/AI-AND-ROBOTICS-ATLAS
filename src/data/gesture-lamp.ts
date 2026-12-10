import type { Build } from './guided-projects';
export const gestureLamp:Build={
  id:'directory-80',title:'Contactless Gesture-Controlled Study Lamp',
  outcome:'Build a USB-powered desk lamp that detects the order of two beam interruptions. Swipe left to right to brighten it and swipe back to dim it.',
  parts:[
    ['Arduino Uno R3','1','Times the two beam interruptions and applies one of four brightness settings.'],
    ['3 mm IR break-beam pair','2 pairs','Four separate molded optical housings: two 5 V emitters and two active-low receivers, with prepared male pigtail adapters. The receiver outputs use D2 and D3.'],
    ['Diffused white LEDs and 220 Ω resistors','3 of each','Use one resistor and one PWM output per LED. Mount the LEDs behind a translucent diffuser.'],
    ['Cardboard lamp shade and swipe gate','1 prepared set','A slotted base, two support webs, two head strips, hollow shade, diffuser, two cable guides, mounting rails and clamp hardware locate the actual kit parts.'],
    ['Breadboard and jumper wires','170 contacts + 23 leads','The mini board has 34 separate five-hole ties and no long power rails. Six LED tails are instructor-soldered; the remaining matching plugs are removable.'],
    ['USB-A to USB-B data cable','1 · 500 mm','Carries power and both USB data conductors from the programming computer. A charge-only cable cannot upload the physical sketch.'],
  ],
  assembly:[
    ['Build the supported lamp frame','With USB disconnected, fit the controller posts, Uno, retainers and 170-contact mini board. Seat both stand webs in the foot slots, add the two head strips and attach the two slotted cable guides to the rear web. Lower the prepared hollow shade onto the supports.','The support joints meet and all six LED-lead bores remain clear.',[0,3,4]],
    ['Fit the three independent LED branches','Fit the three instructor-prepared white LEDs lens-down through their own lead bores. Keep their soldered tails attached and route them through both cable-guide slots. Fit the removable diffuser. Place one 220 Ω resistor per LED: F7–F10, G8–G11 and H9–H12.','Three separate limiters and three separate cathode returns are required; no shared LED resistor.',[2,3,4]],
    ['Install and align the optical pairs','Place the emitter rail and receiver rail opposite each other. Fit the four prepared housings, lower the clamp bolts and raise their nuts from under the hollow pedestals. Keep the left and right paths 40 mm apart. The receiver slots allow 8 mm adjustment.','Each lens faces its own opposing partner. A narrow card can block either path independently.',[1,3]],
    ['Connect the 23 named leads','Keep USB off. Use A2 and its A–E column2 tie for 5 V. A3 is the ground entry; two explicit bridges join D3→A4 and E3→A5. Wire receiver signals to D2/D3 and drive each LED through its own resistor from D5/D6/D9. Follow the complete connection table below and inspect each named plug.','All 46 ends are seated and all 23 conductors are complete before power.',[0,1,2,4]],
    ['Program and compare six gestures','Fit USB and select Arduino Uno in Arduino IDE. Upload the provided Arduino C++ sketch and open Serial Monitor at 115200 baud. Clear both paths for 70 ms, then compare ordered, reverse, simultaneous and incomplete gestures.','Brightness steps through 0/85/170/255 PWM. The two invalid gestures preserve the previous level.',[0,1,2,5]],
  ],
  wiring:[
    ['Uno 5V → A2','B2 left emitter / C2 left receiver / D2 right emitter / E2 right receiver','Five-hole A–E column2 tie; four separate optical supply leads'],
    ['Uno GND-P1 → A3','B3 left emitter / C3 left receiver','Left pair return on A–E column3'],
    ['D3 → A4 / E3 → A5','B4 right emitter / C4 right receiver / B5,C5,D5 LED cathodes','Two actual ground bridges; no imaginary continuous power rail'],
    ['Left receiver signal / right receiver signal','Uno D2 / Uno D3','Two separate INPUT_PULLUP inputs; LOW means interrupted'],
    ['Uno D5 → G7 / Uno D6 → F8 / Uno D9 → F9','220 Ω resistors F7–F10 / G8–G11 / H9–H12','Each PWM output enters a different series limiter'],
    ['G10 → LED1 anode / F11 → LED2 anode / F12 → LED3 anode','LED1 cathode → B5 / LED2 cathode → C5 / LED3 cathode → D5','Prepared positive and negative tails; three independent branches'],
    ['Computer USB-A ↔ Uno USB-B','500 mm power/data cable','Both power contacts and both data conductors are needed for upload'],
  ],
  test:'A left-to-right swipe moves from off to low, medium and high. A right-to-left swipe decreases by one. Leave one beam blocked longer than 650 ms and try blocking both together. In both cases, brightness should stay the same. Clear both beams for at least 70 ms to rearm.',
  demo:['Two-beam swipe order','Idle','Brighter','The level stays fixed','The PWM duty rises by one step'],
};
