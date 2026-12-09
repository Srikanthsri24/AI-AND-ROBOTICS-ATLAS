import {pickWheelBatteryParts,pickBatteryMountPads} from './pick-rover-battery';
import type {LineQtrPart} from './line-qtr-parts';
/** Specific rear layout, mm. Holder is rotated +90 degrees about Y; the
 * elevated shelf clears the already fitted driver and its future plugs. */
export const lineWheelBattery={at:[-30,60.8,-70] as const,width:58,length:65,height:17.5,cellLength:49,cellRadius:7.2,rows:[-23.25,-7.75,7.75,23.25] as const};
export const lineBatteryMountPads=pickBatteryMountPads.map(p=>({...p,id:p.id.replace(/^pick-/,'lf-')}));
export const linePowerShelf={x:-30,z:-70,width:68,length:60,bottom:57,top:60,postBottom:33,postHeight:24}as const;
export const linePowerMounts=[-57,-5].flatMap(x=>[-94,-66].map(z=>({id:`lf-power-mount-${x===-57?'left':'right'}-${z===-94?'rear':'front'}`,x,z})));
export const lineLogicSource={at:[34,37.8,-75],width:58,length:30,height:12,port:[34,43.8,-90]}as const;
export function lineBatteryWorld(point:readonly[number,number,number]):[number,number,number]{return[lineWheelBattery.at[0]+point[2],lineWheelBattery.at[1]+point[1],lineWheelBattery.at[2]-point[0]];}
export const lineBatteryParts=new Map<string,LineQtrPart>(pickWheelBatteryParts.map(p=>{const id=p.id.replace(/^pick-/,'lf-');let description=p.description;if(id.endsWith('-switch'))description='This accessible switch opens the AA pack positive path. It controls motor VM only, separately from the USB logic source. Keep it OFF during assembly, upload and calibration. It does not reset the sketch or stop time in the controller.';if(id.endsWith('-holder'))description='Four alternating AA bays provide a nominal 6 V series motor source. This holder is bonded to the raised rear shelf; it clears the driver below. Its positive output belongs to VM, never Uno 5 V.';if(id.endsWith('-positive'))description='The switched output connects through its prepared insulated lead to driver VM. The source-side joint is teacher-prepared; the learner fits the disconnected driver end. Keep this separate from the low-current 5 V tie.';if(id.endsWith('-negative'))description='This prepared return runs directly to driver GND1. Uno reference uses GND2. Motor current does not pass through a breadboard tie.';if(id.includes('-mount-'))description='This 0.8 mm adhesive strip bonds the holder to the raised shelf. Clean and dry the surfaces and check retention before moving the physical rover. Adhesive strength is not simulated.';return[id,{...p,id,description}];}));
export const lineLogicParts=new Map<string,LineQtrPart>([
 {id:'lf-logic-case',label:'Separate 5 V USB power bank',description:'The rear-right enclosure holds the separate logic source. Its output powers the Uno through USB and never feeds the motor VM input. Internal energy storage and regulation are enclosed.'},
 {id:'lf-logic-port',label:'USB-A logic outlet',description:'The actual hollow shield, tongue and four contacts receive the prepared USB-A plug. Only an enabled source plus seated cable can supply the Uno; this bank does not upload code.'},
 {id:'lf-logic-switch',label:'Logic-source output button',description:'Enables this source output independently of the AA motor pack. The Uno still needs both USB plugs seated before it is powered. Switching this output off restarts the controller on the next power-up; valid EEPROM calibration remains.'},
 {id:'lf-logic-led',label:'USB-source output indicator',description:'This lamp shows source output enabled. It is separate from the Uno ON lamp and does not prove that the USB cable is connected.'},
 ...[0,1].map(i=>({id:'lf-logic-spacer-'+i,label:'USB-source insulating riser '+(i+1),description:'This 4 mm insulating support lifts the USB bank above the caster’s stem nut. Its full foot sits on the unnotched rear deck; the adhesive strip sits on its upper face.'})),
 ...[0,1].map(i=>({id:'lf-logic-mount-'+i,label:'Logic-source adhesive strip '+(i+1),description:'This 0.8 mm strip bonds the logic bank to the top of its separate 4 mm insulating riser. The bank stays clear of the driver, holder shelf and wheel paths. Its rear outlet leaves room for the USB cable.'})),
].map(p=>[p.id,p]));
export const linePowerParts=new Map<string,LineQtrPart>([
 ...lineBatteryParts,...lineLogicParts,
 ['lf-power-shelf',{id:'lf-power-shelf',label:'Raised AA-holder shelf',description:'This specific 3 mm insulating shelf sits on four 24 mm posts over the rear deck. It raises the holder above the driver and its prepared contacts. Its four real bores align with the post and screw axes.'}],
 ...linePowerMounts.flatMap((m,i)=>[
 {id:m.id+'-post',label:'Rear shelf post '+(i+1),description:'This bored insulating post spans from deck Y33 to the shelf underside at Y57. Opposing screws enter separate ends; the shaft tips remain apart.'},
 {id:m.id+'-base-screw',label:'Rear shelf lower screw '+(i+1),description:'With power disconnected and the deck supported above the bench, fit this M2×6 screw upward through the actual deck hole. Its head bears on the underside; its shaft enters the lower post bore.'},
 {id:m.id+'-top-screw',label:'Rear shelf upper screw '+(i+1),description:'This M2×6 screw seats down into the shelf’s actual counterbore and enters the post. Its head is flush with the shelf top, leaving the holder’s adhesive face clear. It secures the shelf before the holder mounting strips are bonded.'},
 ].map(p=>[p.id,p] as [string,LineQtrPart])),
]);
