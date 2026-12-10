import type{GestureLampTrial}from'./gesture-lamp-card-motion';
export const gestureLampStory=[
 {kind:'right' as GestureLampTrial,level:1,event:'brighter',title:'A left-to-right wave turns on the light',why:'The card crosses the left path first, then the right. Each of the three LEDs receives low PWM brightness.'},
 {kind:'right' as GestureLampTrial,level:2,event:'brighter',title:'A second wave makes the worksheet brighter',why:'The same ordered gesture adds one step. Three independent resistors still limit the three LED currents.'},
 {kind:'left' as GestureLampTrial,level:1,event:'dimmer',title:'Reverse the wave to dim the lamp',why:'Right first and left second means one step down. Direction comes from the two actual interruptions.'},
 {kind:'both' as GestureLampTrial,level:1,event:'simultaneous',title:'A broad card does not change brightness',why:'Both paths break together, so the controller cannot identify a direction. It keeps the existing level.'},
 {kind:'hold' as GestureLampTrial,level:1,event:'timeout',title:'An incomplete gesture is ignored',why:'Only the left path is covered for more than 650 ms. The lamp waits for both paths to clear before trying again.'},
 {kind:'left' as GestureLampTrial,level:0,event:'dimmer',title:'One final reverse wave switches the LEDs off',why:'The level returns to zero. The Uno remains powered and ready for another deliberate gesture.'},
]as const;
export function gestureLampStoryObserved(index:number,baseline:number,s:{running:boolean;actions:number;lastAction:string;program:{level:number;armed:boolean};currents:readonly number[]}){const step=gestureLampStory[index];if(!step)throw new RangeError('Unknown lamp story action');return s.running&&s.program.armed&&s.program.level===step.level&&s.actions===baseline+1&&s.lastAction===step.event&&s.currents.length===3&&s.currents.every(c=>Math.abs(c-(2000/220)*step.level/3)<1e-6);}
