/** Electrical assembly on the prepared, raised-wheel mechanical fixture.
 * Full chassis/motor fabrication is a separate pending release requirement. */
export interface GestureAssemblyStep {
 id:string; title:string; part:string; view:'rover'|'pad'; offset:[number,number,number];
 instruction:string; why:string; check:string;
}
export const gestureAssemblySteps:GestureAssemblyStep[]=[
 {id:'uno',title:'Seat the Uno on its spacers',part:'gr-uno-placement',view:'rover',offset:[0,45,0],instruction:'Match all four prepared holes to the insulated supports. Lower the Uno vertically, with its USB socket facing the left side of the rover.',why:'The board underside stays above the chassis; screws must never substitute for insulated spacing.',check:'The PCB rests on all four supports, with no wire trapped beneath it.'},
 {id:'uno-screws',title:'Retain the Uno',part:'gr-uno-retainers',view:'rover',offset:[0,18,0],instruction:'Fit the four retaining screws through the aligned board holes. Tighten gently while keeping the spacers seated.',why:'A secured controller cannot slide into a wheel or strain the socket connections.',check:'The screw heads sit above the board; the board remains level on its spacers.'},
 {id:'driver',title:'Seat the motor driver',part:'gr-driver-placement',view:'rover',offset:[0,45,0],instruction:'Lower the TB6612 board onto its prepared insulated supports. Identify VM, VCC and GND before attaching any wire.',why:'VM is the separate motor supply. VCC powers logic; mixing these positives can damage the Uno.',check:'Every mounting hole aligns, and both header rows remain accessible.'},
 {id:'driver-screws',title:'Retain the driver board',part:'gr-driver-retainers',view:'rover',offset:[0,18,0],instruction:'Fit its retaining screws without bending the small board. Keep both supplies off throughout assembly.',why:'Motor vibration should not pull on the board or its jumpers.',check:'The board is supported at its mounting holes rather than resting on components.'},
 {id:'imu',title:'Mount the tilt sensor',part:'gr-imu-placement',view:'pad',offset:[0,35,0],instruction:'Lower the MPU-6050 breakout onto the four nylon spacers. Read the printed X/Y arrows and keep the board orientation shown.',why:'The code interprets X/Z as pitch and Y/Z as roll. Rotating the board changes the commanded direction.',check:'The printed sensor axes match the pad labels; no metal touches the underside.'},
 {id:'imu-screws',title:'Retain the sensor',part:'gr-imu-retainers',view:'pad',offset:[0,15,0],instruction:'Add the four retaining heads with light pressure. Do not rotate or flex the sensor board.',why:'A moving board would change the level calibration even when the card is stationary.',check:'All four corners rest on their spacers.'},
 {id:'breadboard',title:'Place the switch breadboard',part:'gr-pad-board',view:'pad',offset:[0,35,0],instruction:'Place the mini breadboard on the card with its centre trench running beneath the switch position.',why:'Each five-hole strip is independent. The labels D2 and GND identify the chosen strips, not built-in power rails.',check:'The upper D2 strip and lower GND strip remain separate.'},
 {id:'enable',title:'Insert the hold-to-run switch',part:'gr-enable-switch',view:'pad',offset:[0,20,0],instruction:'Straddle the centre trench with the tactile switch. Insert all four legs into the shown holes; opposite contact pairs sit on opposite banks.',why:'Holding the cap connects D2 to ground. The Uno internal pull-up otherwise keeps D2 HIGH and the motors stopped.',check:'The cap is accessible and the two circuit sides are not joined by one breadboard strip.'},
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
