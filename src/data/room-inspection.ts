import type{Object3D,Mesh}from'three';import{Vector3}from'three';
import{roomUsbChannels,roomUsbUnoOrigin as U,roomUsbHostFace as H}from'./room-usb';
import{roomPowerPlacement}from'./room-power';import{roomUnoAt}from'./room-uno-layout';
import{roomSensorAt}from'./room-sensor-mount';
import{roomDriverContacts,roomDriverAt}from'./room-fan-driver';
import type{RoomSession}from'./room-thermostat-session';
import{roomSensorWirePorts,type RoomSensorWireKey,roomSensorWireMotions}from'./room-sensor-wires';
import{roomReferencePorts,roomReferenceAt,roomReferenceMotions}from'./room-reference';
import{roomHarnessPlugPose,roomHarnessSpecs,roomHarnessMotions}from'./room-driver-harness';
import{roomDialOrigin}from'./room-target-dial';
import{roomDialWirePorts,type RoomDialWireKey}from'./room-dial-wires';
import{roomFeedMotions}from'./room-feeds';import{roomDialWireMotions}from'./room-dial-wires';import{roomFanOutputMotions}from'./room-fan-output';
export type RoomInspectionMotions={feeds:ReturnType<typeof roomFeedMotions>;sensor:ReturnType<typeof roomSensorWireMotions>;dial:ReturnType<typeof roomDialWireMotions>;harness:ReturnType<typeof roomHarnessMotions>;reference:ReturnType<typeof roomReferenceMotions>;fan:ReturnType<typeof roomFanOutputMotions>};
export type RoomInspectionPlan={part:string;kind:'surface'|'sensor'|'reference'|'harness'|'source';sensor?:RoomSensorWireKey;message:string};
export function roomInspectionCanExpose(session:RoomSession){return !session.usbRequested&&!session.barrelRequested&&session.usb.unoWithdrawal===16&&session.usb.hostWithdrawal===16&&session.barrelWithdrawal===16;}
export function roomInspectionPlan(part:string,available:readonly string[]):RoomInspectionPlan{
 if(!available.includes(part))throw new Error('This part is not present at the current build step.');
 if(/^room-uno-usb-contact-/.test(part)||/^room-usb-(a|b|host)-(vbus|gnd|d-minus|d-plus|insert|tongue)$/.test(part)||/^room-supply-(plug|jack)-(positive|negative|insulator)$/.test(part))return{part,kind:'source',message:'Inspect the actual disconnected connector and its separate contacts. Both USB ends and the fan barrel must be withdrawn. Your assembly, uploaded program and calibration remain saved.'};
 const direct=part.match(/^room-sensor-wire-(VIN|GND|SDA|SCL)-sensor-contact$/),header=part.match(/^tracker-sht-header-([1-4])$/),sensor=direct?.[1]??(header?({1:'VIN',2:'GND',3:'SCL',4:'SDA'}as Record<string,string>)[header[1]]:null);
 if(sensor&&available.includes('room-sensor-wire-'+sensor+'-sensor-contact'))return{part,kind:'sensor',sensor:sensor as RoomSensorWireKey,message:'The matching sensor socket is shown clear of its pin. Its intact lead changes shape with it. This inspection view does not change your fitted connections or progress.'};
 if(['room-reference-driver-contact','room-reference-header-pin'].includes(part)&&available.includes('room-reference-driver-contact'))return{part,kind:'reference',message:'The reference socket is shown above the factory GND pin. The complete lead stays attached to both factory ends. Return to restore the actual fitted position.'};
 if(/^room-harness-(signal|vin|ground)-socket$/.test(part)||/^room-driver-(signal|vin|ground)$/.test(part)&&available.includes('room-harness-signal-socket'))return{part,kind:'harness',message:'The whole keyed plug and its three attached leads are held clear of the board connector. This exposes the actual contacts without hiding the housing or changing completed work.'};
 return{part,kind:'surface',message:'Inspect the actual highlighted part. Rotate or zoom to view its surfaces. Your saved assembly and program stay unchanged.'};
}
export function roomInspectionMotions(base:RoomInspectionMotions,plan:RoomInspectionPlan|null):RoomInspectionMotions{
 if(plan?.kind==='sensor'&&plan.sensor)return{...base,sensor:{...base.sensor,[plan.sensor]:{...base.sensor[plan.sensor],sensor:12}}};
 if(plan?.kind==='reference')return{...base,reference:{...base.reference,driver:12}};
 if(plan?.kind==='harness')return{...base,harness:{...base.harness,plug:0}};
 return base;
}
export function roomRenderedParts(root:Object3D){const ids=new Set<string>();let unowned=0;root.traverse(o=>{const m=o as Mesh;if(!m.isMesh||'text'in m)return;for(let p:Object3D|null=m;p;p=p.parent)if(!p.visible)return;let owner:string|null=null;for(let p:Object3D|null=m;p;p=p.parent)if(typeof p.userData.partId==='string'){owner=p.userData.partId;break;}if(owner)ids.add(owner);else unowned++;});return{ids:[...ids].sort(),unowned};}
export function roomInspectionGroup(id:string){if(/^room-(feed-|sensor-wire-|dial-wire-|harness-|reference-(?!header)|fan-output-)/.test(id))return'Wires & connectors';if(id.startsWith('room-usb-')||id.startsWith('room-uno-usb-'))return'USB & computer';if(id.startsWith('room-uno-'))return'Arduino Uno';if(id.startsWith('tracker-sht-')||id.startsWith('room-sensor-'))return'Temperature sensor';if(id.startsWith('room-dial-'))return'Target dial';if(id.startsWith('room-driver-')||id.startsWith('room-reference-header'))return'Fan driver';if(id.startsWith('room-supply-'))return'Fan power supply';if(id.startsWith('room-distribution-'))return'Logic breadboard';return'Room & fan';}
/** Component translations are read from the real scene, including a paused placement. */
export function roomInspectionOffset(part:string,root:Object3D){
 const source=part.startsWith('room-uno-usb-contact-')?{name:'room-uno-board-unit',at:roomUnoAt}:part.startsWith('room-usb-')?{name:'room-usb-hardware',at:[0,0,0]as const}:part.startsWith('room-supply-plug-')?{name:'room-power-source-unit',at:[0,0,0]as const}:part.startsWith('room-supply-jack-')?{name:'room-power-adapter-assembly',at:roomPowerPlacement.adapter}:/^room-dial-(bushing|shaft)$/.test(part)?{name:'room-dial-potentiometer-unit',at:roomDialOrigin}:/^room-dial-wire-(high|low|wiper)-joint$/.test(part)?{name:'room-prepared-dial-leads',at:[0,0,0]as const}:part.startsWith('room-reference-header')?{name:'room-reference-header',at:roomReferenceAt}:part.startsWith('tracker-sht-header-')?{name:'room-sensor-board-unit',at:roomSensorAt}:/^room-driver-(signal|vin|ground)$/.test(part)?{name:'room-driver-board-unit',at:roomDriverAt}:null;
 const object=source?root.getObjectByName(source.name):null;return object&&source?object.getWorldPosition(new Vector3()).sub(new Vector3(...source.at)):new Vector3();
}
/** Views look into the real open mating cavities. No housing is made transparent. */
export function roomInspectionCamera(part:string,motion:RoomInspectionMotions,offset=new Vector3()){
 const camera=(target:Vector3,position:Vector3)=>({target:target.add(offset),position:position.add(offset)});
 const view=(t:[number,number,number],p:[number,number,number])=>camera(new Vector3(...t),new Vector3(...p));
 const channel=roomUsbChannels.find(c=>part.endsWith('-'+c.key)),b=U[0]-16,a=H[0]+16;
 if(part.startsWith('room-uno-usb-contact-')){const pin=Number(part.split('-').at(-1)),c=roomUsbChannels.find(c=>c.pin===pin);if(c)return view([U[0]-7.1,U[1]+c.socketY,U[2]+c.z],[U[0]-16,U[1]+(c.socketY<3?1.4:5.6),U[2]+c.z]);}
 if(channel&&part.startsWith('room-usb-b-'))return view([b-7.1,U[1]+channel.y,U[2]+channel.z],[b+2,U[1]+3.5,U[2]+channel.z]);
 if(part==='room-usb-b-insert')return view([b-8.9,U[1]+4.4,U[2]],[b+2,U[1]+3.5,U[2]]);
 if(channel&&part.startsWith('room-usb-a-'))return view([a-3.3,H[1]+.075,H[2]+channel.hostZ],[a-13,H[1]-.5,H[2]+channel.hostZ]);
 if(part==='room-usb-a-insert')return view([a-7.8,H[1]+.85,H[2]],[a-13,H[1]+.85,H[2]]);
 if(channel&&part.startsWith('room-usb-host-'))return view([H[0]-4.5,H[1],H[2]+channel.hostZ],[H[0]+6,H[1]+.4,H[2]+channel.hostZ]);
 if(part==='room-usb-host-tongue')return view([H[0]-5,H[1]-.85,H[2]],[H[0]+6,H[1]-1,H[2]]);
 if(part==='room-supply-jack-positive')return view([53,9,55],[44,9,55]);
 if(part==='room-supply-jack-negative')return view([52.5,11.85,55],[44,9,55]);
 if(part==='room-supply-plug-positive')return view([36,9,55],[45,9,55]);
 if(part==='room-supply-plug-insulator')return view([41,10.8,55],[46,10.8,55]);
 if(part==='room-dial-bushing'||part==='room-dial-shaft'){const target=new Vector3(...roomDialOrigin).add(new Vector3(0,0,part==='room-dial-bushing'?6.5:10));return camera(target,target.clone().add(new Vector3(20,0,0)));}
 const joint=part.match(/^room-dial-wire-(high|low|wiper)-joint$/);if(joint){const key=joint[1]as RoomDialWireKey,target=roomDialWirePorts(key,motion.dial[key]).eyelet.add(new Vector3(0,0,.65));return camera(target,target.clone().add(new Vector3(0,-7,7)));}
 const header=part.match(/^tracker-sht-header-([1-4])$/);
 if(header){const key=({1:'VIN',2:'GND',3:'SCL',4:'SDA'}as Record<string,RoomSensorWireKey>)[header[1]],base=roomSensorWirePorts(key,{...motion.sensor[key],sensor:0}),p=roomSensorWirePorts(key,motion.sensor[key]);return camera(base.sensorMouth.clone().add(new Vector3(0,0,2.5)),p.sensorMouth.clone().add(new Vector3(0,0,-3)));}
 const receiver=part.match(/^room-driver-(signal|vin|ground)$/);
 if(receiver){const target=new Vector3(...roomDriverContacts[receiver[1]as 'signal'|'vin'|'ground']);return camera(target,target.clone().add(new Vector3(-9,0,0)));}
 const female=part.match(/^room-sensor-wire-(VIN|GND|SDA|SCL)-sensor-contact$/);
 if(female){const p=roomSensorWirePorts(female[1] as RoomSensorWireKey,motion.sensor[female[1]as RoomSensorWireKey]);return camera(p.sensorMouth.clone().add(new Vector3(0,0,3.9)),p.sensorMouth.clone().add(new Vector3(0,0,-5)));}
 if(part==='room-reference-driver-contact'){const p=roomReferencePorts(motion.reference);return camera(p.mouth.clone().add(new Vector3(0,5.15,0)),p.mouth.clone().add(new Vector3(0,-5,0)));}
 if(part==='room-reference-header-pin'){const target=new Vector3(roomReferenceAt[0],roomReferenceAt[1]+5.5,roomReferenceAt[2]);return camera(target,target.clone().add(new Vector3(0,1,8)));}
 if(part==='room-reference-header-joint'){const target=new Vector3(roomReferenceAt[0],roomReferenceAt[1]-.94,roomReferenceAt[2]);return camera(target,target.clone().add(new Vector3(0,-4,2)));}
 const socket=part.match(/^room-harness-(signal|vin|ground)-socket$/);
 if(socket){const pose=roomHarnessPlugPose(motion.harness.plug),w=roomHarnessSpecs.find(w=>w.key===socket[1])!,target=new Vector3(195.4+pose.x,233.4+pose.y,-66+w.z+pose.z);return camera(target,new Vector3(206.2+pose.x,target.y,target.z));}
 return null;
}
