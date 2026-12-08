import type { Build } from './guided-projects';

export function roomFanOn(current:boolean,temperature:number,target:number,sensor:boolean){
  if(!sensor)return false;
  return current?temperature>target-.5:temperature>=target+.5;
}
export const roomController:Build={
  id:'directory-76',title:'Smart Room Temperature Controller',
  outcome:'Build a thermostat for a model room. Set a target temperature, watch a low-voltage fan turn on as the room warms, and see why it stays on until the room cools below the lower threshold.',
  parts:[
    ['Arduino Uno R3','1','Reads the temperature and target, then switches the fan driver.'],
    ['Adafruit SHT31-D breakout','1','Measures air temperature. Mount away from the fan blast and sources of heat.'],
    ['10 kΩ linear potentiometer and dial bracket','1 set','Prepared target dial with knob, retaining washer/nut and three factory-attached pigtails. Sets the target between 18 and 32 °C.'],
    ['STEMMA MOSFET driver and lead','1 set','Switches the fan using a low-voltage signal from the Uno.'],
    ['5 V two-wire cooling fan','1','Exhausts air from the cardboard model room. Fit a guard and keep the wire clear.'],
    ['Regulated 5 V supply and adapter','1 set','Powers the fan through the MOSFET driver. Choose a supply sized for fan startup.'],
    ['Cardboard room shell and vent guard','1 set','Use stiff card for the walls and an open-top or mesh inlet. Mark the sensor and exhaust locations.'],
    ['Breadboard and prepared logic leads','1 board + 7 leads','Two logic feeds, four SHT31 leads and one dedicated driver-reference lead. The dial, driver harness and fan have their own prepared leads.'],
    ['USB-A to USB-B data cable','1','Powers the Uno and carries serial readings.'],
    ['Prepared mounting kit','1 set','Four fan spacer/screw/washer/nut sets, two sensor spacer/screw/washer/nut sets, four Uno insulating pad/support/screw sets and two driver pad/support/screw sets. Use the supplied lengths and prepared holes.'],
  ],
  assembly:[
    ['Make a ventilated room model','Cut an exhaust opening and a separate inlet into the card shell. Mount the fan to exhaust outward and fit the guard.','Air can enter from the opposite side and wires cannot reach the blades.',[4,6,9]],
    ['Mount the sensor, controller and target dial','Fit the sensor on its spacers at mid-height, away from the exhaust. Mount the Uno and driver on their insulating pads and supports using the prepared holes. Secure the dial bracket outside the room, then fit its washer, nut and knob; leave the prepared leads disconnected until the wiring stage.','The boards are supported clear of the shell, the sensor measures room air and the target dial remains accessible.',[0,1,2,3,6,9]],
    ['Connect logic, then the fan driver','Disconnect both USB ends and the fan barrel. Fit the two logic-feed leads, then the four sensor leads and three prepared dial pigtails using the socket table below. Seat the keyed driver harness, connect its signal end to D6 and its power ends to the independent supply adapter. Join the prepared driver GND header to the second Uno power-header GND socket. Finally fit the fan red and black leads to OUT+ and OUT−.','Uno logic and fan power keep separate positive rails. The dedicated reference lead joins their grounds; each socket holds only its assigned lead.',[0,1,2,3,4,5,7]],
    ['Upload and check the thermostat','Connect I²C, upload the sketch and open Serial Monitor. With the fan supply on, set the dial above and below the measured temperature.','The fan follows the upper and lower thresholds and stays in its previous state between them.',[0,1,2,3,4,8]],
    ['Observe a fault and recovery','With both supplies disconnected, unplug the sensor and restart. Check the log and fan. Reconnect with power off and repeat the working test.','The fan output turns off and the controller reports that the sensor is unavailable.',[0,1,3,4]],
  ],
  wiring:[
    ['Uno 5 V','Breadboard column 1, row A','USB-fed logic clip; never connect it to fan-positive power'],
    ['Uno power-header GND · first socket after 5 V','Breadboard column 17, row F','Logic return for the sensor and target dial'],
    ['Breadboard 1B / 17G','SHT31 VIN / GND','Separate sockets on the same two logic clips'],
    ['Uno A4 / A5','SHT31 SDA / SCL','I²C data / clock; the sketch uses address 0x44'],
    ['Breadboard 1E / 17J','Dial high / low outer terminals','Prepared red / black dial pigtails; target reference'],
    ['Dial centre wiper','Uno A0','Prepared wiper lead; the sketch maps 0–1023 to 18–32 °C'],
    ['Uno D6','Keyed harness SIG lead → driver SIG','HIGH commands the fan driver on'],
    ['Independent 5 V adapter + / −','Keyed harness VIN / GND leads → driver VIN / GND','Fan supply; seat the barrel only after wiring and programming checks'],
    ['Prepared driver GND header','Uno power-header GND · second socket after 5 V','Dedicated shared-reference lead; do not share the first GND socket'],
    ['Driver OUT+ / OUT−','Fan red / black prepared leads','Press the correct lever, insert the stripped end, then release to clamp'],
    ['Computer USB-A','Uno USB-B through the data cable','Upload, logic power and 115200-baud serial log'],
  ],
  test:'Set the target about 1 °C below the measured temperature and confirm the fan turns on. Raise the target above the measured temperature and watch the fan turn off. Bring the target within 0.5 °C of the reading from both directions and check that its previous state holds. Test with the sensor unplugged before powering up. The fan should stay off.',
  demo:['Temperature and target band','Fan off','Fan on','No cooling airflow','Air moves across the model room'],
};
