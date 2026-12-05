/** Reference for the unchanged downloadable fingerprint_locker.ino. Scans are
 * illustrative module replies; no real fingerprint is captured or stored. */
export type LockerScan={image:'none'|'error'|'ok';converted:boolean;found:boolean;id:number;scanMs?:number;doorOpenAtDecision?:boolean};
export type FingerprintLockerState={ready:boolean;waitingForRemoval:boolean;released:boolean;opened:boolean;releasedAt:number;nextScanAt:number;angle:20|85;lines:string[]};
export function fingerprintLockerSetup(doorOpen:boolean,readerReady:boolean):FingerprintLockerState{return{ready:readerReady,waitingForRemoval:false,released:doorOpen,opened:doorOpen,releasedAt:0,nextScanAt:0,angle:doorOpen?85:20,lines:[readerReady?'Reader ready':'Reader unavailable. Check UART and power.']};}
export function fingerprintLockerLoop(previous:FingerprintLockerState,now:number,doorOpen:boolean,scan:LockerScan):FingerprintLockerState{
 const s={...previous,lines:[...previous.lines]},elapsed=(at:number)=>((now>>>0)-at)>>>0;now=now>>>0;
 if(s.released){if(doorOpen)s.opened=true;else if(s.opened||elapsed(s.releasedAt)>=5000){s.released=false;s.angle=20;s.lines.push('Locked');}}
 if(!s.ready||s.released||doorOpen||elapsed(s.nextScanAt)<120)return s;
 s.nextScanAt=now;
 if(scan.image==='none'){s.waitingForRemoval=false;return s;}
 if(scan.image!=='ok'||s.waitingForRemoval)return s;
 s.waitingForRemoval=true;
 if(scan.converted&&scan.found&&scan.id===1&&!(scan.doorOpenAtDecision??doorOpen)){
  s.angle=85;s.released=true;s.opened=false;s.releasedAt=(now+(scan.scanMs??0))>>>0;s.lines.push('ID 1 accepted. Latch released.');
 }else s.lines.push('Access denied or scan incomplete. Lift finger and retry.');
 return s;
}
export function fingerprintLockerRemaining(s:FingerprintLockerState,now:number){return s.released&&!s.opened?Math.max(0,5000-(((now>>>0)-s.releasedAt)>>>0)):null;}
