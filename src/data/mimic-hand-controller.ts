/** Behavioural mirror of the retained animatronic_mimic_hand.ino.
 * Five analog channels; discarded settling read, four-sample integer average;
 * 35 ms fresh-press debounce and at most one 2° update per due 20 ms loop. */
export type MimicFive=[number,number,number,number,number];
export type MimicStage='OPEN_CAPTURE'|'CURL_CAPTURE'|'LIVE';
export const mimicControl={sensors:[0,1,2,3,4],servos:[3,5,6,9,10],button:2,rest:90,curled:115,debounceMs:35,stepMs:20,minimumSpan:25,maxStep:2} as const;
export type MimicController={stage:MimicStage;raw:boolean;stable:boolean;changedAt:number;stepAt:number;open:MimicFive;closed:MimicFive;angle:MimicFive;messages:string[];messageCount:number;serialHash:number;reads:[number,number][];writes:[number,number][]};
export type MimicInput={now:number;pressed:boolean;adc:readonly (number|readonly number[])[]};
const five=(value:number):MimicFive=>[value,value,value,value,value];
function message(s:MimicController,line:string){s.messages=[...s.messages,line].slice(-32);s.messageCount++;for(const char of line+'\n')s.serialHash=Math.imul(s.serialHash^char.charCodeAt(0),16777619)>>>0;}
export function mimicControllerSetup(held=false):MimicController{const s:MimicController={stage:'OPEN_CAPTURE',raw:held,stable:held,changedAt:0,stepAt:0,open:five(0),closed:five(0),angle:five(90),messages:[],messageCount:0,serialHash:2166136261,reads:[],writes:mimicControl.servos.map(pin=>[pin,90])};message(s,'Open the glove and press Calibrate.');return s;}
export function mimicControllerLoop(previous:MimicController,input:MimicInput):MimicController{
 if(!Number.isInteger(input.now)||input.now<0||input.now>0xffffffff||typeof input.pressed!=='boolean'||input.adc.length!==5||input.adc.some(values=>(Array.isArray(values)?values:[values]).length===0||(Array.isArray(values)?values:[values]).some(v=>!Number.isInteger(v)||v<0||v>1023)))throw new RangeError('Use five valid 10-bit ADC streams and a uint32 clock');
 const s:MimicController={...previous,open:[...previous.open],closed:[...previous.closed],angle:[...previous.angle],messages:[...previous.messages],reads:[],writes:[]},cursor=five(0);
 const read=(i:number)=>{const stream=input.adc[i],value=typeof stream==='number'?stream:stream[Math.min(cursor[i],stream.length-1)];cursor[i]++;s.reads.push([i,value]);return value;};
 const digit=(i:number)=>{read(i);let total=0;for(let n=0;n<4;n++)total+=read(i);return Math.trunc(total/4);};
 if(input.pressed!==s.raw){s.raw=input.pressed;s.changedAt=input.now;}
 let fresh=false;if(s.raw!==s.stable&&((input.now-s.changedAt)>>>0)>=35){s.stable=s.raw;fresh=s.stable;}
 if(fresh){
  if(s.stage==='LIVE'){s.stage='OPEN_CAPTURE';message(s,'Open the glove and press Calibrate.');}
  else if(s.stage==='OPEN_CAPTURE'){for(let i=0;i<5;i++)s.open[i]=digit(i);s.stage='CURL_CAPTURE';message(s,'Curl the glove comfortably and press Calibrate.');}
  else{let valid=true;for(let i=0;i<5;i++){s.closed[i]=digit(i);if(s.closed[i]-s.open[i]<25){valid=false;message(s,'Check sensor on A'+i);}}s.stage=valid?'LIVE':'OPEN_CAPTURE';message(s,valid?'Calibrated. Move one digit at a time.':'Open the glove and repeat.');}
 }
 if(((input.now-s.stepAt)>>>0)<20)return s;s.stepAt=input.now;
 for(let i=0;i<5;i++){let target=90;if(s.stage==='LIVE'){const sample=Math.max(s.open[i],Math.min(s.closed[i],digit(i)));target=90+Math.trunc((sample-s.open[i])*25/(s.closed[i]-s.open[i]));}s.angle[i]+=Math.max(-2,Math.min(2,target-s.angle[i]));s.writes.push([mimicControl.servos[i],s.angle[i]]);}
 return s;
}
/** Illustrative electrical input, not a measured manufacturer's bend curve.
 * Each channel is a 10 kΩ pull-up with a modelled flex resistance to ground. */
export function mimicGloveAdc(curl:readonly number[]):MimicFive{
 if(curl.length!==5||curl.some(v=>!Number.isFinite(v)||v<0||v>1))throw new RangeError('Use five glove curls from zero to one');
 const flat=[25000,26000,24500,27000,25500],change=[75000,78000,76000,73000,74000];return curl.map((v,i)=>{const resistance=flat[i]+change[i]*v;return Math.round(1023*resistance/(10000+resistance));}) as MimicFive;
}
