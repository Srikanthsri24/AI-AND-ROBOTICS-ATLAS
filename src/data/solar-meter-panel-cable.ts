import {CatmullRomCurve3,Vector3} from 'three';
import {solarBench,solarPanelPoint,type SolarPoint as P} from './solar-meter-workbench';
export const solarPanelCordLength=260;
export const solarPanelPlugTravel=24;
export const solarPanelCordRadius=1.5;
export const solarPanelPlugRear:P=solarBench.adapter;
export const solarPanelSocketAt:P=[solarBench.adapter[0]+8,solarBench.adapter[1],solarBench.adapter[2]];
export const solarPanelCordStart=solarPanelPoint([0,-5,9.5]);
/** Installed nominal 260 mm factory jacket; the adjustable rear service loop
 * keeps the jacket length fixed while the illustrated plug withdraws. */
function points(withdrawal:number,slack:number):P[]{const p=solarPanelCordStart,a=solarBench.panel.angle,z=solarBench.adapter[2];return[p,[p[0],p[1]-8*Math.sin(a),p[2]+8*Math.cos(a)],[-55,24,-21],[-55,16,-85],[-80,10,-112-slack],[-60,10,-130-slack],[-45,10,-116-slack],[-12-withdrawal,10,z],[-withdrawal,10,z]];}
function curve(w:number,s:number){return new CatmullRomCurve3(points(w,s).map(p=>new Vector3(...p)),false,'centripetal');}
export function solarPanelCableCurve(withdrawal=0){if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>solarPanelPlugTravel)throw new RangeError('Panel plug withdrawal must be 0–24 mm');let low=-10,high=100;if(curve(withdrawal,low).getLength()>solarPanelCordLength||curve(withdrawal,high).getLength()<solarPanelCordLength)throw new RangeError('Panel factory cord cannot reach');for(let i=0;i<32;i++){const mid=(low+high)/2;if(curve(withdrawal,mid).getLength()<solarPanelCordLength)low=mid;else high=mid;}return curve(withdrawal,(low+high)/2);}
export const solarPanelCableParts=[
 {id:'solar-panel-factory-cable',label:'260 mm panel factory cord',what:'The red insulated factory cord carries both solar conductors from the rear junction to the small DC plug.',connection:'The jacket keeps its nominal length through plug insertion. The raw panel output remains separate from USB logic.'},
 {id:'solar-panel-male-body',label:'Panel plug grip and strain relief',what:'The insulated grip holds the small plug without pulling on the cord conductors.',connection:'Fit it axially into the matching 3.5 × 1.1 mm socket. Cover the panel first.'},
 {id:'solar-panel-outer-contact',label:'Plug outer sleeve · illustrated return',what:'The outer metal sleeve is one conductor, insulated from the inner positive sleeve.',connection:'This teaching adapter uses the outer sleeve as panel-negative return. Verify the real panel and adapter polarity before wiring.'},
 {id:'solar-panel-inner-contact',label:'Plug inner sleeve · illustrated positive',what:'A separate inner contact surrounds the centre bore; it is not joined to the outer metal sleeve.',connection:'The illustrated centre-positive connection continues to INA219 VIN+. Confirm polarity on physical hardware.'},
 {id:'solar-panel-plug-insulator',label:'Plug contact separator',what:'An insulating annulus separates the plug’s two conductive sleeves.',connection:'It prevents a short between the illustrated solar-positive core and outer return.'},
 {id:'solar-panel-socket-body',label:'Matching 3.5 × 1.1 mm socket',what:'A hollow insulated socket receives the panel plug and keeps the two contacts separated.',connection:'Use a matching pigtail. This is not a USB connector or the Uno barrel-power input.'},
 {id:'solar-panel-socket-return',label:'Socket outer return contact',what:'The outer contact meets the plug sleeve when the panel connector is fitted.',connection:'The black pigtail joins panel negative to the resistor return/common reference strip.'},
 {id:'solar-panel-socket-positive',label:'Socket centre-positive contact',what:'The centre pin enters the plug’s inner sleeve while remaining separate from the outer return.',connection:'The red pigtail goes only to INA219 VIN+. Solar positive is not joined to Uno 5 V.'},
 {id:'solar-panel-adapter-base',label:'Dry panel-connector cradle',what:'The small insulating cradle supports the adapter above the bench.',connection:'The socket body rests on its pads; keep the plug’s approach clear for covered-panel connection changes.'},
];
