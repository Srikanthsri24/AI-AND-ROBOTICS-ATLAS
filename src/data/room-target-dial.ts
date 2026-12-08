import {Path,Shape} from 'three';
import {roomThermostatTarget} from './room-thermostat-controller';
/** Authored nominal panel-mount 10 kΩ linear potentiometer and teaching bracket.
 * Dimensions are a fitting envelope, not a manufacturer drawing or calibration. */
export const roomDialOrigin=[-80,25,100] as const;
export const roomDialSpec={bodyRadius:8,bodyBack:-8.8,flangeBack:-1,bushingRadius:3.5,bushingBore:3.1,bushingFront:8,panelBack:0,panelFront:2,washerFront:2.6,nutFront:5,shaftRadius:3,shaftFlat:2.2,shaftBack:-1,shaftFront:19,knobBack:12,socketFront:20,knobFront:24,socketRadius:3.06,socketFlat:2.26} as const;
export function roomDialAngle(adc:number){roomThermostatTarget(adc);return (225-270*adc/1023)*Math.PI/180;}
export function roomDialScaleAngle(temperature:number){if(!Number.isFinite(temperature)||temperature<18||temperature>32)throw new RangeError('Scale must be 18–32 °C');return(225-270*(temperature-18)/14)*Math.PI/180;}
export function roomDialReading(adc:number){return{adc,fraction:adc/1023,target:roomThermostatTarget(adc),angle:roomDialAngle(adc)};}
export function roomDialDProfile(radius:number,flat:number){if(!(radius>0&&flat>0&&flat<radius))throw new RangeError('Invalid D profile');const s=new Shape(),a=Math.acos(flat/radius),y=Math.sqrt(radius*radius-flat*flat);s.moveTo(flat,-y);s.lineTo(flat,y);s.absarc(0,0,radius,a,Math.PI*2-a,false);s.closePath();return s;}
export function roomDialAnnulus(outer:number,inner:number){const s=new Shape();s.absarc(0,0,outer,0,Math.PI*2,false);const h=new Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);return s;}
export function roomDialPanel(){const s=new Shape();s.moveTo(-21,-23);s.lineTo(21,-23);s.lineTo(21,19);s.lineTo(-21,19);s.closePath();for(const[x,y,r]of[[0,0,3.6],[5.8,-5.8,.9]]){const h=new Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);}return s;}
export const roomDialParts=[
 ['room-dial-bracket','Target dial bracket','The one-piece teaching bracket stands on the bench. Its real centre bore clears the threaded bushing; the smaller hole locates the anti-rotation tang. A front scale shows the target range.'],
 ['room-dial-can','Potentiometer metal can','The stationary metal can encloses the factory resistance element. Its front flange bears against the rear of the bracket; the locating tang prevents the whole body turning with the knob.'],
 ['room-dial-insulator','Rear terminal insulator','The rear insulating disk keeps the three electrical terminals separate from the metal casing. Do not use the casing as the intended signal-return connection.'],
 ['room-dial-bushing','Threaded mounting bushing','This hollow stationary bushing passes through the bracket. The washer and nut clamp it; the D-shaped shaft rotates in its central bore. Fine thread geometry is not simulated.'],
 ['room-dial-shaft','D-shaped rotating shaft','The shaft turns the factory wiper inside the potentiometer. Its flat matches the actual D-shaped knob socket, so the pointer and shaft share the same angle without slipping in this model.'],
 ['room-dial-washer','Panel washer','The open washer bears on the bracket front and spreads the nut load. Its centre clears the bushing. The knob sits ahead of the mounting hardware rather than intersecting it.'],
 ['room-dial-nut','Panel retaining nut','This hollow hexagonal nut bears on the washer and retains the stationary bushing. The knob turns the shaft, not this nut. Nominal thread engagement and torque are not simulated.'],
 ['room-dial-knob','Knurled target knob','The grip ribs make the knob easier to turn. Its actual D-shaped blind socket receives the shaft with radial clearance and a small end gap; the front cap stays solid.'],
 ['room-dial-pointer','Target pointer mark','This contrasting mark turns with the knob. Read it against the fixed 18–32 °C scale. The integer ADC sample makes the actual sketch target slightly quantized between printed numbers.'],
 ['room-dial-scale','Fixed target scale','This printed scale stays on the bracket while the knob moves clockwise from 18 to 32 °C. It represents the supplied sketch mapping, not a factory calibrated temperature dial.'],
 ['room-dial-low','Low terminal · Uno GND','Connect this outer terminal to the Uno logic ground. Together with the high terminal it defines the divider endpoints; the metal casing is not a substitute for this connection.'],
 ['room-dial-wiper','Wiper terminal · Uno A0','Connect the centre wiper terminal to Uno A0. Turning the shaft changes its fraction of the logic supply, and the sketch maps the 10-bit ADC sample to an 18–32 °C target.'],
 ['room-dial-high','High terminal · Uno 5 V','Connect this outer terminal to the Uno USB-fed 5 V logic rail. Keep it separate from the independent fan-positive supply. The circuit uses this rail and Uno ground as its divider reference.'],
] as const;
