export type SnakeFoundationActor={name:string;lift:number;fasteners?:boolean};
export type SnakeFoundationStep={id:string;chapter:string;title:string;why:string;instruction:string;check:string;actors:SnakeFoundationActor[];after:string[];context:string[];requiresCentered?:boolean};
const part=(id:string)=>'snake-part:'+id;
const actor=(id:string,lift=50,fasteners=false):SnakeFoundationActor=>({name:part(id),lift,fasteners});
export const snakeFoundationSteps:SnakeFoundationStep[]=(()=>{
 const steps:SnakeFoundationStep[]=[];
 steps.push({id:'base',chapter:'Prepare the bench',title:'Place the insulating electronics base',why:'The moving body and the electronics need separate clear areas.',instruction:'Set the base on the bench with its feet flat. Leave the front area clear for the four links.',check:'All four feet touch the bench; the source end remains accessible.',actors:[actor('electronics-base',65)],after:[],context:[]});
 for(let i=0;i<4;i++){
  steps.push({id:`skids-${i}`,chapter:'Support the body',title:`Place link ${i+1} felt skids`,why:'The pads carry the body weight so the card does not scrape on the bench.',instruction:'Place the pair of level pads at the two marked support positions.',check:'Both pads sit flat at the same height.',actors:[actor(`skids-${i}`,40)],after:['base'],context:[]});
  steps.push({id:`card-${i}`,chapter:'Support the body',title:`Lower ${i===0?'the head':i===3?'the tail':`link ${i+1}`} onto its skids`,why:'Reinforced ends support the joint loads without relying on a single card layer.',instruction:'Keep the reinforcement faces upward and align the body in a straight line.',check:'The link is supported by both pads, with a clear gap at the next joint.',actors:[actor(`link-${i}`,60)],after:[`skids-${i}`],context:[part(`skids-${i}`)]});
 }
 for(let i=0;i<3;i++){
  steps.push({id:`saddle-${i}`,chapter:'Mount the servos',title:`Place joint ${i+1} open saddle`,why:'The opening clears the servo case while the ears rest on the saddle.',instruction:'Align the saddle holes with the reinforced card. Its overhanging ear has a captive nut.',check:'The saddle sits flat and its case opening is unobstructed.',actors:[actor(`mount-${i}`,40)],after:[`card-${i}`],context:[part(`link-${i}`)]});
  steps.push({id:`saddle-screws-${i}`,chapter:'Mount the servos',title:`Secure joint ${i+1} saddle`,why:'The fixed mounting must resist the servo body torque.',instruction:'Insert the four plate screws and tighten evenly without crushing the card.',check:'The saddle stays flat; all four heads are seated.',actors:[actor(`plate-fasteners-${i}`,22,true)],after:[`saddle-${i}`],context:[part(`mount-${i}`)]});
  steps.push({id:`servo-${i}`,chapter:'Mount the servos',title:`Lower joint ${i+1} servo and factory lead`,why:'The body stays fixed while its vertical shaft turns the next link.',instruction:'Lower the prepared servo into the opening. Keep its attached cable and socket clear of the card edge.',check:'Both ears seat on the saddle and the factory cable remains attached.',actors:[actor(`servo-${i}`,55),actor(`shaft-${i}`,55),...['ground','power','signal'].map(c=>actor(`factory-${i}-${c}`,55)),actor(`socket-${i}`,55)],after:[`saddle-screws-${i}`],context:[part(`mount-${i}`)]});
  steps.push({id:`servo-screws-${i}`,chapter:'Mount the servos',title:`Retain joint ${i+1} servo ears`,why:'These screws hold the case, not the moving horn.',instruction:'Insert the two ear screws. Engage the captive nut at the overhanging ear and tighten gently.',check:'The case cannot twist; its output shaft remains free.',actors:[actor(`servo-retainers-${i}`,22,true)],after:[`servo-${i}`],context:[part(`servo-${i}`),part(`mount-${i}`)]});
 }
 steps.push({id:'supports',chapter:'Fit the electronics',title:'Seat the insulating board supports',why:'The PCB solder joints must stay clear of the base.',instruction:'Place the six hollow supports on the matching board mounting pattern.',check:'The Uno and radio patterns are separate and the screw passages stay open.',actors:[actor('electronics-mounts',35)],after:['base'],context:[]});
 for(const board of ['uno','radio'] as const){
  steps.push({id:`${board}-board`,chapter:'Fit the electronics',title:`Lower the ${board==='uno'?'Uno R3':'Bluefruit radio'} onto its supports`,why:board==='uno'?'The Uno reads UART commands and generates three position signals.':'The radio passes phone text to the Uno through its UART pins.',instruction:'Keep the board flat and align its actual mounting holes with the supports.',check:'The underside rests on its supports, with no screw fitted through an empty hole.',actors:[{name:`snake-${board}-unit`,lift:60}],after:['supports'],context:[]});
  steps.push({id:`${board}-screws`,chapter:'Fit the electronics',title:`Retain the ${board==='uno'?'Uno':'radio'} board`,why:'The board must not lift or slide when connectors are handled.',instruction:'Fit the mounting screws through the seated PCB into the insulating supports.',check:'Each screw head bears on its mounting pad without bending the board.',actors:[actor(`${board}-board-fasteners`,25,true)],after:[`${board}-board`],context:[`snake-${board}-unit`]});
 }
 steps.push({id:'distribution',chapter:'Fit the electronics',title:'Place the prepared servo distribution module',why:'Motor power uses its own positive bus while every signal shares ground.',instruction:'Place the prewired bus channels and three receptacles as one prepared module.',check:'G, +5 and S stay in the labelled order at every port.',actors:[actor('servo-ground-bus',55),actor('servo-power-bus',55),...[0,1,2].map(i=>actor(`servo-port-${i}`,55))],after:['base'],context:[]});
 steps.push({id:'source',chapter:'Fit the electronics',title:'Place the closed 5 V source',why:'The servos need a regulated supply independent of the Uno logic rail.',instruction:'Keep the output switched off. Lower the complete closed source with its sockets and indicator.',check:'The feet rest on the base and both marked outputs are accessible.',actors:['source-case','source-switch','source-status','source-socket-positive','source-socket-negative'].map(id=>actor(id,65)),after:['base'],context:[]});
 for(let i=0;i<3;i++){
  steps.push({id:`horn-${i}`,chapter:'Join prepared neutral links',title:`Fit joint ${i+1} horn and drop bracket`,why:'The bracket transfers shaft rotation into the next link while keeping the cards level.',instruction:'Use a servo already centred at 90 degrees. With supplies off, align the horn and lower its foot onto the next reinforced link.',check:'The body remains straight and the horn clears the fixed case.',actors:[actor(`horn-${i}`,45)],after:[`servo-screws-${i}`,`card-${i+1}`],context:[part(`servo-${i}`),part(`link-${i+1}`)],requiresCentered:true});
  steps.push({id:`horn-screws-${i}`,chapter:'Join prepared neutral links',title:`Retain joint ${i+1} horn and foot`,why:'A loose horn cannot reliably carry the downstream link.',instruction:'Fit the shaft retaining screw and both bracket-foot screws. Tighten without forcing the card.',check:'The horn is retained, the foot sits flat and the joint is clear to turn.',actors:[actor(`horn-fasteners-${i}`,22,true)],after:[`horn-${i}`],context:[part(`horn-${i}`)],requiresCentered:true});
 }
 return steps;
})();
export const snakeFoundationHiddenNames=[
 'snake-logic-wires',
 ...[0,1,2].flatMap(i=>['ground','power','signal'].map(c=>part(`extension-${i}-${c}`)).concat([part(`plug-${i}`),part(`bench-plug-${i}`)])),
 ...['positive','negative'].map(c=>part(`source-feed-${c}`)),
 ...['positive','negative','reference'].map(c=>part(`bus-clamp-${c}`)),
];
export function snakeFoundationPose(cursor:number,index:number,lift:number){
 if(!Number.isFinite(cursor)||cursor<0||cursor>snakeFoundationSteps.length||!Number.isInteger(index)||index<0||index>=snakeFoundationSteps.length||!Number.isFinite(lift)||lift<0)throw new RangeError('Invalid foundation cursor or actor.');
 const progress=Math.max(0,Math.min(1,cursor-index)),eased=progress*progress*(3-2*progress);
 return {visible:cursor>=index,height:lift*(1-eased),spin:(1-eased)*Math.PI*4};
}
export type SnakeFoundationPlayback={cursor:number;playing:boolean;target:number};
/** Apply the rendered button's intent, even if a placement completed before its click arrived. */
export function snakeFoundationPlayback(state:SnakeFoundationPlayback,action:'play'|'pause'):SnakeFoundationPlayback{
 if(action==='pause')return {...state,playing:false};
 if(state.playing||state.cursor>=snakeFoundationSteps.length)return {...state};
 return {...state,playing:true,target:Math.min(snakeFoundationSteps.length,Math.floor(state.cursor)+1)};
}
