import {gestureLocalLeads,gestureTethers} from './gesture-rover-rig-geometry';
/** Electrical assembly on the prepared, raised-wheel mechanical fixture.
 * Full chassis/motor fabrication is a separate pending release requirement. */
export interface GestureAssemblyStep {
 id:string; title:string; part:string; view:'rover'|'pad'|'whole'; offset:[number,number,number];
 instruction:string; why:string; check:string;
}
export const gestureAssemblySteps:GestureAssemblyStep[]=[
 {id:'uno',title:'Seat the Uno on its spacers',part:'gr-uno-placement',view:'rover',offset:[0,45,0],instruction:'Match all four prepared holes to the insulated supports. Lower the Uno vertically, with its USB socket facing the left side of the rover.',why:'The board underside stays above the chassis; screws must never substitute for insulated spacing.',check:'The PCB rests on all four supports, with no wire trapped beneath it.'},
 {id:'uno-screws',title:'Retain the Uno',part:'gr-uno-retainers',view:'rover',offset:[0,18,0],instruction:'Fit the four retaining screws through the aligned board holes. Tighten gently while keeping the spacers seated.',why:'A secured controller cannot slide into a wheel or strain the socket connections.',check:'The screw heads sit above the board; the board remains level on its spacers.'},
 {id:'driver',title:'Seat the motor driver',part:'gr-driver-placement',view:'rover',offset:[0,45,0],instruction:'Lower the TB6612 board onto its prepared insulated supports. Identify VM, VCC and GND before attaching any wire.',why:'VM is the separate motor supply. VCC powers logic; mixing these positives can damage the Uno.',check:'Every mounting hole aligns, and both header rows remain accessible.'},
 {id:'driver-screws',title:'Retain the driver board',part:'gr-driver-retainers',view:'rover',offset:[0,18,0],instruction:'Fit its retaining screws without bending the small board. Keep both supplies off throughout assembly.',why:'Motor vibration should not pull on the board or its jumpers.',check:'The board is supported at its mounting holes rather than resting on components.'},
 {id:'distribution',title:'Place the logic-power breadboard',part:'gr-distribution',view:'rover',offset:[0,30,0],instruction:'Place the second mini breadboard on the clear front-left chassis area. Identify the upper five-hole strip marked 5 V; the lower marked strip is unused.',why:'The Uno has one 5 V socket. Three different contacts on one connected strip accept the Uno feed, driver VCC lead and IMU VIN tether without stacking plugs.',check:'The board is fixed clear of both wheels and the USB bank. This strip is for logic 5 V only, never motor VM.'},
 {id:'imu',title:'Mount the tilt sensor',part:'gr-imu-placement',view:'pad',offset:[0,35,0],instruction:'Lower the MPU-6050 breakout onto the four nylon spacers. Read the printed X/Y arrows and keep the board orientation shown.',why:'The code interprets X/Z as pitch and Y/Z as roll. Rotating the board changes the commanded direction.',check:'The printed sensor axes match the pad labels; no metal touches the underside.'},
 {id:'imu-screws',title:'Retain the sensor',part:'gr-imu-retainers',view:'pad',offset:[0,15,0],instruction:'Add the four retaining heads with light pressure. Do not rotate or flex the sensor board.',why:'A moving board would change the level calibration even when the card is stationary.',check:'All four corners rest on their spacers.'},
 {id:'breadboard',title:'Place the switch breadboard',part:'gr-pad-board',view:'pad',offset:[0,35,0],instruction:'Place the mini breadboard on the card with its centre trench running beneath the switch position.',why:'Each five-hole strip is independent. The labels D2 and GND identify the chosen strips, not built-in power rails.',check:'The upper D2 strip and lower GND strip remain separate.'},
 {id:'enable',title:'Insert the hold-to-run switch',part:'gr-enable-switch',view:'pad',offset:[0,20,0],instruction:'Straddle the centre trench with the tactile switch. Insert all four legs into the shown holes; opposite contact pairs sit on opposite banks.',why:'Holding the cap connects D2 to ground. The Uno internal pull-up otherwise keeps D2 HIGH and the motors stopped.',check:'The cap is accessible and the two circuit sides are not joined by one breadboard strip.'},
 ...gestureLocalLeads.map(l=>({id:'wire-'+l.id,title:'Connect '+l.label,part:'gr-wire-'+l.id,view:l.space==='pad'?'pad' as const:'rover' as const,offset:[0,0,0] as [number,number,number],instruction:['vm','aa-return','a01','a02','b01','b02'].includes(l.id)?'Use the prepared motor/battery pigtail shown. Seat its driver connector straight onto the named contact; the soldered end is already attached. Both supplies stay off.':'Match the two named contacts shown. Seat the first end, then the second, without moving to the adjacent socket. Both supplies stay off.',why:l.why,check:l.label+'. Check the printed pin names, not wire colour alone.'})),
 {id:'clamps-open',title:'Open both tether clamps',part:'gr-clamps-open',view:'whole',offset:[0,0,0],instruction:'Remove the cap screws and lift both caps. Lay conductors into the open half-channels; fitted connectors do not pass through closed bores.',why:'The two-piece guides allow assembly of a pre-crimped tether without forcing or damaging its ends.',check:'Both caps are raised and all five lower channels are open.'},
 ...gestureTethers.map(l=>({id:'wire-'+l.id,title:'Route '+l.label,part:'gr-wire-'+l.id,view:'whole' as const,offset:[0,0,0] as [number,number,number],instruction:'Lay this loose conductor into its own open channel at each clamp. Keep the tabletop loop slack, then seat the pad end followed by the rover end at the named contacts. The VIN tether seats on the 5 V distribution strip; other tether leads seat on the Uno.',why:l.why,check:l.label+'. Both connectors are seated, with slack between the pad and rover.'})),
 {id:'clamps-close',title:'Replace both tether caps',part:'gr-clamps-close',view:'whole',offset:[0,0,0],instruction:'Lower both caps onto the seated conductors and replace their screws gently. Do not pinch the insulation. Keep the five individual channels aligned.',why:'Guides keep the tether away from moving wheels while the pad changes angle.',check:'Both caps are closed and the loop remains loose. Supply connection and operating checks are separate next steps.'},
];
export interface GestureAssemblyState {index:number;progress:number;running:boolean}
export const gestureAssemblyInitial=():GestureAssemblyState=>({index:0,progress:0,running:false});
export function gestureAssemblyStart(s:GestureAssemblyState):GestureAssemblyState{return s.progress<1?{...s,running:true}:s;}
export function gestureAssemblyAdvance(s:GestureAssemblyState,ms:number):GestureAssemblyState {
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Assembly time must be finite and non-negative');
 if(!s.running)return s;const progress=Math.min(1,s.progress+ms/1600);return{...s,progress,running:progress<1};
}
export function gestureAssemblyNext(s:GestureAssemblyState):GestureAssemblyState{return s.progress===1&&s.index<gestureAssemblySteps.length-1?{index:s.index+1,progress:0,running:false}:s;}
export function gestureAssemblyPartProgress(s:GestureAssemblyState|null,id:string):number {
 if(!s)return 1;const i=gestureAssemblySteps.findIndex(step=>step.part===id);return i<0||i<s.index?1:i>s.index?0:s.progress;
}

const smooth=(p:number)=>{const t=Math.max(0,Math.min(1,p));return t*t*(3-2*t);};
/** Prepared solder tails remain fixed; only removable plugs insert. */
export function gestureAssemblyWirePose(state:GestureAssemblyState|null,id:string,fromFixed=false,toFixed=false,tether=false){
 const p=gestureAssemblyPartProgress(state,id),start=tether?.35:0,span=1-start;
 return{fromLift:fromFixed?0:18*(1-smooth((p-start)/(span/2))),toLift:toFixed?0:18*(1-smooth((p-start-span/2)/(span/2))),guideLift:tether?10*(1-smooth(p/.35)):0};
}
export function gestureAssemblyClampLift(s:GestureAssemblyState|null):number|null{
 if(!s)return null;const open=gestureAssemblySteps.findIndex(x=>x.id==='clamps-open'),close=gestureAssemblySteps.findIndex(x=>x.id==='clamps-close');
 return 18*(s.index<open?0:s.index===open?smooth(s.progress):s.index<close?1:s.index===close?1-smooth(s.progress):0);
}
