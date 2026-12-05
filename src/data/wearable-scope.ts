import type { Build } from './guided-projects';

export const scopePeriods=[2,4] as const;
export type ScopePeriod=typeof scopePeriods[number];
export const scopeSamples=128;
export const scopeSignals=[
  {name:'10 Hz square',frequency:10,shape:'square'},
  {name:'20 Hz sine',frequency:20,shape:'sine'},
  {name:'Adjustable DC',frequency:0,shape:'dc'},
] as const;
export type ScopeSignal=typeof scopeSignals[number];
export function sampleScope(source:ScopeSignal,period:ScopePeriod,volts:number,elapsed:number){
  return Array.from({length:scopeSamples},(_,i)=>{
    const phase=((elapsed+i*period)*source.frequency/1000)%1;
    const level=source.shape==='dc'?volts:source.shape==='sine'?2.5+2*Math.sin(2*Math.PI*phase):phase<.5?5:0;
    return Math.round(level*1023/5)*5/1023;
  });
}

export const wearableScope:Build={
  id:'directory-59',title:'Arduino Nano Wearable Oscilloscope',
  outcome:'Build a strap-mounted Arduino Nano and OLED that plots low-speed signals. Capture a 10 Hz square wave, change the time window and freeze the display to count cycles.',
  parts:[
    ['Classic Arduino Nano (5 V ATmega328P)','1','The classic Mini-B Nano generates the 10 Hz D9 test output, reads A0 and handles the TIME/HOLD switches. Its two fifteen-pin rows seat in the prepared carrier.'],
    ['Adafruit 128×64 SSD1306 OLED','1','Use the pictured legacy eight-pin, 5 V-ready PID 326 v2 board with both I²C bridges prepared and its header facing down. Its five-wire harness includes RST to Nano D4.'],
    ['Prepared TIME and HOLD control bar','1 included','Two tactile switches are supplied on the prepared carrier. TIME joins D2 to ground; HOLD joins D3 to ground. Review the separate contact pairs before fitting the kit.'],
    ['1 kΩ input series resistor','1 included','The prepared carrier includes a brown–black–red–gold 1 kΩ resistor between INPUT and A0. Both the built-in D9 source and optional DC wiper use this same protected input.'],
    ['Prepared B10K DC test pod','1 optional','A linear 10 kΩ potentiometer on a prepared insulated pod. Its outer terminals use Nano 5 V and GND; its middle wiper reaches INPUT only after the D9 jumper is removed.'],
    ['Insulated wrist foundation and nylon fittings','1 set','A rigid 52 × 64 mm classroom foundation, removable 22 mm strap, eight prepared adhesive-backed spacers and eight insulating retaining cups. These are authored kit fittings, not a consumer wristwatch enclosure.'],
    ['Prepared Nano socket carrier and harness','1 set','Includes thirty hollow Nano contacts, the TIME/HOLD bar, 1 kΩ resistor, nine external terminals and fifteen prepared insulated links. Supply five OLED leads and one removable D9-to-INPUT jumper; use three more leads for the optional pod.'],
    ['USB Mini-B data cable','1','A USB-A to Mini-B data cable powers and programs the classic Nano. Seat the board end before the source end; remove the source end first.'],
    ['Compatible 5 V USB power bank','1 optional','Powers the already programmed Nano for a short demonstration. Choose one that stays on with a low-current device and keep it on the bench or in a pocket.'],
  ],
  assembly:[
    ['Inspect the unpowered prepared kit','Keep both USB plugs removed. Identify the classic Nano, legacy OLED and five-wire OLED harness: VIN, GND, DATA/SDA, CLK/SCL and RST to D4. The display mode bridges and carrier links are supplied prepared.','The exact board types, prepared bridges and five harness labels agree.',[0,1,6,7]],
    ['Place the foundation and spacers','Lay the removable strap under the rigid insulated base. Press the four narrow Nano spacers and four taller OLED spacers onto their marked centres. Keep the retaining cups aside until their boards are seated.','All eight columns are upright and the strap stays below the insulating foundation.',[5,6]],
    ['Fit the carrier and classic Nano','Lower the prepared carrier through its eight clearance bores. Align the Mini-B socket with the left access edge and seat both Nano pin rows together. Fit its four press-on retaining cups above the actual mounting bores.','The carrier feet meet the base; both Nano rows and all four mounting stems align.',[0,2,3,5,6]],
    ['Mount and connect the legacy display','Lower the OLED onto the tall columns with its header facing down. Fit the four retaining cups. Seat the named GND, VIN, RST, SDA and SCL leads at both ends. Do not infer the pin order from another OLED module.','The OLED clears the Nano programming contacts, and all five individual leads match their labels.',[1,5,6]],
    ['Complete the built-in test path','Seat both ends of the D9 OUT → INPUT jumper. The prepared 1 kΩ resistor then leads to A0. Check the TIME and HOLD control bar, connect USB in order and upload the Arduino sketch.','The square trace appears; TIME widens its window and HOLD preserves a completed frame.',[0,2,3,6,7]],
    ['Try the DC pod and bank handoff','Remove both USB plugs. Withdraw both ends of the D9 jumper and park it. Connect the pod’s 5 V, GND and WIPER leads; reconnect USB and turn the knob. To use the bank, remove both USB ends before selecting that source.','Only one source reaches INPUT. The flat line follows the knob and HOLD keeps its old picture until resumed.',[0,3,4,6,7,8]],
  ],
  wiring:[
    ['Nano 5 V / GND','OLED VIN / GND','Power for the 5 V-ready module'],
    ['Nano A4 / A5','OLED DATA / CLK','I²C data and clock on the prepared legacy board'],
    ['Nano D4','OLED RST','Dedicated reset for the pictured legacy eight-pin PID 326 v2 module'],
    ['Nano D2 / D3','TIME / HOLD switches','Other side of each switch goes to GND'],
    ['Nano D9','1 kΩ resistor → A0','Internal 10 Hz test input'],
    ['Optional pot wiper','1 kΩ resistor → A0, with D9 disconnected','Alternate DC source'],
    ['Nano 5 V / GND','Optional pot outer pins','Sets the safe DC adjustment range'],
    ['Computer or USB bank','Nano Mini-B USB','5 V USB power'],
  ],
  test:'At 2 ms/sample the 10 Hz square wave shows about 2½ periods across the screen. At 4 ms/sample it shows about five. Press HOLD to freeze the last completed frame, then press it again to resume. With the optional potentiometer, its position moves a flat trace up or down.',
  demo:['Low-frequency test signal','Hold','Live','The trace is frozen','A new trace appears as the source changes'],
};
