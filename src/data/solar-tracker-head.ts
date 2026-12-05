import {trackerMechanicalPose,type TrackerPoint as Point} from './solar-tracker-mechanics';
export const trackerHead = { centreZ:-52, boardBottom:25, boardTop:26, cellFace:28.95,
  halfCellSpacing:4.2, wallHeight:20, wallHalfThickness:.4, tiltIndex:35, lightResistance:10000, darkResistance:1000000 } as const;
// TOP is +Z on this prepared head. Together with the indexed horn, this gives
// the unchanged sketch's positive pan/tilt signs a forward-facing workspace.
export const trackerHeadCells = [
  {key:'TL',pin:'A0',x:-4.2,z:4.2,color:'#57b8d9'},
  {key:'TR',pin:'A1',x:4.2,z:4.2,color:'#e3be5b'},
  {key:'BL',pin:'A2',x:-4.2,z:-4.2,color:'#af88dc'},
  {key:'BR',pin:'A3',x:4.2,z:-4.2,color:'#60b18b'},
] as const;
export const trackerHeadHeaders = [{key:'5V',x:-5.08},...trackerHeadCells.map((c,i)=>({key:c.key,x:(i-1)*2.54}))];
export type HeadWire={id:string;name:string;why:string;color:string;points:Point[];from:string;to:string};
export const trackerHeadWires:HeadWire[]=[
  {id:'tracker-head-bus',name:'Common 5 V link',why:'This prepared bus joins the supply-side legs of all four CdS cells. It must receive Uno 5 V, not the independent servo rail.',color:'#d2635b',from:'head:bus-left',to:'head:bus-right',points:[[-7,23.5,0],[5,23.5,0]]},
  ...trackerHeadCells.map(c=>({id:'tracker-head-supply-'+c.key,name:c.key+' cell supply branch',why:`Connects the first ${c.key} CdS leg to the common 5 V bus. Its other leg remains the separate ${c.pin} divider junction.`,color:'#d2635b',from:c.x<0?'head:bus-left':'head:bus-right',to:c.key+':supply',points:[[c.x-1.5,24.5,c.z],[c.x-1.5,23.5,c.z],[c.x-1.5,23.5,0]] as Point[]})),
  {id:'tracker-head-feed',name:'5 V header feed',why:'Carries 5 V from the first downward header contact to the shared supply bus. The four signal contacts remain independent.',color:'#d2635b',from:'head:5V',to:'head:bus-left',points:[[-7,23.5,0],[-10.7,23.5,0],[-10.7,23.5,22],[-10.7,27.2,22],[-5.08,27.2,22],[-5.08,27.2,17],[-5.08,26.7,17]]},
  ...trackerHeadCells.map((c,i)=>{const x=[-10,10,-8,7][i],y=20.6+i*.8,exit=23.2+i*.9,roof=28.2+i*.9,header=trackerHeadHeaders[i+1].x;return{id:'tracker-head-signal-'+c.key,name:c.key+' sense link · '+c.pin,why:`Connects the other ${c.key} CdS leg to its own header. The future fixed breadboard junction joins ${c.pin} and a 10 kΩ resistor to GND; it is not joined to another cell signal.`,color:c.color,from:c.key+':sense',to:'head:'+c.key,points:[[c.x+1.5,24.5,c.z],[c.x+1.5,y,c.z],[x,y,c.z],[x,y,exit],[x,roof,exit],[header,roof,exit],[header,roof,17],[header,26.7,17]] as Point[]};}),
];
export const trackerHeadParts=[
  {id:'tracker-head-mount',name:'Insulated head outrigger',why:'The two lightweight rails hold the sensing head beyond the panel edge so its card cross does not sit on the photovoltaic face. Prepared adhesive feet join the insulating carrier.'},
  {id:'tracker-head-board',name:'Punched sensor carrier',why:'This authored prepared kit plate holds eight CdS legs and five header pins in actual open holes. The printed TOP edge is beside TL/TR; follow these marks when fitting the indexed horn.'},
  {id:'tracker-head-cross-x',name:'Left/right shade strip',why:'This 20 mm card strip shades cells on the side away from the lamp. Its lower half-slot interlocks with the other strip instead of passing through solid card.'},
  {id:'tracker-head-cross-z',name:'Top/bottom shade strip',why:'The other 20 mm card strip separates the top and bottom pairs. Its upper half-slot clears the first strip. Bright TOP cells command a positive tilt step in this indexed kit.'},
  ...trackerHeadCells.map(c=>({id:'tracker-head-cell-'+c.key,name:c.key+' photoresistor · '+c.pin,why:`Light lowers the resistance of this CdS cell. One leg goes to 5 V; the other goes to ${c.pin} and its own fixed 10 kΩ resistor to GND. Brighter light therefore raises the ADC count.`})),
  ...trackerHeadHeaders.map(h=>({id:'tracker-head-pin-'+h.key,name:'Head connector · '+h.key,why:h.key==='5V'?'First downward contact: shared logic 5 V for all four CdS cells. Keep it separate from servo power. The prepared top tail is soldered to the red feed.':`${h.key} contact carries only the ${h.key} divider junction to the fixed breadboard. Its matching 10 kΩ ground resistor is not mounted on this moving head.`})),
  ...trackerHeadWires.map(({id,name,why})=>({id,name,why})),
];
type Box={min:Point;max:Point};
// These six volumes match the two interlocking rendered card shapes.
export const trackerHeadShadeBoxes:Box[]=[
  {min:[-15,0,-.4],max:[-.44,10.1,.4]}, {min:[.44,0,-.4],max:[15,10.1,.4]},
  {min:[-15,10.1,-.4],max:[15,20,.4]},
  {min:[-.4,0,-15],max:[.4,9.9,15]},
  {min:[-.4,9.9,-15],max:[.4,20,-.44]}, {min:[-.4,9.9,.44],max:[.4,20,15]},
];
function rayBox(origin:Point,direction:Point,box:Box){let low=0,high=Infinity;for(let i=0;i<3;i++){if(Math.abs(direction[i])<1e-12){if(origin[i]<box.min[i]||origin[i]>box.max[i])return false;}else{const a=(box.min[i]-origin[i])/direction[i],b=(box.max[i]-origin[i])/direction[i];low=Math.max(low,Math.min(a,b));high=Math.min(high,Math.max(a,b));if(high<low)return false;}}return high>1e-6;}
export function trackerHeadShadow(point:Point,direction:Point){return trackerHeadShadeBoxes.some(b=>rayBox(point,direction,b));}
export function trackerHeadDirection(world:Point,pan:number,tilt:number):Point{
  const n=Math.hypot(...world);if(!Number.isFinite(n)||n===0)throw new RangeError('Use a finite nonzero lamp direction');
  const [x,y,z]=world.map(v=>v/n),a=trackerMechanicalPose(pan,tilt,trackerHead.tiltIndex),lx=x*Math.cos(a.yaw)-z*Math.sin(a.yaw),lz=x*Math.sin(a.yaw)+z*Math.cos(a.yaw);
  return[lx,y*Math.cos(a.tilt)+lz*Math.sin(a.tilt),-y*Math.sin(a.tilt)+lz*Math.cos(a.tilt)];
}
export function trackerHeadReadings(world:Point,pan:number,tilt:number,brightness=1){
  if(!Number.isFinite(brightness)||brightness<0||brightness>1)throw new RangeError('Use lamp brightness 0–1');
  const d=trackerHeadDirection(world,pan,tilt),samples:Point[]=[];
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(x*x+z*z<=4)samples.push([x,trackerHead.cellFace-trackerHead.boardTop,z]);
  const cells=trackerHeadCells.map(c=>{const visible=d[1]<=0?0:samples.filter(p=>!trackerHeadShadow([c.x+p[0],p[1],c.z+p[2]],d)).length/samples.length;
    // Explicit illustrative CdS curve, not a calibrated part/datasheet model.
    const flux=.0005+brightness*Math.max(0,d[1])*visible,resistance=Math.min(trackerHead.darkResistance,trackerHead.lightResistance/Math.pow(flux,.7)),adc=Math.round(1023*10000/(10000+resistance));
    return{key:c.key,pin:c.pin,visible,resistance,adc};});
  return{direction:d,cells,values:cells.map(c=>c.adc) as[number,number,number,number]};
}

/** Passive prepared links only: CdS cells and fixed resistors are not zero-ohm edges. */
export function trackerHeadContinuity(open:readonly string[]=[]){
  const graph=new Map<string,Set<string>>();for(const w of trackerHeadWires)if(!open.includes(w.id)){if(!graph.has(w.from))graph.set(w.from,new Set());if(!graph.has(w.to))graph.set(w.to,new Set());graph.get(w.from)!.add(w.to);graph.get(w.to)!.add(w.from);}
  const joins=(a:string,b:string)=>{const seen=new Set([a]),pending=[a];while(pending.length){const node=pending.pop()!;if(node===b)return true;for(const next of graph.get(node)??[])if(!seen.has(next)){seen.add(next);pending.push(next);}}return false;};
  return trackerHeadCells.map(c=>({key:c.key,supply:joins('head:5V',c.key+':supply'),sense:joins('head:'+c.key,c.key+':sense'),shorted:trackerHeadCells.some(other=>other.key!==c.key&&joins(c.key+':sense',other.key+':sense'))||joins(c.key+':sense','head:5V')}));
}
