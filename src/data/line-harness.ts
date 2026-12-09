import {Curve,CurvePath,Vector3} from 'three';
import {lineReferenceLeads} from './line-workshop-circuit';
import {lineHarnessPort} from './line-harness-ports';
import {mimicCableCurve} from './mimic-cable-curve';
import routing from './line-harness-routing.json';
type P=[number,number,number];
const descriptions:Record<string,[string,string,string]>={
 'logic-feed':['Uno 5 V → distribution tie','#c65868','Feeds the five-contact A–E tie in column 1. Sensor and driver logic use different holes on this same tie; motor VM remains separate.'],
 'sensor-vcc':['5 V tie → sensor VCC','#d36876','Supplies the three reflectance channels from hole B1. It does not use a second plug in the already occupied Uno 5 V socket.'],
 'driver-vcc':['5 V tie → driver VCC','#ca6670','Supplies the H-bridge logic from C1. Its motor-energy supply is the separate switched VM lead.'],
 'sensor-gnd':['Uno ground → sensor GND','#425167','Completes the reflectance circuit and establishes the ADC reference. An open return cannot be replaced by made-up zero readings.'],
 'left-reading':['OUT1 → Uno A0','#c3a449','Carries the actual left reflectance reading. The firmware averages twelve conversions after discarding the first.'],
 'centre-reading':['OUT3 → Uno A1','#3f9d9d','Carries the middle reflectance reading. The auxiliary OUT2/OUT4 pads on this shared PCB are unpopulated.'],
 'right-reading':['OUT5 → Uno A2','#9268bf','Carries the right reflectance reading. Its imbalance with A0 changes the two motor commands.'],
 'driver-reference':['Uno ground → driver GND2','#526174','Provides the logic reference. Motor-pack return enters GND1 directly instead of flowing through the breadboard.'],
 'left-pwm':['Uno D3 → PWMA','#d08947','Sets left-wheel duty on driver channel A. Direction and STBY must also be valid.'],
 'right-pwm':['Uno D5 → PWMB','#9b75c9','Sets right-wheel duty independently on channel B. Slowing one wheel steers the rover.'],
 'left-direction-1':['Uno D4 → AIN1','#5c9e81','The first left-bridge direction input is HIGH after the sketch setup. Its paired AIN2 input is LOW.'],
 'left-direction-2':['Uno D7 → AIN2','#5c91bc','Provides the other half of the left-wheel direction command. This logic wire carries no motor current.'],
 'right-direction-1':['Uno D8 → BIN1','#b7bfcf','The first right-bridge direction input pairs with BIN2. Verify forward wheel polarity with the physical wheels raised.'],
 'right-direction-2':['Uno D11 → BIN2','#c9b153','Completes the right-wheel direction pair. It is separate from the D5 speed command.'],
 'standby':['Uno D12 → STBY','#b9648f','Pulls STBY LOW to disable both bridges on Stop or lost line. This carrier has a 10 kΩ pull-up; an unwired STBY is not safely LOW.'],
 'start-input':['Uno D2 → switch tie C11','#388c94','Reads the active-low Start contact through one same-side switch pair. INPUT_PULLUP holds the released input HIGH.'],
 'start-return':['Uno ground → switch tie H11','#485667','Completes the other switch pair to ground. Pressing the plunger joins the two banks; the sketch debounces a fresh edge for 35 ms.'],
 'left-motor-1':['A01 → left motor positive','#b6545d','A teacher-prepared motor-tab joint ends in a removable driver socket. This is a switched H-bridge output, not permanent 5 V.'],
 'left-motor-2':['A02 → left motor return','#48515d','Completes the left motor pair. Both outputs reverse relative polarity when the commanded direction reverses.'],
 'right-motor-1':['B01 → right motor positive','#c97145','The right motor has its own prepared tab lead and driver output. The physical forward-polarity check remains important.'],
 'right-motor-2':['B02 → right motor return','#60687b','Completes the right motor circuit without entering the logic breadboard.'],
 'wheel-positive':['Switched AA positive → VM','#bd5860','Carries the separate nominal 6 V wheel supply to VM. Keep the pack OFF while fitting; never join VM to the Uno 5 V tie.'],
 'wheel-return':['AA negative → driver GND1','#3a4559','Returns wheel current directly to the driver. Its separate GND2 lead establishes the Uno reference.'],
};
export const lineHarnessWires=lineReferenceLeads.map((wire,index)=>{const detail=descriptions[wire.id];if(!detail)throw new Error('Missing harness explanation '+wire.id);return{...wire,index,label:detail[0],color:detail[1],why:detail[2],nodes:[wire.from,wire.to]as[string,string],radius:.45};});
export type LineHarnessFit=Record<string,[number,number]>;
export const lineHarnessFitInitial=():LineHarnessFit=>Object.fromEntries(lineHarnessWires.map(w=>[w.id,w.nodes.map(node=>lineHarnessPort(node).family==='prepared'?0:12)as[number,number]]));
export const lineHarnessProfiles=routing.profiles.map(p=>({...p}));
class Arch extends Curve<Vector3>{
 readonly points:Vector3[];
 constructor(a:Vector3,b:Vector3,height:number,side:number){super();this.arcLengthDivisions=512;const normal=new Vector3(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(side);this.points=[a,a.clone().add(new Vector3(0,height*.55,0)),a.clone().lerp(b,.3).add(normal).add(new Vector3(0,height,0)),a.clone().lerp(b,.7).add(normal).add(new Vector3(0,height,0)),b.clone().add(new Vector3(0,height*.55,0)),b];}
 override getPoint(t:number,out=new Vector3()){const u=1-t,weights=[u**5,5*u**4*t,10*u**3*t*t,10*u*u*t**3,5*u*t**4,t**5];out.set(0,0,0);for(let i=0;i<6;i++)out.addScaledVector(this.points[i],weights[i]);return out;}
}
class Reverse extends Curve<Vector3>{constructor(readonly source:Curve<Vector3>){super();this.arcLengthDivisions=512;}override getPoint(t:number,out=new Vector3()){return this.source.getPoint(1-t,out);}override getTangent(t:number,out=new Vector3()){return this.source.getTangent(1-t,out).negate();}}
function leadOut(node:string,withdrawal:number,level:number){const p=lineHarnessPort(node,withdrawal),start:[number,number,number]=[...p.jacket];let points:P[];
 if(p.location==='driver'&&['A01','A02','GND1','GND2','B01','B02'].includes(node.slice(7))){points=[start,[start[0],68,start[2]],[start[0],68,start[2]+8],[start[0],level,start[2]+8]];}
 else if(p.location==='motor'){const z=start[2]-3;points=[start,[start[0],start[1],z],[start[0],45,z],[start[0],45,-47.5],[start[0],level,-47.5]];}
 else if(p.location==='pack'){const z=start[2]+3;points=[start,[start[0],start[1],z],[start[0],level,z]];}
 else points=[start,[start[0],Math.max(level,start[1]+2),start[2]]];
 return{path:mimicCableCurve(points,2),last:new Vector3(...points.at(-1)!),port:p};
}
export function lineHarnessAuthoredPath(index:number,fit:readonly[number,number],height:number){const wire=lineHarnessWires[index],profile=lineHarnessProfiles[index];if(!wire||!profile)throw new RangeError('Unknown harness wire.');const a=leadOut(wire.nodes[0],fit[0],profile.level),b=leadOut(wire.nodes[1],fit[1],profile.level),p=new CurvePath<Vector3>();p.add(a.path);p.add(new Arch(a.last,b.last,height,profile.side));p.add(new Reverse(b.path));const tangent=p.getTangent.bind(p);p.getTangent=(t:number,out=new Vector3())=>t<=0?out.set(...a.port.axis):t>=1?out.set(...b.port.axis).negate():tangent(t,out);return p;}
/** Authored cut-and-crimp jacket lengths, rounded up to 5 mm. The intact sensor
 * bench is a different lower-controller layout; its 200 mm arches are not reused
 * as if they already cleared this robot's mounting, drive and power hardware. */
export const lineHarnessLengths=lineHarnessWires.map((_,i)=>Math.ceil(lineHarnessAuthoredPath(i,[0,0],lineHarnessProfiles[i].height).getLength()/5)*5);
export function lineHarnessCurve(index:number,fit:readonly[number,number]){if(!lineHarnessWires[index]||!Array.isArray(fit)||fit.length!==2)throw new RangeError('Unknown wire or fitting pose.');let low=0,high=240;const target=lineHarnessLengths[index];if(lineHarnessAuthoredPath(index,fit,0).getLength()>target)throw new RangeError('The prepared wire cannot span this pose.');for(let i=0;i<25;i++){const middle=(low+high)/2;if(lineHarnessAuthoredPath(index,fit,middle).getLength()<target)low=middle;else high=middle;}return lineHarnessAuthoredPath(index,fit,(low+high)/2);}
