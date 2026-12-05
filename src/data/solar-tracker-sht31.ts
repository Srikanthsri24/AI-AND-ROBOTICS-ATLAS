import raw from './solar-tracker-sht31-layout.json';
export const trackerShtLayout = raw;
export type TrackerShtPoint = [number, number, number];
export const trackerShtPoint = (x: number, y: number, height = .8): TrackerShtPoint => [x - 12.7, height, 8.89 - y];
export const trackerShtAngle = (rotation?: string) => Number(rotation?.match(/-?[\d.]+/)?.[0] ?? 0) * Math.PI / 180;
export const trackerShtPads = raw.elements.flatMap(e => e.footprint.pad.map(p => {
  const a = trackerShtAngle('rot' in e ? e.rot : undefined);
  return { element: e.name, pad: p.name, x: e.x + p.x * Math.cos(a) - p.y * Math.sin(a),
    y: e.y + p.x * Math.sin(a) + p.y * Math.cos(a), drill: p.drill, diameter: p.diameter };
}));
const headerMeaning: Record<string, [string, string]> = {
  VCC: ['VIN · logic supply', 'Connect Uno 5 V to VIN. This supplies the sensor and its pullups; it is separate from the external servo rail.'],
  GND: ['GND · common return', 'Connect to Uno GND. The sensor and Uno need the same reference for SDA and SCL.'],
  SCL: ['SCL · I²C clock', 'Connect to Uno A5. The Uno clocks each weather transaction; this pin does not steer a servo.'],
  SDA: ['SDA · I²C data', 'Connect to Uno A4. Temperature and humidity travel over this shared bidirectional bus.'],
  ADDR: ['ADDR · address select', 'The prepared kit leaves the address at 0x44. The sketch initializes only that address; 0x45 is not automatically discovered.'],
  '!RESET': ['RST · optional sensor reset', 'The sensor has a reset pullup. This guide leaves the optional reset header unconnected; it is not a servo control.'],
  ALERT: ['ALRT · optional threshold output', 'The sensor can signal configured limits. This sketch polls measurements instead, so this header is unconnected.'],
};
export const trackerShtParts = [
  {id:'tracker-sht-pcb',name:'Thermally slotted PCB',why:'Supports the sensor and copper connections. The real U-shaped opening reduces heat conducted toward the sensing island; mount this board on the fixed base away from the lamp and motors.'},
  {id:'tracker-sht-tracks',name:'Source-routed copper',why:'These source-layout traces join the supply, I²C bus and supporting components. Top and bottom tracks retain their actual XY paths.'},
  {id:'tracker-sht-mounts',name:'Plated mounting holes',why:'The two upper plated holes support fixed-base mounting. The two lower unplated holes also remain open; keep fixings and wire strain away from the sensing island.'},
  ...Object.entries(raw.header).map(([pad,net])=>({id:'tracker-sht-header-'+pad,name:headerMeaning[net][0],why:headerMeaning[net][1]})),
  ...([
    ['C5','10 µF supply capacitor','Buffers the local supply between VIN and GND. It does not replace the separate servo power supply.'],
    ['C6','0.1 µF bypass capacitor','Provides a short local high-frequency return near the sensor supply pins.'],
    ['R5','10 kΩ resistor network','Provides the source-board pullups and address/reset defaults. SDA and SCL share the Uno bus; the weather readings do not control tracking direction.'],
    ['R1','Power LED resistor','Limits the current through D1 from VIN. It is separate from the four light-sensor divider resistors.'],
    ['D1','Green power LED','Shows local sensor supply presence. Illumination alone cannot prove the I²C leads or sensor read are working.'],
    ['U2','SHT31 sensing package','Measures local air temperature and relative humidity. SDA/SCL carry its readings to the Uno; the four CdS sensors provide steering.'],
    ['CONN3','Right STEMMA QT socket','Four real contact lanes carry GND, VIN, SDA and SCL. This guide uses the header instead, leaving this socket available.'],
    ['CONN4','Left STEMMA QT socket','Parallels the same I²C and supply nets as the right socket. It is not an independent weather sensor.'],
    ['SJ1','Underside address jumper','An open source-board jumper leaves ADDR low via its resistor network for 0x44. Closing it changes the address and requires a corresponding sketch change.'],
  ] as const).map(([key,name,why])=>({id:'tracker-sht-'+key,name,why})),
  {id:'tracker-sht-filter',name:'Porous sensing filter',why:'The exposed filter admits air while protecting the sensing area. Do not cover it with tape or use the module as a waterproof probe.'},
];
