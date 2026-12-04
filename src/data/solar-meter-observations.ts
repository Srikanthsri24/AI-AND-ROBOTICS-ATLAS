import type{SolarPhysical,SolarRuntime}from'./solar-meter-runtime';
import{solarCircuitReading}from'./solar-meter-runtime';
export type SolarObservationGate={key:string;powered:boolean;epoch:number;settledAt:number;ready:boolean};
export const solarObservationInitial=():SolarObservationGate=>({key:'',powered:false,epoch:0,settledAt:0,ready:false});
export function solarObservationAdvance(g:SolarObservationGate,r:SolarRuntime,p:SolarPhysical,request:{shade:number;light:number;idle:boolean}):SolarObservationGate{
 const epoch=g.epoch+(!g.powered&&p.usb?1:0),valid=p.usb&&!p.usbBusy&&r.programmed&&!!r.session.controller?.calibrated&&!r.session.controller.halted&&r.session.controller.last?.at===r.session.now&&request.idle&&p.shade===request.shade&&(p.shade===0||p.shade===1)&&p.light===request.light&&solarCircuitReading(p).retained;
 if(!valid)return{key:'',powered:p.usb,epoch,settledAt:r.session.elapsed,ready:false};
 const key=[epoch,p.load,p.shade,p.light].join('/'),settledAt=key===g.key?g.settledAt:r.session.elapsed,last=r.session.controller?.last;
 return{key,powered:p.usb,epoch,settledAt,ready:!!last&&last.at>=settledAt};
}
export type SolarObservation={id:number;load:SolarPhysical['load'];shade:number;light:number;seconds:number;volts:number;milliamps:number;milliwatts:number};
export function solarCaptureObservation(g:SolarObservationGate,r:SolarRuntime,p:SolarPhysical,id:number):SolarObservation|null{const last=r.session.controller?.last;return g.ready&&last?{id,load:p.load,shade:p.shade,light:p.light,seconds:last.at/1000,volts:last.volts,milliamps:last.milliamps,milliwatts:last.milliwatts}:null;}
export function solarObservationsCsv(rows:readonly SolarObservation[]){return['trial,load_ohms,shade,incident_percent,seconds,load_V,current_mA,load_mW',...rows.map(r=>[r.id,r.load===0?'open':r.load,r.shade===1?'covered':'uncovered',r.light,r.seconds.toFixed(3),r.volts.toFixed(3),r.milliamps.toFixed(2),r.milliwatts.toFixed(2)].join(','))].join('\n');}
