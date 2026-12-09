import{blePadExtension}from'./ble-pad-extension-geometry';
import{blePadControls,blePadBoardAt,blePadPosts}from'./ble-pad-layout';
export type BlePadMechanicalStep={id:string;partId:string;lift:number;title:string;why:string;how:string;check:string;phase:'prepare'|'close';origin:readonly[number,number,number];seatOwner:string;seat:readonly[number,number,number]};
/** Authored seating references in the construction frame: centre X/Z and
 * lowest solid face Y. These remain fixed while rendered parts are animated. */
function reference(id:string,partId:string):{seatOwner:string;seat:readonly[number,number,number]}{
 const c=blePadControls.find(c=>id.endsWith('-'+c.id));
 if(id.startsWith('support-'))return{seatOwner:partId,seat:[blePadBoardAt[0]+(id.endsWith('1')?14.8:-14.8),0,blePadBoardAt[2]]};
 if(id==='board')return{seatOwner:partId,seat:[55,17.2,-82]};
 if(c&&id.startsWith('mini-'))return{seatOwner:'bp-'+c.id+'/lf-bb-base',seat:c.at};
 if(c&&id.startsWith('switch-'))return{seatOwner:partId,seat:[c.at[0]+7.62,10.6,c.at[2]]};
 if(c&&id.startsWith('hat-'))return{seatOwner:partId,seat:[c.at[0]+7.62,blePadExtension.sleeveBottom,c.at[2]]};
 if(id==='faceplate')return{seatOwner:partId,seat:[0,22,0]};
 const post=blePadPosts[Number(id.split('-')[1])];
 if(post&&(id.startsWith('post-')||id.startsWith('screw-')))return{seatOwner:partId,seat:[post[0],id.startsWith('post-')?0:18.7,post[1]]};
 throw new RangeError('Unknown gamepad mechanical seating reference '+id);
}
const step=(id:string,partId:string,lift:number,title:string,why:string,how:string,check:string,phase:'prepare'|'close'='prepare',origin:readonly[number,number,number]=[0,0,0]):BlePadMechanicalStep=>({id,partId,lift,title,why,how,check,phase,origin,...reference(id,partId)});
export const blePadMechanicalSteps:BlePadMechanicalStep[]=[
 ...[0,1].map(i=>step('support-'+i,'bp-board-support-'+i,35,`Seat the ${i?'right':'left'} board carrier`,'The DevKitC has no screw holes. Insulating edge carriers hold its PCB above the base without drilling it.','Align the carrier with its prepared base position. Lower it vertically; the outside fence faces the PCB edge.','The carrier foot reaches the base and the side fence stays outside the PCB edge.')),
 step('board','esp-pcb',80,'Lower the ESP32 into its carriers','The original ESP32 provides the six pulled-up inputs and Bluetooth LE reports. USB must remain disconnected during assembly.','Keep the USB end toward the open front of the carrier and the antenna end clear. Lower the retained board assembly between both outside fences.','Both PCB edges rest on their ledges; the outside fences leave the header housings clear. Keep this teaching fixture flat on the table.'),
 ...blePadControls.map(c=>step('mini-'+c.id,'bp-'+c.id+'/lf-bb-shell',45,`Place the ${c.key} mini breadboard`,'Each control gets its own five-hole contact ties. Separate boards keep the switch wiring easy to trace.','Align the prepared mini board with its position on the base. Keep the central trench beneath the four switch legs.','The plastic base sits flat; the hole labels and central trench remain visible.','prepare',c.at)),
 ...blePadControls.map(c=>step('switch-'+c.id,'bp-'+c.id+'/lf-start-case',60,`Insert the ${c.key} tactile switch`,'The two opposite terminal banks connect only when the plunger is pressed. Same-bank legs are already linked.','Align all four legs with E11, E13, F11 and F13. Lower the actual switch across the trench; do not bend a leg into a neighbouring hole.','The legs enter their matching spring contacts and the switch body stays above the board roof.','prepare',c.at)),
 ...[0,1,2,3].map(i=>step('post-'+i,'bp-post-'+i,50,`Seat faceplate support ${i+1}`,'The four supports carry the cover above the electrical contacts and leave room for the button extensions.','Align the hollow support with its prepared base position and lower it straight. Leave the cover and its retainers raised for wiring.','Its lower face meets the base and its centre bore stays open.')),
 ...blePadControls.map(c=>step('hat-'+c.id,'bp-hat-'+c.id,95,`Fit the ${c.key} extension`,'The extension brings the small tactile plunger through the faceplate opening.','After wiring checks, lower the hollow locating sleeve around its own plunger; the stem rests on the plunger top. Keep its travel clear of wire grips.','The extension is seated and the button can return freely.','close',c.at)),
 step('faceplate','bp-faceplate',150,'Lower the labelled faceplate','The cover protects the wiring while keeping the radio/USB opening and six controls accessible.','After all wire ends are checked, align the six control holes and four support bores before lowering the actual cover.','The cover rests on the four supports without trapping a wire.','close'),
 ...[0,1,2,3].map(i=>step('screw-'+i,'bp-screw-'+i,190,`Fit faceplate retainer ${i+1}`,'The retainer holds the cover to its support. The browser shows nominal placement, not tightening torque.','Align the retainer with its support bore and lower it after the cover is seated.','The retainer head reaches the top of the cover.','close')),
];
export type BlePadAssemblyPoses=Map<string,{current:number}>;
export const blePadAssemblyPoses=(seated=false):BlePadAssemblyPoses=>new Map(blePadMechanicalSteps.map(s=>[s.id,{current:seated?0:s.lift}]));
export const blePadPreparationSteps=blePadMechanicalSteps.filter(s=>s.phase==='prepare');

export const blePadClosureSteps=blePadMechanicalSteps.filter(s=>s.phase==='close');
