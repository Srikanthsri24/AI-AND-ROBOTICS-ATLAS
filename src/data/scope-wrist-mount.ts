import {scopeBoardLayouts,scopeBoardPoint,scopeNanoHeader} from './scope-workshop-boards';
/** Millimetres. Authored classroom carrier, not production wristwatch CAD. */
export const scopeStack={baseTop:3,carrierBottom:7,carrierTop:8.6,socketTop:16.6,nanoBottom:19.1,oledBottom:34.5,buttonBoardBottom:7,buttonBoardTop:8.6} as const;
export const scopeMountHoles={
 nano:scopeBoardLayouts.nano.holes.map(h=>scopeBoardPoint('nano',h.x,h.y)),
 oled:scopeBoardLayouts.oled.pads.filter(p=>!p.header&&p.drill===2.5).map(p=>scopeBoardPoint('oled',p.at[0],p.at[1])),
};
export const scopeSocketContacts=scopeNanoHeader.map(p=>({id:'scope-socket-'+p.element+'-'+p.name,pinId:'scope-nano-pin-'+p.element+'-'+p.name,net:p.net,point:scopeBoardPoint('nano',p.at[0],p.at[1])}));
export const scopeMountParts=[
 {id:'scope-wrist-base',label:'Insulated wrist foundation',does:'A rigid 52 × 64 mm classroom mount separates the circuit from the removable fabric strap.',connects:'Four OLED columns and four narrower Nano columns start at its upper face. The wrist never touches the copper or USB shield.'},
 {id:'scope-wrist-strap',label:'Removable woven strap',does:'Supports the prototype on a wrist-shaped display rest. This is a bulky learning prototype, not a medical wearable.',connects:'The soft 22 mm strap passes below the rigid insulated mount. Remove USB and power before putting on or removing the prototype.'},
 {id:'scope-carrier-pcb',label:'Insulated Nano carrier',does:'Holds two fifteen-way sockets at the actual classic Nano row spacing.',connects:'Thirty drilled socket-tail positions and eight independent support clearances prevent the carrier from occupying the same space as pins or posts. Prepared insulated links occupy the separate wire bay below this carrier; removable leads mate with the individually named external headers.'},
 ...(['nano','oled']as const).flatMap(kind=>[1,2,3,4].flatMap(i=>[
 {id:'scope-'+kind+'-support-'+i,label:(kind==='nano'?'Nano':'Display')+' spacer '+i,does:'An individual adhesive-backed insulating column supports its real source mounting bore.',connects:'Its shoulder meets the board underside and its smaller locating stem passes through the actual hole. The taller display columns leave the programming contacts clear.'},
 {id:'scope-'+kind+'-retainer-'+i,label:(kind==='nano'?'Nano':'Display')+' retaining cap '+i,does:'A separate press-on insulating cup retains this board above its mounting bore.',connects:'The open underside receives the locating stem. A closed roof and outer rim retain the board; this authored teaching retainer is fitted after the PCB.'},
 ])),
 {id:'scope-control-pcb',label:'Separate TIME / HOLD control bar',does:'Places the two physical controls where they remain visible in front of the display.',connects:'This insulated strip is held above the base. Each switch has two internally common leg pairs; its signal side will go to D2 or D3 and the opposite side to ground.'},
 ...(['time','hold'] as const).map((k,i)=>({id:'scope-control-'+k,label:k.toUpperCase()+' tactile switch',does:i?'Freezes or resumes the last completed frame after a settled press.':'Changes the capture interval between 2 ms and 4 ms per sample after a settled press.',connects:'Four metal legs enter individual carrier holes. The '+(i?'D3':'D2')+' input uses INPUT_PULLUP; pressing bridges the separate contact pairs to ground. The prepared carrier routes the signal and return to separate physical leg pairs; mounting the switch alone does not create those connections.'})),
 ...scopeSocketContacts.map(p=>({id:p.id,label:'Carrier socket · '+(p.net==='COM'?'GND':p.net)+' · '+p.id.split('-').slice(-2).join('/'),does:'A hollow female contact accepts the matching Nano male pin.',connects:'It mates only with '+p.pinId+'. Its copper-alloy contact starts below the entry opening; its separate solder tail passes through the carrier. Its prepared carrier link and any removable external lead are separate physical connections.'})),
];
