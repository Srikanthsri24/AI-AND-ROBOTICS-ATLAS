import type{BlePadSession}from'../modules/BlePadRuntimeMonitor';
import type{PadKey}from'./ble-gamepad';
export type BlePadDemoStep='home'|'release-home'|'right'|'release-right'|'collect'|'celebrate'|'home-again'|'release-final'|'done';
export type BlePadDemoState={step:BlePadDemoStep;elapsed:number;pressed:PadKey[];collected:number;done:boolean};
export const blePadDemoInitial=():BlePadDemoState=>({step:'home',elapsed:0,pressed:[],collected:0,done:false});
export const blePadDemoStory:Record<BlePadDemoStep,{title:string;explanation:string}>={
 home:{title:'Start a fresh round',explanation:'B closes its switch path to GPIO14. The supplied sketch reports the B action, which returns the local player home.'},
 'release-home':{title:'Release before moving',explanation:'The B switch opens again. Its pulled-up input returns HIGH and the host receives a released action.'},
 right:{title:'Press Right · GPIO32',explanation:'The actual Right plunger closes its path to ground. The ESP32 reports Right and the local player moves toward the gold star.'},
 'release-right':{title:'Stop beside the star',explanation:'Releasing Right opens the ground path. The sketch reports the neutral hat, so the player stops.'},
 collect:{title:'Press A · GPIO33',explanation:'A fresh A press sends an action report. The local host collects the star only when the player is close enough.'},
 celebrate:{title:'You collected a star',explanation:'The score changed in the actual host state. The physical computer screen shows that same result while all buttons are released.'},
 'home-again':{title:'B starts a new round',explanation:'The B action returns the player home and resets the round. The model presses the actual B switch; it does not directly move the player.'},
 'release-final':{title:'Return every input to neutral',explanation:'Release B and check that the host reports no direction or action before using the controls yourself.'},
 done:{title:'Your turn',explanation:'The observed controls completed the demonstration. Use the six buttons yourself, or replay the same sequence.'},
};
/** The director requests real switch presses. It never writes host coordinates,
 * score, GPIO readings or reports. Each transition waits for observed runtime
 * results; elapsed time is used only to leave a collected result visible. */
export function blePadDemoTick(s:BlePadDemoState,session:Pick<BlePadSession,'runtime'|'game'>,dt:number):BlePadDemoState{
 if(!Number.isFinite(dt)||dt<0||dt>100)throw new RangeError('Expected0–100ms demonstration step.');
 if(s.done)return s;const{runtime:r,game:g}=session;
 if(!r.powered||!r.programLoaded||!r.hostConnected||r.controller.needsNeutral)return{...s,pressed:[]};
 const next=(step:BlePadDemoStep,pressed:PadKey[]=[],collected=s.collected):BlePadDemoState=>({step,elapsed:0,pressed,collected,done:step==='done'});
 switch(s.step){
 case'home':if(r.hat!==8||r.buttons!==0&&r.buttons!==2)return{...s,pressed:[]};return r.buttons===2?(g.x===50&&g.y===50?next('release-home'):{...s,pressed:[]}):{...s,pressed:['B']};
 case'release-home':return r.buttons===0?next('right',['Right']):{...s,pressed:[]};
 case'right':return g.x>=72?next('release-right'):{...s,pressed:['Right']};
 case'release-right':return r.hat===8?next('collect',['A']):{...s,pressed:[]};
 case'collect':return r.buttons===1&&g.score>0?next('celebrate',[],g.score):{...s,pressed:['A']};
 case'celebrate':{const elapsed=r.buttons===0?s.elapsed+dt:0;return elapsed>=1200?next('home-again',['B']):{...s,elapsed,pressed:[]};}
 case'home-again':if(r.hat!==8||r.buttons!==0&&r.buttons!==2)return{...s,pressed:[]};return r.buttons===2?(g.x===50&&g.y===50?next('release-final'):{...s,pressed:[]}):{...s,pressed:['B']};
 case'release-final':return r.buttons===0&&r.hat===8?next('done'):{...s,pressed:[]};
 case'done':return next('done');
 }
}
