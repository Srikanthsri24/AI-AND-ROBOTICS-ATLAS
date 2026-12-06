import {unoR3HeaderPoint} from './bluetooth-car-layout';
import {mimicDigitGeometry,mimicServoX,type MimicPoint} from './mimic-hand-mechanics';
import uno from './uno-r3-board-layout.json';
import {mimicFlex,mimicFlexAnchor} from './mimic-flex-sensor';

/** Millimetres; endpoints are shared by the physical models and wires. */
export const mimicUnoAt:MimicPoint=[-150,10,130];
export const mimicServoPins=[3,5,6,9,10] as const;
export const mimicBreadboardZ=60;
export const mimicDividerX=(i:number)=>-140+i*15.24;
export const mimicJunction=(i:number,z=5):MimicPoint=>[mimicDividerX(i),17,mimicBreadboardZ+z];
export const mimicRail=(i:number,positive:boolean):MimicPoint=>[mimicDividerX(i),17,mimicBreadboardZ+(positive?-10:25)];
export const mimicUnoSocket=(name:string):MimicPoint=>unoR3HeaderPoint(name).map((v,i)=>v*50+mimicUnoAt[i]) as MimicPoint;
export function mimicFlexContact(i:number,ground=false):MimicPoint {
 const d=mimicDigitGeometry[i],x=(ground?1:-1)*mimicFlex.pitch/2,z=mimicFlexAnchor(i)+mimicFlex.lead-.5,c=Math.cos(d.yaw),s=Math.sin(d.yaw);
 return[-160+d.at[0]+x*c+z*s,128.5,-45+d.at[2]-x*s+z*c];
}
export const mimicServoContact=(i:number,kind:'signal'|'power'|'ground'):MimicPoint=>[mimicServoX(i)+({signal:3,power:0,ground:-3})[kind],24,187];
export const mimicBusTerminal=(i:number,positive:boolean):MimicPoint=>[87+i*29,16,positive?222:205];
export const mimicBusContact=(i:number,positive:boolean,side:'front'|'rear'='front'):MimicPoint=>[87+i*29,15.5,(positive?222:205)+(side==='front'?-4.6:4.6)];
export const mimicSupplyContact=(positive:boolean):MimicPoint=>[positive?250:270,19,168];
export const mimicButtonContacts={signal:[-213,14.5,188] as MimicPoint,ground:[-197,14.5,188] as MimicPoint};
const usbElement=uno.elements.find(e=>e.name==='X2')!;
/** Matches the exposed opening of the displayed Uno USB-B receptacle. */
export const mimicUsbBFace:MimicPoint=[mimicUnoAt[0]+Number(usbElement.x)-34.29-8,mimicUnoAt[1]+.8+5.5,mimicUnoAt[2]+26.67-Number(usbElement.y)];
export const mimicUsbRoute:MimicPoint[]=[[-211,mimicUsbBFace[1],mimicUsbBFace[2]],[-224,16.3,118.57],[-239,10,133],[-225,10,155],[-225,15,175],[-234,15,175]];
export type MimicWire={id:string;label:string;why:string;net:string;color:string;radius:number;points:MimicPoint[]};
const between=(a:MimicPoint,b:MimicPoint,y:number,z:number):MimicPoint[]=>{
 const points:MimicPoint[]=[a,[a[0],y,a[2]],[a[0],y,z],[b[0],y,z],[b[0],y,b[2]],b];
 return points.filter((p,i)=>!i||p.some((v,k)=>v!==points[i-1][k]));
};
export const mimicWires:MimicWire[]=[];
function wire(id:string,label:string,why:string,net:string,color:string,a:MimicPoint,b:MimicPoint,y:number,z:number,radius=.65){
 let points=between(a,b,y,z);
 if(id.startsWith('servo-signal-')){
  const i=Number(id.at(-1)),top=32+i*2,lane=95-i*2,side=mimicServoX(i)+(i===4?-19:19),back=i===4?196:194;
  points=[a,[a[0],top,a[2]],[a[0],top,lane],[a[0],y,lane],[side,y,lane],[side,y,back],[side,26+i*2,back],[b[0],26+i*2,back],[b[0],b[1],back],b];
 }
 if(id.startsWith('servo-power-')||id.startsWith('servo-ground-'))points=[a,[a[0],a[1],a[2]-3],[a[0],y,a[2]-3],[a[0],y,z],[b[0],y,z],[b[0],b[1],z],b];
 if(id==='common-ground')points=[a,[a[0],35,a[2]],[a[0],35,172],[245,35,172],[245,20,172],[245,20,196],[b[0],20,196],[b[0],20,b[2]],b];
 if(id==='supply-five'||id==='supply-ground')points=[a,[a[0],a[1],172],[a[0],23,172],[a[0],23,z],[b[0],23,z],[b[0],23,b[2]+3],[b[0],b[1],b[2]+3],b];
 points=points.filter((p,i)=>!i||p.some((v,k)=>v!==points[i-1][k]));
 mimicWires.push({id:'mimic-wire-'+id,label,why,net,color,radius,points});
}
for(let i=0;i<5;i++){
 const digit=mimicDigitGeometry[i].name,pin=mimicServoPins[i];
 wire('flex-'+i,digit+' flex → divider',`This lead joins the ${digit.toLowerCase()} flex strip to its 10 kΩ divider junction. The same connected five-hole strip feeds Uno A${i}; it carries a sensor voltage, not servo power.`,'A'+i,'#d9bc70',mimicFlexContact(i),mimicJunction(i,7.54),132+i*1.5,36+i*3);
 wire('flex-ground-'+i,digit+' flex → logic ground','The second flex lead returns to the ground rail. Together with the 10 kΩ pull-up it makes a variable voltage divider; bending raises resistance and the ADC reading.','GND','#687480',mimicFlexContact(i,true),mimicRail(i,false),131+i*1.5,55+i*3);
 wire('adc-'+i,'Divider → Uno A'+i,`A${i} reads only the ${digit.toLowerCase()} junction. The sketch discards one reading and averages the next four. The adjacent divider channels are electrically separate.`,'A'+i,'#bb9ad7',mimicJunction(i,15.16),mimicUnoSocket('A'+i),26+i*2,75+i*3);
 wire('servo-signal-'+i,'Uno D'+pin+' → '+digit+' signal',`D${pin} controls this servo independently. The supplied sketch commands 90°–115° after all five flex channels pass open/curl calibration.`,'D'+pin,'#d0a953',mimicUnoSocket('D'+pin),mimicServoContact(i,'signal'),14+i*1.5,100+i*3);
 wire('servo-power-'+i,'Servo +5 V → '+digit,`This red lead runs from the separate regulated supply through the positive distribution block to the ${digit.toLowerCase()} servo. It must not draw motor current through the Uno or sensor breadboard.`,'SERVO_5V','#cf6868',mimicBusContact(i,true),mimicServoContact(i,'power'),20+i*.5,196+i*1.2,.9);
 wire('servo-ground-'+i,'Servo ground → '+digit,'The return lead runs to the rated ground distribution block. All five servos and the Uno share this reference, but their positive supplies remain separate.','GND','#565e6e',mimicBusContact(i,false),mimicServoContact(i,'ground'),19+i*.5,192+i*1.2,.9);
}
wire('logic-five','Uno 5 V → sensor rail','USB supplies the Uno and the five low-current sensor dividers. The independent servo positive rail is never connected to this rail.','LOGIC_5V','#ca6b76',mimicUnoSocket('5V'),mimicRail(-1,true),25,91);
wire('logic-ground','Uno GND → sensor rail','This connection provides the reference for all five ADC voltage dividers and the calibration input.','GND','#687480',mimicUnoSocket('GND-P1'),mimicRail(-1,false),23,94);
wire('common-ground','Uno GND → servo ground block','A common ground lets each servo interpret the Uno signal. Only ground is shared between the USB logic supply and the independent regulated servo supply.','GND','#687480',mimicUnoSocket('GND-P2'),mimicBusContact(5,false),10,151,.9);
wire('supply-five','Regulated +5 V → positive block','Use a current-limited regulated 5 V source sized for the combined stall-current specification of the five chosen servos, with suitable wiring, connectors and protection. This block carries actuator current.','SERVO_5V','#cf6868',mimicSupplyContact(true),mimicBusContact(5,true,'rear'),23,233,1.2);
wire('supply-ground','Supply return → ground block','This heavier return completes the separate servo power circuit and meets the Uno reference at the ground block.','GND','#565e6e',mimicSupplyContact(false),mimicBusContact(5,false,'rear'),23,237,1.2);
wire('calibrate','Uno D2 → calibration switch','INPUT_PULLUP holds D2 high when released. Pressing the momentary switch connects D2 to GND; the sketch accepts a fresh press after 35 ms of debounce.','D2','#83b8c4',mimicUnoSocket('D2'),mimicButtonContacts.signal,22,175);
wire('calibrate-ground','Calibration switch → GND','The switch connects only the digital input to ground. It does not switch servo power and is not an emergency stop.','GND','#687480',mimicUnoSocket('GND-D'),mimicButtonContacts.ground,20,178);

export const mimicElectricalParts=[
 {id:'mimic-usb-cable',label:'USB-A → USB-B logic cable',why:'The USB-B plug fits the Uno socket and the USB-A end represents the computer connection. This cable uploads the sketch, powers Uno logic and carries serial messages at 115200 baud. It does not supply the separate five-servo positive rail. USB enumeration and packet timing are not simulated.'},
 {id:'mimic-computer-port',label:'Computer USB port',why:'This small enclosure represents the computer-side USB port; the computer itself is omitted from the bench. Upload using the Arduino IDE and read the calibration messages in Serial Monitor at 115200 baud. Keep servo motor power on its own regulated supply.'},
 {id:'mimic-breadboard',label:'Five sensor dividers',why:'Each numbered channel uses one separate five-hole connected strip. A 10 kΩ resistor pulls that junction to the USB-powered Uno 5 V rail. The flex sensor is the lower leg to GND. The servo supply does not pass through this board.'},
 ...mimicDigitGeometry.map((d,i)=>({id:'mimic-resistor-'+i,label:d.name+' · 10 kΩ pull-up',why:`Brown–black–orange–gold: 10 kΩ, 5% tolerance. One lead reaches the logic +5 V rail; the other reaches the ${d.name.toLowerCase()} junction on A${i}. The flex strip then returns from that junction to GND.`})),
 {id:'mimic-positive-bus',label:'Separate servo +5 V block',why:'Six internally common rated screw terminals distribute the independent regulated +5 V supply to five servos. This positive bus is isolated from Uno 5 V.'},
 {id:'mimic-ground-bus',label:'Servo return / common ground block',why:'Six internally common rated terminals return five servo currents to the supply. The Uno reference is also connected here. The sensor breadboard is outside the motor-current path.'},
 {id:'mimic-supply',label:'Independent regulated 5 V supply',why:'This classroom bench-supply representation has separate positive and negative output terminals. Select its current limit, cable gauge and protection using the combined stall-current ratings of the actual five servos. USB powers Uno logic separately.'},
 {id:'mimic-calibration-button',label:'Momentary calibration button',why:'Press and release to store the open glove, then press and release with the glove curled. D2 is pulled up internally; pressing connects it to GND. All five readings must rise by at least 25 ADC counts before LIVE mode.'},
];
export function mimicWireTerminalLabels(id:string):[string,string]|null{
 const match=id.match(/^mimic-wire-(flex-ground|flex|adc|servo-signal|servo-power|servo-ground)-(\d)$/);
 if(match){const i=Number(match[2]),digit=mimicDigitGeometry[i]?.name;if(!digit)return null;return({
  flex:[digit+' flex lead',digit+' divider junction'],
  'flex-ground':[digit+' return lead','Logic GND rail'],
  adc:[digit+' divider junction','Uno A'+i],
  'servo-signal':['Uno D'+mimicServoPins[i],digit+' servo SIG'],
  'servo-power':['Servo +5 V block',digit+' servo V+'],
  'servo-ground':['Servo GND block',digit+' servo GND'],
 } as Record<string,[string,string]>)[match[1]];}
 return({
  'mimic-wire-logic-five':['Uno 5 V (USB logic)','Sensor +5 V rail'],
  'mimic-wire-logic-ground':['Uno GND-P1','Sensor GND rail'],
  'mimic-wire-common-ground':['Uno GND-P2','Servo GND reference'],
  'mimic-wire-supply-five':['Supply +5 V output','Servo +5 V input'],
  'mimic-wire-supply-ground':['Supply negative output','Servo GND input'],
  'mimic-wire-calibrate':['Uno D2','Calibrate switch input'],
  'mimic-wire-calibrate-ground':['Uno GND-D','Calibrate switch return'],
 } as Record<string,[string,string]>)[id]??null;
}
