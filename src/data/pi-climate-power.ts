import{CatmullRomCurve3,Vector3}from'three';
import{piClimateBench}from'./pi-climate-jumpers';
type P=[number,number,number];
/** Authored closed-supply reference. Envelope/lead length are teaching geometry,
 * not production dimensions or a simulation of USB power negotiation. */
export const piPowerLayout={adapter:[-130,45.8,85]as P,adapterSize:[46,50,46]as P,length:300,socket:[piClimateBench.piAt[0]+11.2-42.5,piClimateBench.piAt[1]+1.6,piClimateBench.piAt[2]+57-28]as P};
export function piPowerPose(progress:number){if(!Number.isFinite(progress)||progress<0||progress>1)throw new RangeError('Invalid power plug progress');const socket=piPowerLayout.socket,plug:[number,number,number]=[socket[0],socket[1],socket[2]+14*(1-progress)],from=new Vector3(-107,43,85),to=new Vector3(plug[0],plug[1],plug[2]+17);const curve=(bend:number)=>{const c=new CatmullRomCurve3([from,new Vector3(-99,43,85),new Vector3(-85,36,bend),new Vector3(-65,35,bend),new Vector3(to.x,to.y,to.z+15),to],false,'centripetal');c.arcLengthDivisions=400;return c};let lo=100,hi=220;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(curve(mid).getLength()>piPowerLayout.length)hi=mid;else lo=mid}const path=curve((lo+hi)/2);return{plug,from,to,curve:path};}
export const piPowerParts=[
 {id:'pi-power-adapter',label:'Closed USB-C power adapter',description:'Reference enclosure representing the photographed Pi supply. Its internal mains circuitry stays sealed.',connection:'Use the correct Pi 5 supply and an appropriate local outlet. The browser does not negotiate real USB power.'},
 {id:'pi-power-outlet',label:'Reference outlet block',description:'The covered outlet represents the mains connection. It is not a learner wiring exercise.',connection:'The lab assembly uses only the low-voltage USB-C end. Ask an adult to arrange the real mains supply.'},
 {id:'pi-power-lead',label:'Supply low-voltage cable',description:'A dedicated supply lead, independent of the GPIO sensor and LED wires.',connection:'Runs continuously from the closed adapter strain relief to the USB-C plug.'},
 {id:'pi-power-adapter-relief',label:'Adapter strain relief',description:'Flexible molded relief protects the cable where it leaves the closed enclosure.',connection:'The visible cable starts at this exit; it is not plugged into an exposed mains terminal.'},
 {id:'pi-power-plug',label:'USB-C power plug grip',description:'Hold the insulated grip when aligning the power connector.',connection:'This plug enters the Pi USB-C socket only after the unpowered circuit is checked.'},
 {id:'pi-power-shell',label:'USB-C metal shell',description:'A hollow shell encloses the connector mouth and fits around the Pi socket tongue.',connection:'Slides straight into the real open power socket. The mating envelope is a visual reference.'},
 {id:'pi-power-contacts',label:'USB-C reference contacts',description:'Illustrated contact surfaces inside the plug mouth.',connection:'The real supply/Pi negotiate power electrically; the browser uses a checked model-power boundary instead.'},
 {id:'pi-power-plug-relief',label:'USB-C cable strain relief',description:'Molded ribs protect the cable behind the plug grip.',connection:'The continuous low-voltage cable ends at this relief.'}
];
