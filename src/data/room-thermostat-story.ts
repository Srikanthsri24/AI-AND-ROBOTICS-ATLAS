import{roomSessionInitial,roomSessionTick,roomSessionUsb,roomSessionUpload,roomSessionInput,roomSessionCapture,roomSessionBarrel,type RoomSession}from'./room-thermostat-session';
export const roomStorySteps=[
 {title:'1 · Power the controller',text:'The computer plug goes in first, followed by the Uno plug. The sensor and dial use USB power; the fan supply is still unplugged.',part:'room-usb-b-grip',duration:1600},
 {title:'2 · Upload the thermostat',text:'The virtual Uno starts the same Arduino C++ logic as the downloadable sketch. It reads the sensor and target dial every 750 milliseconds.',part:'room-uno-element-ZU4',duration:1200},
 {title:'3 · Check the low end',text:'Turn the knob fully to 18 °C. Wait for a real sample, then record ADC 0. The red SIG light may turn on, but the disconnected fan cannot spin.',part:'room-dial-pointer',duration:1200},
 {title:'4 · Check the centre',text:'At the middle of its travel the dial reads about 25 °C. The sampled ADC is 512; the small fraction is normal for a 10-bit input.',part:'room-dial-pointer',duration:1200},
 {title:'5 · Check the high end',text:'Turn to 32 °C and record ADC 1023. We have checked both ends and the centre, without powering the motor.',part:'room-dial-pointer',duration:1200},
 {title:'6 · Choose room comfort',text:'Return the target to about 25 °C. The 22 °C room is cooler than the target, so D6 stays LOW.',part:'room-dial-pointer',duration:1200},
 {title:'7 · Connect the fan supply',text:'Now fit the independent 5 V barrel plug. The driver’s green ON light means motor power is available. It does not mean the fan has been commanded to run.',part:'room-supply-grip',duration:1400},
 {title:'8 · The room warms up',text:'Watch the sensor temperature rise from 22 to 28 °C. At a sampled reading of target + 0.5 °C, D6 goes HIGH, SIG lights red and the fan starts.',part:'room-fan-rotor',duration:12000},
 {title:'9 · Move room air',text:'The blades rotate inside the fixed guard. Blue arrows illustrate air entering the side inlet and leaving through the fan. Arrow speed is illustrative, not a measured airflow rate.',part:'room-fan-rotor',duration:3000},
 {title:'10 · The room cools',text:'The room cools from 28 to 24 °C in this teaching scenario. At target − 0.5 °C the command switches off and the blades coast to a stop. This gap prevents rapid switching.',part:'room-fan-rotor',duration:10000},
 {title:'11 · Watch the blades settle',text:'The electrical command is already off. The rotor slows down rather than stopping instantly; the guard and frame stay fixed.',part:'room-fan-rotor',duration:3000},
 {title:'Complete · Try it yourself',text:'Change the target and room temperature. Inspect the actual wires, remove the fan supply, or try a sensor read failure to see why each part matters.',part:'room-dial-pointer',duration:0},
]as const;
export type RoomStory={step:number;time:number;running:boolean;session:RoomSession};
export function roomStoryInitial():RoomStory{return {step:0,time:0,running:true,session:roomSessionUsb(roomSessionInitial(true),true)};}
function enter(session:RoomSession,step:number){
 if(step===1)return roomSessionUpload(session);
 if(step>=2&&step<=5)return roomSessionInput(session,{...session.input,adc:({2:0,3:512,4:1023,5:512}as Record<number,number>)[step]});
 if(step===6)return roomSessionBarrel(session,true);
 return session;
}
export function roomStoryTick(story:RoomStory,dt:number):RoomStory{
 if(!Number.isFinite(dt)||dt<0)throw new RangeError('Story elapsed time must be finite and non-negative.');
 if(!story.running||story.session.paused)return story;
 let out=story,remaining=dt;
 while(remaining>1e-8&&out.running){
  const duration=roomStorySteps[out.step].duration,step=Math.min(remaining,duration-out.time,50),time=out.time+step;
  let session=out.session;
  if(out.step===7||out.step===9){const t=out.step===7?22+6*time/duration:28-4*time/duration;session=roomSessionInput(session,{...session.input,temperature:t});}
  session=roomSessionTick(session,step);remaining-=step;out={...out,time,session};
  if(time>=duration-1e-8){
   if(out.step>=2&&out.step<=4)session=roomSessionCapture(session);
   const next=out.step+1;out={step:next,time:0,running:next<roomStorySteps.length-1,session:enter(session,next)};
  }
 }
 return out;
}
