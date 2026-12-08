import{lineQtrPads}from'./line-qtr-layout';import{lineQtrParts,type LineQtrPart}from'./line-qtr-parts';
export const lineQtrHeaderPads=lineQtrPads.slice(0,6);
export const lineQtrFitKeys=['gnd','vcc','out-1','out-3','out-5']as const;
export type LineQtrFitKey=typeof lineQtrFitKeys[number];
export const lineQtrConnectorDimensions={pinWidth:.64,pinTip:-8.5,pinShoulder:-8,tail:1.8,bodyDepth:2.5,bodyFront:-.025,socketMouth:-2.6,socketDepth:8.4,socketWidth:2.3,cavityWidth:1.1,leafStart:.6,leafEnd:6.2,bridgeDepth:6.35,withdrawal:12}as const;
export type LineQtrFitState={current:number;completed:number;progress:number;playing:boolean};
export const lineQtrFitInitial=():LineQtrFitState=>({current:0,completed:0,progress:0,playing:false});
export function lineQtrFitPlay(s:LineQtrFitState){return s.completed>s.current?s:{...s,playing:true};}
export function lineQtrFitTick(s:LineQtrFitState,ms:number):LineQtrFitState{if(!Number.isFinite(ms)||ms<0)throw new RangeError('Fitting time must be finite and non-negative.');if(!s.playing)return s;const progress=Math.min(1,s.progress+ms/2600);return{...s,progress,completed:progress===1?s.current+1:s.completed,playing:progress<1};}
export function lineQtrFitNext(s:LineQtrFitState):LineQtrFitState{if(s.completed!==s.current+1||s.current>=lineQtrFitKeys.length-1)return s;return{current:s.current+1,completed:s.completed,progress:0,playing:false};}
export function lineQtrSocketWithdrawal(s:LineQtrFitState,key:LineQtrFitKey){const i=lineQtrFitKeys.indexOf(key);return i<s.completed?0:i===s.current?12*(1-(s.progress*s.progress*(3-2*s.progress))):12;}
export function lineQtrMetalOverlap(withdrawal:number){if(!Number.isFinite(withdrawal)||withdrawal<0||withdrawal>12)throw new RangeError('Socket withdrawal is 0–12 mm.');const d=lineQtrConnectorDimensions,depth=d.socketMouth-withdrawal-d.pinShoulder;return Math.max(0,Math.min(depth,d.leafEnd)-d.leafStart);}
export const lineQtrConnectorParts=new Map<string,LineQtrPart>([
 ...lineQtrParts.values(),
 {id:'lf-qtr-header-body',label:'Prepared six-position header insulator',description:'The black 2.54 mm-pitch strip locates six square pins on the back of the sensor. It is supplied fitted and soldered to the board; this lesson does not animate soldering.'},
 ...lineQtrHeaderPads.flatMap(p=>[
 {id:'lf-qtr-header-pin-'+p.id,label:p.label+' · male header pin',description:p.role+'. The 0.64 mm square pin passes through its plated bore and the prepared insulator. The external female socket enters from the back; CTRL ODD remains exposed and unconnected.'},
 {id:'lf-qtr-header-solder-'+p.id,label:p.label+' · prepared solder joint',description:'This supplied metal joint joins the square pin to the plated PCB land. It is part of the prepared board, not a loose fastener or another cable connection.'},
 ]),
 ...lineQtrFitKeys.flatMap(key=>{const p=lineQtrHeaderPads.find(p=>p.id===key)!;return[
 {id:'lf-qtr-socket-grip-'+key,label:p.label+' · female socket housing',description:p.role+'. The opaque housing has a real central opening around its spring contact. Push along the pin axis to the stop, leaving the CTRL position unused. External wire leads are not fitted in this contact study.'},
 {id:'lf-qtr-socket-contact-'+key,label:p.label+' · female spring contact',description:'The two metal leaves meet the sides of the square male pin as the socket is inserted. The end bridge stays beyond the pin tip. Partial metal overlap is shown separately from a fully seated fitting; this is not a powered circuit or an elastic spring simulation.'},
 ];}),
].map(p=>[p.id,p]));
