export type TrackerProgram={board:boolean;libraries:boolean;sketch:boolean;installed:boolean;phase:'prepare'|'installing'|'ready'|'interrupted';elapsed:number;message:string};
export type TrackerProgramLink={powered:boolean;busy:boolean;servoOn:boolean};
export const trackerProgramDuration=1500;
export function trackerProgramInitial():TrackerProgram{return{board:false,libraries:false,sketch:false,installed:false,phase:'prepare',elapsed:0,message:'Prepare the board, libraries and supplied sketch.'};}
export function trackerProgramPrepare(s:TrackerProgram,key:'board'|'libraries'|'sketch'):TrackerProgram{return s.phase==='installing'?s:{...s,[key]:true,message:key==='board'?'Arduino Uno selected for this practice model.':key==='libraries'?'SHT31 library setup reviewed; Servo and Wire come with the Arduino AVR core.':'Supplied Arduino C++ sketch loaded for review.'};}
export function trackerProgramStart(s:TrackerProgram,link:TrackerProgramLink):TrackerProgram{
 const message=!s.board||!s.libraries||!s.sketch?'Complete all three preparation steps first.':!link.powered||link.busy?'Seat both USB plugs and wait for the link to settle.':link.servoOn?'Turn the separate servo output off before installing the sketch.':'';
 if(message)return{...s,message};
 return{...s,phase:'installing',elapsed:0,message:'Practising USB installation in the model. No physical board is being programmed.'};
}
export function trackerProgramAdvance(s:TrackerProgram,ms:number,link:TrackerProgramLink,paused=false):TrackerProgram{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use a bounded programming frame');
 if(s.phase!=='installing')return s;
 if(!link.powered||link.busy||link.servoOn)return{...s,phase:'interrupted',elapsed:0,message:'Practice installation interrupted. Reconnect USB, switch servo output off, then retry.'};
 if(paused)return s;
 const elapsed=Math.min(trackerProgramDuration,s.elapsed+ms);
 return elapsed===trackerProgramDuration?{...s,elapsed,installed:true,phase:'ready',message:'Model sketch ready. Switch on servo output, centre the lamp, then move it gradually.'}:{...s,elapsed};
}
