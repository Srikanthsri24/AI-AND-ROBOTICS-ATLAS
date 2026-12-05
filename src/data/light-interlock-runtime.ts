import {lightInterlockSetup,lightInterlockLoop,lightInterlockRemaining,type LightInterlockState} from './light-interlock-controller';
export type InterlockPhysical={usb:boolean;usbBusy:boolean;lidLow:boolean;startLow:boolean;ledLoop:boolean};
export type InterlockTarget={board:'none'|'uno'|'other';port:'none'|'workshop'};
export type InterlockRuntime={programmed:boolean;uploading:boolean;uploadMs:number;elapsed:number;controller:LightInterlockState|null;notice:string};
export const interlockRuntimeInitial=():InterlockRuntime=>({programmed:false,uploading:false,uploadMs:0,elapsed:0,controller:null,notice:'Check the unpowered wiring, then connect USB.'});
export function interlockCanUpload(s:InterlockRuntime,target:InterlockTarget,p:InterlockPhysical){return p.usb&&!p.usbBusy&&!s.uploading&&target.board==='uno'&&target.port==='workshop';}
export function interlockRuntimeUpload(s:InterlockRuntime,target:InterlockTarget,p:InterlockPhysical):InterlockRuntime{return interlockCanUpload(s,target,p)?{...s,programmed:false,uploading:true,uploadMs:0,elapsed:0,controller:null,notice:'Simulated sketch upload in progress. The LED stays off.'}:{...s,notice:'Seat both USB ends and choose Arduino Uno plus the simulated Uno port.'};}
export function interlockRuntimeReset(s:InterlockRuntime,p:InterlockPhysical):InterlockRuntime{return p.usb&&!p.usbBusy&&s.programmed&&!s.uploading?{...s,elapsed:0,controller:lightInterlockSetup(p.lidLow,p.startLow),notice:'Controller reset. Release Start, then make a fresh press with the lid closed.'}:s;}
export function interlockRuntimeAdvance(previous:InterlockRuntime,p:InterlockPhysical,ms:number):InterlockRuntime{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use bounded interlock runtime frames');
 let s={...previous};
 if(!p.usb){return{...s,controller:null,elapsed:0,uploading:false,uploadMs:0,notice:s.uploading?'USB disconnected during upload. Reconnect and upload again.':'USB disconnected. The controller and LED are off.'};}
 if(s.uploading){
  if(p.usbBusy)return{...s,controller:null,notice:'Wait for both USB ends to seat.'};
  s.uploadMs=Math.min(1800,s.uploadMs+ms);
  if(s.uploadMs<1800)return s;
  return{...s,uploading:false,programmed:true,elapsed:0,controller:lightInterlockSetup(p.lidLow,p.startLow),notice:'Sketch prepared. Open Serial Monitor at 115200 baud and test the lid interlock.'};
 }
 if(!s.programmed)return{...s,controller:null,elapsed:0,notice:'USB connected. Prepare the Arduino C++ sketch before testing.'};
 if(!s.controller){s.controller=lightInterlockSetup(p.lidLow,p.startLow);s.notice='Controller powered. Release Start, close the lid and make a fresh press.';}
 s.elapsed=(s.elapsed+ms)%4294967296;s.controller=lightInterlockLoop(s.controller,s.elapsed,p.lidLow,p.startLow);
 // Bound browser display history without altering the sketch’s input/state logic.
 if(s.controller.lines.length>40)s.controller={...s.controller,lines:s.controller.lines.slice(-40)};
 return s;
}
export function interlockRuntimeOutput(s:InterlockRuntime,p:InterlockPhysical){const powered=p.usb&&!s.uploading;return{lit:powered&&!!s.controller?.led&&p.ledLoop,running:powered&&!!s.controller?.running,remaining:powered&&s.controller?lightInterlockRemaining(s.controller,s.elapsed):0,command:powered&&!!s.controller?.led};}
