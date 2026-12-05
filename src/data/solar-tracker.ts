import type { Build } from './guided-projects';

export const tracker={periodMs:50,dark:140,deadband:36,step:2,yawLimit:45,tiltLimit:35};
export type Pose={yaw:number;tilt:number};
export const trackerWeather=[
  {name:'Clear',brightness:86,temp:27,humidity:44},
  {name:'Overcast',brightness:36,temp:21,humidity:69},
  {name:'Dim',brightness:8,temp:18,humidity:82},
] as const;

const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export function trackerReadings(pose:Pose,sun:Pose,brightness:number){
  const base=brightness*9;
  const yaw=clamp((sun.yaw-pose.yaw)*brightness*.085,-base*.62,base*.62);
  const tilt=clamp((sun.tilt-pose.tilt)*brightness*.085,-base*.62,base*.62);
  const values=[base-yaw+tilt,base+yaw+tilt,base-yaw-tilt,base+yaw-tilt].map(n=>clamp(Math.round(n),0,1023));
  const [tl,tr,bl,br]=values;
  return {values,level:Math.floor((tl+tr+bl+br)/4),yawError:Math.trunc((tr+br-tl-bl)/2),tiltError:Math.trunc((tl+tr-bl-br)/2)};
}
export function trackSun(pose:Pose,sun:Pose,brightness:number):Pose{
  const {level,yawError,tiltError}=trackerReadings(pose,sun,brightness);
  if(level<tracker.dark)return pose;
  const move=(angle:number,error:number,limit:number)=>Math.abs(error)>tracker.deadband
    ?clamp(angle+Math.sign(error)*tracker.step,-limit,limit):angle;
  const yaw=move(pose.yaw,yawError,tracker.yawLimit),tilt=move(pose.tilt,tiltError,tracker.tiltLimit);
  return yaw===pose.yaw&&tilt===pose.tilt?pose:{yaw,tilt};
}

export const solarTracker:Build={
  id:'directory-60',title:'Dual-Axis Solar Tracker with Weather Sensor',
  outcome:'Build a classroom tracker that turns and tilts a mini panel toward a lamp. Compare four light readings while a separate weather sensor reports temperature and relative humidity.',
  parts:[
    ['Arduino Uno R3','1','Compares the four light readings, commands both servos and reports weather readings over USB.'],
    ['Mini pan-tilt kit with two servos','1 set','Prepared Adafruit 1967-style nylon mechanism with two pre-centred SG90 teaching servos, horns, short output retainers, cradle screws and four separate fixture screws. The inverted pan case rotates around a fixed horn; the carrier tilts around the horizontal pivot.'],
    ['Voltaic P123 mini solar panel','1','Use the lightweight ETFE panel as the target surface. Insulate its two unused rear solder pads separately. The Uno and servos use separate power supplies.'],
    ['Four CdS sensors and 10 kΩ resistors','4 of each','Make four voltage dividers. Each sensor sits in a different quadrant of the shade cross.'],
    ['Adafruit SHT31-D breakout','1','Measures surrounding air temperature and relative humidity over I²C. Mount it on the fixed base away from the lamp and servo heat.'],
    ['External regulated arm servo supply','1 set','Provide 5 V with enough current for both servos at stall. Feed them through rated terminals and share ground with the Uno.'],
    ['Cardboard sensor shade and backing','1 set','Prepared lightweight panel backing, separate insulation for both rear solder pads, and an off-panel four-cell head on an outrigger. Two interlocking 20 mm card strips shade the four quadrants without covering the photovoltaic surface.'],
    ['Breadboard and jumper wires','1 set','400-hole breadboard, four separate divider returns, five 350 mm head service leads, six Uno divider leads, four weather leads and three command/reference leads. Use insulating board supports and a prepared worktop fixture with four mounting bores and underside screw clearance. Keep the factory three-way servo plugs intact.'],
    ['USB-A to USB-B data cable','1','Powers the Uno and carries logs to the Arduino IDE.'],
  ],
  assembly:[
    ['Prepare the two unmounted servos','Remove horns and brackets. Connect D9 to pan signal and D10 to tilt signal, with a shared ground and separate regulated 5 V motor source. Upload solar_tracker_servo_centre.ino over USB. Enable the source and let both motors hold 90°. Switch all power off before fitting the horns. This fixed preparation sketch does not depend on light readings.','Both shafts are centred before mechanical indexing. All power is off before fitting any part.',[0,1,5,8]],
    ['Secure the inverted pan mechanism','Place the base over the prepared fixture service opening. Fit the fixed pan horn and lower the centred inverted motor onto its spline. Lift the base and motor together to fit the short retaining screw from underneath, then lower the kit and seat the four separate fixture screws.','The underside retaining head clears the service opening; all four base mounting holes align with the fixture.',[1,7]],
    ['Fit and index the tilt carrier','Fit both cradle halves without tightening their seam. Fit the fixed tilt horn at the prepared index, open the forks and lower the centred servo/carrier unit between them. Close the forks, then fit seam screws, motor mounting screws, the short output retainer and passive pivot. The workshop carrier is indexed at 35° when the command is 90°.','The carrier rotates around the shared horizontal axis. Factory motor leads exit their real strain reliefs without being trapped.',[1]],
    ['Mount the backing, panel and separate light head','Attach the lightweight backing and prepared outrigger head to the carrier. Stage the P123 panel above the backing, insulate its two rear pads separately, then seat panel and insulation together. The solar panel is a target surface; its pads remain electrically unused.','The four-cell head sits off the panel. The cross shades the cells, not the photovoltaic face, and no exposed rear pad touches the backing.',[1,2,3,6]],
    ['Place the fixed controller and breadboard','Seat the Uno on four insulating supports and fasten through its mounting holes. Place the 400-hole breadboard beside the mechanism. Fit one 10 kΩ resistor between D and G in each numbered row 4, 11, 18 and 25. Fit a separate return from J in each of these rows to front GND rail holes 3, 9, 15 and 21 respectively.','Each resistor crosses the centre trench. The four analog junctions remain independent; only their lower returns share ground.',[0,3,7]],
    ['Connect the five moving-head leads','Seat each end separately: head 5V to B1, TL to B4, TR to B11, BL to B18 and BR to B25. Route the prepared flexible service loops around both moving axes. Keep TL/TR/BL/BR labels as seen from the lamp-facing side.','Both metal contacts are seated on every lead. Moving the mechanism gently does not pull a connector or pinch a service loop.',[3,6,7]],
    ['Connect the Uno light inputs','Connect A0 to C4, A1 to C11, A2 to C18 and A3 to C25. Feed E1 from Uno 5 V and connect the prepared Uno GND-P1 lead to front return rail hole 25. Each CdS cell is the upper leg and each 10 kΩ resistor the lower leg of its own divider.','There are four independent analog channels. More illumination raises that channel’s reading; no analog input is directly shorted to 5 V.',[0,3,7]],
    ['Mount and wire the fixed weather sensor','Fasten the SHT31-D on its two insulating supports away from the motors and lamp heat. Connect VIN to D1 on the 5 V strip, GND to front return rail hole 22, SDA to Uno A4 and SCL to A5. Leave unused ADDR, RESET and ALERT pins free.','The sensor and its thermal isolation slot remain clear. Default I²C address is 0x44.',[0,4,7]],
    ['Connect the separate servo distribution source','With output OFF, place the prepared regulated 5 V servo source. Connect Uno D9 to PAN command, D10 to TILT command and GND-P2 to REF. Fit each complete factory plug to its matching output, observing −, + and S. Never join the source positive rail to Uno 5 V.','Both three-way housings are fully seated and correctly oriented. Commands and common reference are connected; motor current stays out of the breadboard.',[0,1,5,7]],
    ['Upload, inspect and run the tracking trials','Follow Program & test: connect computer USB, install the listed libraries and upload dual_axis_solar_tracker.ino with servo output OFF. Inspect the four channels and weather log, then enable the motor source. Move the lamp slowly sideways and vertically. Test darkness and separate motor power.','Both axes reduce their corresponding light differences. Darkness holds the last request; weather continues to report. The full working bench is available after the workshop assembly.',[0,1,2,3,4,5,8]],
  ],
  wiring:[
    ['Uno A0, A1, A2, A3','TL, TR, BL, BR divider junctions','Each CdS cell connects to 5 V and each 10 kΩ resistor to ground'],
    ['Uno A4 / A5','SHT31 SDA / SCL','I²C at default address 0x44'],
    ['Uno 5 V / GND','SHT31 VIN / GND','Logic supply and reference'],
    ['Uno D9 / D10','Pan / tilt servo signal','Keep the leads away from pivot pinch points'],
    ['External regulated 5 V','Servo V+ and return terminals','Keep separate from Uno 5 V rail'],
    ['External negative','Uno GND','Common signal reference'],
    ['Computer USB','Uno USB','Power, upload and serial log'],
  ],
  test:'Move a desk lamp horizontally, then vertically. The corresponding axis should reduce the difference between opposite light-sensor pairs. When the head is covered, the servos hold their last angles. Check that temperature and humidity appear in the serial log even when tracking is paused in darkness.',
  demo:['Four light readings','Dim hold','Tracking','Position stays fixed','Both axes respond to the brighter side'],
};
