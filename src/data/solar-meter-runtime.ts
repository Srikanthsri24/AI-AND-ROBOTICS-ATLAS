import{solarReading,type SolarLoad}from'./solar-meter';
import{solarMeterWires,solarMeterNet,solarMeterWiringStatus,type SolarWireId}from'./solar-meter-wiring';
import{solarMeterSessionInitial,solarMeterSessionAdvance,type SolarMeterSession}from'./solar-meter-controller';
export type SolarPhysical={usb:boolean;usbBusy:boolean;panelMated:boolean;shade:number;light:number;load:SolarLoad;loose:readonly SolarWireId[];clampsClosed:boolean};
export type SolarTarget={board:'none'|'uno'|'other';port:'none'|'workshop'};
export type SolarRuntime={programmed:boolean;uploading:boolean;uploadMs:number;session:SolarMeterSession;notice:string};
export const solarUploadDuration=1800;
export const solarRuntimeInitial=():SolarRuntime=>({programmed:false,uploading:false,uploadMs:0,session:solarMeterSessionInitial(),notice:'Connect USB, select Arduino Uno and the simulated USB port.'});
/** The source curve is illustrative; an electrically floating bus is unknown,
 * never an invented zero or an I2C transport error. */
export function solarCircuitReading(p:SolarPhysical){
 if(!Number.isFinite(p.light)||p.light<0||p.light>100||!Number.isFinite(p.shade)||p.shade<0||p.shade>1)throw new RangeError('Use bounded light and shade fractions');
 const options={load:p.load,mated:p.panelMated,usb:p.usb,loose:p.loose},status=solarMeterWiringStatus(options),net=(s:string)=>solarMeterNet(s,options),light=p.light*(1-p.shade),zero={volts:0,milliamps:0,milliwatts:0};
 const groundedLoad=p.load!==0&&net('ina:VIN-').has('strip:3')&&net(p.load===660?'strip:15':'strip:11').has('strip:17')&&net('ina:GND').has('strip:17');
 const panelReference=net('panel:-').has('ina:GND'),panelFeeds=net('panel:+').has('ina:VIN+');
 const reading=status.loadResistance!==null?solarReading(light,p.load):panelFeeds&&panelReference?solarReading(light,0):groundedLoad?zero:null;
 const retained=p.clampsClosed&&p.panelMated&&solarMeterWires(p.load).every(w=>!p.loose.includes(w.id)||(p.load===0&&w.id==='load-return'));
 return{...status,reading,light,retained,warning:reading===null?'The measurement bus has no defined reference or return. Simulation sampling is held until the circuit is restored.':!retained?'The circuit is not fully retained. Cover the panel and disconnect USB before changing connections.':''};
}
export function solarCanUpload(s:SolarRuntime,target:SolarTarget,p:SolarPhysical){return p.usb&&!p.usbBusy&&target.board==='uno'&&target.port==='workshop'&&!s.uploading;}
export function solarRuntimeUpload(s:SolarRuntime,target:SolarTarget,p:SolarPhysical):SolarRuntime{return solarCanUpload(s,target,p)?{...s,uploading:true,uploadMs:0,programmed:false,session:solarMeterSessionInitial(),notice:'Simulated Arduino C++ upload. This browser does not program a real board.'}:s;}
export function solarRuntimeReset(s:SolarRuntime):SolarRuntime{return{...s,session:solarMeterSessionInitial(),notice:s.programmed?'Controller reset: checking INA219 at 0x40 again.':s.notice};}
export function solarRuntimeAdvance(s:SolarRuntime,ms:number,target:SolarTarget,p:SolarPhysical):SolarRuntime{
 if(!Number.isFinite(ms)||ms<0||ms>100)throw new RangeError('Use 0–100 ms frames');let next=s,budget=ms;
 if(s.uploading){if(!p.usb||p.usbBusy||target.board!=='uno'||target.port!=='workshop')return{...s,uploading:false,uploadMs:0,programmed:false,session:solarMeterSessionInitial(),notice:'Upload cancelled: keep both USB plugs seated and the Uno target selected.'};const uploadMs=Math.min(solarUploadDuration,s.uploadMs+ms),done=uploadMs===solarUploadDuration;budget=Math.max(0,ms-(solarUploadDuration-s.uploadMs));next={...s,uploadMs,uploading:!done,programmed:done,notice:done?'Sketch prepared in this simulation. Open Serial Monitor at 115200 baud.':s.notice};}
 const circuit=solarCircuitReading(p);
 if(!p.usb)return{...next,session:solarMeterSessionInitial(),notice:next.programmed?'USB disconnected. The prepared sketch restarts after both plugs seat.':next.notice};
 if(!next.programmed)return{...next,session:solarMeterSessionInitial()};
 // A floating physical net cannot be assigned a trustworthy numerical input.
 // This explicit educational hold is not firmware or INA219 error behaviour.
 if(circuit.reading===null&&circuit.sensorReachable)return{...next,notice:circuit.warning};
 const reading=circuit.reading??{volts:0,milliamps:0,milliwatts:0};
 return{...next,session:solarMeterSessionAdvance(next.session,budget,{usb:p.usb,programmed:next.programmed,sensorFound:circuit.sensorReachable,reading:{...reading,voltageOk:circuit.sensorReachable,currentOk:circuit.sensorReachable}}),notice:circuit.warning||(next.session.controller?.halted?'Reset the controller after restoring the I²C wiring.':circuit.sensorReachable?'Sampling simulated voltage, current and power once per second.':'The I²C link is unavailable. Restore it before taking a new reading.')};
}
