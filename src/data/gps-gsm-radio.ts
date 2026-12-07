/** Authored classroom modem/network counterpart. All delays are visual timings,
 * not carrier guarantees. It consumes the controller's actual AT bytes. */
import{type LocationController}from'./gps-gsm-controller';
export type LocationMessage={recipient:string;latitude:number;longitude:number;text:string;submittedAt:number};
export type LocationRadioLink={battery:boolean;key:boolean;uart:boolean;sim:boolean;antenna:boolean;registered:boolean;handset:boolean;session:number};
type Reply={at:number;kind:'ok'|'prompt'|'result'|'error';message?:LocationMessage};
export type LocationRadio={now:number;session:number;cursor:number;recipient:string;pending:Reply[];awaitingDelivery:{at:number;message:LocationMessage}[];accepted:LocationMessage[];inbox:LocationMessage[];trace:string[]};
export const locationRadioInitial=():LocationRadio=>({now:0,session:-1,cursor:0,recipient:'',pending:[],awaitingDelivery:[],accepted:[],inbox:[],trace:[]});
const event=(r:LocationRadio,text:string)=>({...r,trace:[...r.trace.slice(-79),text]});
const networkReady=(l:LocationRadioLink)=>l.sim&&l.antenna&&l.registered;
export function locationRadioAdvance(controller:LocationController,previous:LocationRadio,ms:number,link:LocationRadioLink):{modemBytes:string;radio:LocationRadio}{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Use nonnegative finite elapsed milliseconds');
 let radio={...previous,now:previous.now+ms};const c=controller;let modemBytes='';
 if(radio.session!==link.session)radio={...radio,session:link.session,cursor:0};
 if(!link.battery||!link.key){radio={...radio,pending:[],recipient:'',cursor:c.tx.length};}
 else{
  const pending=radio.pending.filter(p=>p.at>radio.now),due=radio.pending.filter(p=>p.at<=radio.now);radio={...radio,pending};
  for(const p of due){let reply='';if(p.kind==='ok')reply='\r\nOK\r\n';else if(p.kind==='error')reply='\r\nERROR\r\n';else if(p.kind==='prompt')reply=networkReady(link)?'\r\n> ':'\r\nERROR\r\n';else if(p.message){
    if(networkReady(link)){radio={...radio,accepted:[...radio.accepted,p.message],awaitingDelivery:[...radio.awaitingDelivery,{at:radio.now+900,message:p.message}]};reply=`\r\n+CMGS: ${radio.accepted.length}\r\nOK\r\n`;radio=event(radio,'SIMULATED NETWORK: submission accepted. This is not yet a handset receipt.');}
    else reply='\r\nERROR\r\n';
   }
   if(link.uart&&reply){modemBytes+=reply;radio=event(radio,'MODEM → MEGA: '+reply.replaceAll('\r','').replaceAll('\n',' / '));}
   else if(reply)radio=event(radio,'MODEM RESPONSE NOT RECEIVED: UART/logic path unavailable.');
  }
  for(let i=radio.cursor;i<c.tx.length;i++){const bytes=c.tx[i];radio={...radio,cursor:i+1};if(!link.uart)continue;radio=event(radio,'MEGA → MODEM: '+bytes.replaceAll('\r','').replaceAll('\n','').replaceAll('\x1a',' [Ctrl+Z]'));
   if(bytes==='AT\r\n'||bytes==='AT+CMGF=1\r\n')radio={...radio,pending:[...radio.pending,{at:radio.now+320,kind:'ok'}]};
   else if(bytes.startsWith('AT+CMGS=')){const match=/^AT\+CMGS="(\+?[0-9]+)"\r\n$/.exec(bytes);radio={...radio,recipient:match?.[1]??'',pending:[...radio.pending,{at:radio.now+450,kind:match?'prompt':'error'}]};}
   else if(bytes.endsWith('\x1a')){const match=/^Atlas test location: (-?[0-9]+\.[0-9]{5}), (-?[0-9]+\.[0-9]{5})\x1a$/.exec(bytes);const message=match&&radio.recipient?{recipient:radio.recipient,latitude:+match[1],longitude:+match[2],text:bytes.slice(0,-1),submittedAt:radio.now}:undefined;radio={...radio,pending:[...radio.pending,{at:radio.now+1400,kind:message?'result':'error',message}]};}
   else if(bytes==='\x1b')radio=event({...radio,pending:radio.pending.filter(p=>p.kind!=='prompt')},'PROMPT CANCELLED: controller sent Escape.');
   else radio={...radio,pending:[...radio.pending,{at:radio.now+320,kind:'error'}]};
  }
 }
 // A phone receipt is a separate simulated event. Disconnecting the Mega or
 // switching off its modem cannot retract a previously accepted network message.
 if(link.handset){const deliveries=radio.awaitingDelivery.filter(p=>p.at<=radio.now);if(deliveries.length)radio=event({...radio,inbox:[...radio.inbox,...deliveries.map(p=>p.message)],awaitingDelivery:radio.awaitingDelivery.filter(p=>p.at>radio.now)},'SIMULATED HANDSET: snapshot received.');}
 return{modemBytes,radio};
}
