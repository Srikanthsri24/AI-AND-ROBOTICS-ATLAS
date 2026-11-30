import {printedCaseInitial,printedCaseAdvance,printedCaseCommand,printedCaseDimensions,printedCaseResume,type PrintedCaseRuntime,type CaseAction} from './printed-case-runtime';
export type CaseToolStage='zero'|'measure-host'|'measure-open'|'measure-transfer'|'measure-close'|'gauge-open'|'gauge-lower'|'return-open'|'return-raise'|'return-transfer'|'return-host';
export type CaseMetrology={zeroed:boolean;jawGap:number;hostWithdrawal:number;transfer:number;drop:number;stage:CaseToolStage|null};
export type CaseLessonRuntime={lastMs:number;case:PrintedCaseRuntime;tools:CaseMetrology};
export const caseLessonInitial=(now:number,assembled=false):CaseLessonRuntime=>({lastMs:now,case:printedCaseInitial(now,assembled),tools:{zeroed:assembled,jawGap:50,hostWithdrawal:0,transfer:0,drop:0,stage:null}});
function stageProfile(s:CaseLessonRuntime){const t=s.tools,stage=t.stage!;if(stage==='zero')return {key:'jawGap' as const,target:0,rate:.04};if(stage==='measure-host')return {key:'hostWithdrawal' as const,target:12,rate:.024};if(stage==='measure-open'||stage==='gauge-open'||stage==='return-open')return {key:'jawGap' as const,target:50,rate:.04};if(stage==='measure-close')return {key:'jawGap' as const,target:s.case.plugWidth,rate:.04};if(stage==='measure-transfer'||stage==='return-transfer')return {key:'transfer' as const,target:stage==='measure-transfer'?1:0,rate:1/2400};if(stage==='return-host')return {key:'hostWithdrawal' as const,target:0,rate:.024};const stop=s.case.plugWidth>18?Math.max(0,Math.min(1,(65-(47.8+s.case.plugHeight/2))/28.7)):1;return {key:'drop' as const,target:stage==='return-raise'?0:stop,rate:1/1200};}
function finished(s:CaseLessonRuntime):CaseLessonRuntime{const stage=s.tools.stage,next:Partial<Record<CaseToolStage,CaseToolStage>>={'measure-host':'measure-open','measure-open':'measure-transfer','measure-transfer':'measure-close','gauge-open':'gauge-lower','return-open':'return-raise','return-raise':'return-transfer','return-transfer':'return-host'};if(stage&&next[stage])return {...s,tools:{...s.tools,stage:next[stage]!}};
 if(stage==='zero')return {...s,case:{...s.case,message:'Caliper zero checked with empty jaws closed. Open around the molded shoulder next.'},tools:{...s.tools,zeroed:true,stage:null}};
 if(stage==='measure-close')return {...s,case:printedCaseCommand(s.case,'measure',s.lastMs),tools:{...s.tools,stage:null}};
 if(stage==='gauge-lower')return {...s,case:printedCaseCommand(s.case,'gauge',s.lastMs),tools:{...s.tools,stage:null}};
 return {...s,case:{...s.case,message:'The measured plug is back at the case; host USB is seated. Continue only after a passing gauge trial.'},tools:{...s.tools,stage:null}};
}
export function caseLessonAdvance(previous:CaseLessonRuntime,now:number):CaseLessonRuntime{
 if(!Number.isFinite(now)||now<0)throw new RangeError('Invalid enclosure lesson clock');const end=Math.max(previous.lastMs,now);let s=previous,remaining=end-s.lastMs;
 while(remaining>1e-9){if(!s.tools.stage){s={...s,case:printedCaseAdvance(s.case,end),lastMs:end};break;}const p=stageProfile(s),current=s.tools[p.key],wait=Math.abs(p.target-current)/p.rate,dt=Math.min(wait,remaining),complete=dt>=wait-1e-9,value=complete?p.target:Math.round((current+Math.sign(p.target-current)*dt*p.rate)*1e9)/1e9;s={...s,lastMs:s.lastMs+dt,case:printedCaseAdvance(s.case,s.lastMs+dt),tools:{...s.tools,[p.key]:value}};remaining-=dt;if(complete)s=finished(s);}
 return {...s,lastMs:end};
}
export function caseLessonCommand(previous:CaseLessonRuntime,action:CaseAction|'zero-caliper'|'return-plug',now:number){const s=caseLessonAdvance(previous,now),reject=(message:string)=>({...s,case:{...s.case,message}});if(s.tools.stage||s.case.motion)return reject('Wait for the current physical action to finish.');
 if(action==='zero-caliper'||action==='measure'||action==='gauge'||action==='return-plug'){
  if(s.case.plugWithdrawal!==12)return reject('Withdraw the case USB plug before using the measurement station.');
  if(action==='zero-caliper'){if(s.tools.transfer!==0)return reject('Return the plug before closing empty caliper jaws.');return {...s,tools:{...s.tools,stage:'zero' as const}};}
  if(action==='measure'){if(!s.tools.zeroed)return reject('Close the empty jaws and check zero first.');if(s.tools.drop!==0)return reject('Return the plug clear of the gauge before measuring again.');return {...s,tools:{...s.tools,stage:'measure-host' as const}};}
  if(action==='gauge'){if(!s.case.measured||s.tools.transfer!==1)return reject('Finish measuring the actual shoulder before lowering it into the gauge.');return {...s,tools:{...s.tools,stage:'gauge-open' as const}};}
  return {...s,tools:{...s.tools,stage:'return-open' as const}};
 }
 if(s.tools.transfer!==0||s.tools.hostWithdrawal!==0)return reject('Return the measured plug and host connector before assembling or powering the case.');
 return {...s,case:printedCaseCommand(s.case,action,now)};
}
export function caseLessonDimensions(previous:CaseLessonRuntime,width:number,height:number,now:number){const s=caseLessonAdvance(previous,now);if(s.tools.stage||s.tools.transfer!==0||s.tools.hostWithdrawal!==0)return {...s,case:{...s.case,message:'Return the plug and stop all measurement motion before changing reference dimensions.'}};return {...s,case:printedCaseDimensions(s.case,width,height,now)};}
export function caseLessonResume(s:CaseLessonRuntime,now:number){return {...s,lastMs:now,case:printedCaseResume(s.case,now)};}
export const caseGaugeOrigin=[55,20.8,26] as const;
/** Moving the one real plug: lift outside the port, travel in front of the board,
 * cross to the right station, then lower between the open measuring jaws. */
export function caseToolPoint(transfer:number,drop:number):[number,number,number]{if(!Number.isFinite(transfer)||!Number.isFinite(drop)||transfer<0||transfer>1||drop<0||drop>1)throw new RangeError('Invalid measuring-tool pose');const smooth=(n:number)=>n*n*(3-2*n),mix=(a:number,b:number,t:number)=>a+(b-a)*smooth(t);if(transfer<=.25)return [-45.6,mix(36.3,85,transfer*4),-14.5];if(transfer<=.5)return [-45.6,85,mix(-14.5,60,(transfer-.25)*4)];if(transfer<=.75)return [mix(-45.6,68.2,(transfer-.5)*4),85,60];return [68.2,mix(85,65,(transfer-.75)*4)-drop*28.7,mix(60,40,(transfer-.75)*4)];}
