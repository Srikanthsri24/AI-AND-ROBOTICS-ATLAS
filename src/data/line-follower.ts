import{lineGuideWiring}from'./line-guide-wiring';
import type { Build } from './guided-projects';
export const lineBaseSpeed=92;
export const lineGain=74;
export const lineThreshold=.22;

export const lineFollower:Build={
  id:'directory-77',title:'Autonomous Line-Following Robot',
  outcome:'Build a rover that uses three downward-facing reflectance sensors to follow black tape. Calibrate it on light and dark surfaces, then see how it steers through a bend and stops when the line is lost.',
  parts:[
    ['Arduino Uno R3','1','Stores per-channel reference readings and commands the wheels.'],
    ['Pololu QTR-MD-03A analog reflectance array','1','Reads three points across the track. Choose the analog A variant. Set the lowest optical package faces 5 mm above the track, rather than measuring from the top of the PCB.'],
    ['Adafruit TB6612FNG motor-driver carrier','1','Use the source-layout carrier shown in the workshop, with its prepared headers, separate VCC/VM supplies and STBY pull-up. Other breakout layouts need their own pin check.'],
    ['Matched 6 V gearmotors with 65 mm wheels','2','The kit uses two geared drives and 65 mm wheels. Select matching physical motors within the driver current rating; check forward polarity with both wheels raised.'],
    ['Chassis and caster','1 set','Provides space for an insulated forward sensor mount and both power sources.'],
    ['Switched 4×AA holder with four cells','1 set','Supplies nominal 6 V motor power through VM and GND1. The prepared holder leads and accessible switch are separate from USB logic power.'],
    ['Momentary tactile start button','1','Starts or stops tracking. Press again after repositioning on the line if the signal is lost.'],
    ['170-contact mini breadboard and 23 prepared leads','1 set','The kit has 40 removable connector ends and six teacher-prepared motor/battery joints. Each five-hole tie is separate; there are no long power rails. Secure leads clear of the wheels.'],
    ['5 V USB bank and USB-A to USB-B data cable','1 set','The workshop uses an upward-exit USB-B plug. Connect the cable to a computer for upload and serial calibration, then to the bank for untethered runs. The bank cannot upload code.'],
    ['Matte track card and black tape','1 set','Build a smooth black line on light card, plus broad light and dark swatches that cover all three sensors for calibration.'],
  ],
  assembly:[
    ['Make a high-contrast test track','Lay matte black tape about 15 mm wide on flat, matte light card. Begin with a straight lead-in and gentle curves. Prepare larger white and black swatches for the whole sensor array.','The three sensors can see light–dark contrast without glare or sharp background markings.',[1,9]],
    ['Mount the three-sensor array','Fit the array on the forward nose posts. Aim all three optical packages down and measure the 5 mm gap from their lowest faces to the track. Identify left and right as seen looking forward from the rover.','The sensor bar stays parallel to the floor across the full width.',[1,3,4]],
    ['Wire the driver and calibration controls','Disconnect the batteries and USB before wiring. Use the 23-connection table below. Distribute logic 5 V through A1/B1/C1 on the mini breadboard, with separate Uno ground leads for the sensor, driver reference and Start switch. Return AA motor current directly to driver GND1; Uno ground joins GND2. Fit the four switch legs at E11/E13/F11/F13, across the centre gap. Connect OUT1, OUT3 and OUT5 to A0, A1 and A2 respectively, with optical channels 1, 3 and 5 mounted left-to-right. Leave CTRL unconnected for the default enabled emitters; the auxiliary OUT2/OUT4 pads are not channels on this board.','With motor power off, the Uno can read all three channels.',[0,1,2,5,6,7,8]],
    ['Capture light and dark references','Keep the AA holder OFF. Connect the USB data cable to a computer, select Uno in Arduino IDE and upload the supplied Arduino C++ sketch. Place every sensor over the light swatch and send W at 115200 baud. Then place every sensor over the dark swatch and send B.','The log confirms that all three contrasts passed and stores the calibration in EEPROM.',[0,1,6,9]],
    ['Check steering and line loss','With both wheels raised, place the line under each side in turn. Verify the wheel nearer the line slows. Then run on the tray, remove a short section of tape and confirm the rover stops. Reposition and press Start to resume.','Both wheels drive on a centered line. Losing the line disables drive until a fresh Start press.',[0,1,2,3,4,6,8,9]],
  ],
  wiring:lineGuideWiring,
  test:'Capture both swatches and confirm calibration survives a restart. Run on a gentle curve and verify the slower wheel is toward the stronger side reading. Remove a segment of tape and confirm the motor driver goes into standby. Place the array back on a visible line and press Start to resume.',
  demo:['Three analog channels','Line lost','Following','Drive stops','Wheel speeds change with line position'],
};

export type LinePose={x:number;z:number;heading:number};
export const lineStart:LinePose={x:-2.41,z:0,heading:0};
export const trackEnd=2.35;
export const trackZ=(x:number,curve:boolean)=>curve?.36*Math.sin((x+.75)*1.45)*Math.min(1,Math.max(0,(x+2.15)*1.3)):0;
export const trackGap=(x:number)=>x>.43&&x<.95;
export function lineSamples(pose:LinePose,curve:boolean,gap:boolean){
  return [-.135,0,.135].map(offset=>{
    const x=pose.x+.39*Math.cos(pose.heading)-offset*Math.sin(pose.heading);
    const z=pose.z+.39*Math.sin(pose.heading)+offset*Math.cos(pose.heading);
    return gap&&trackGap(x)?0:Math.exp(-((z-trackZ(x,curve))**2)/.0104);
  });
}
export function lineStep(pose:LinePose,curve:boolean,gap:boolean){
  const samples=lineSamples(pose,curve,gap);
  if(Math.max(...samples)<lineThreshold)return {pose,state:'lost' as const,wheels:[0,0]};
  const [left,center,right]=samples;
  const correction=lineGain*(right-left)/(left+center+right);
  const angle=pose.heading+correction*.00147;
  const x=Math.min(trackEnd,pose.x+.032*Math.cos(angle));
  const z=pose.z+.032*Math.sin(angle);
  return {pose:{x,z,heading:angle},state:x>=trackEnd?'complete' as const:'running' as const,
    wheels:x>=trackEnd?[0,0]:[Math.round(lineBaseSpeed+correction),Math.round(lineBaseSpeed-correction)]};
}
