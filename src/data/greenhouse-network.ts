import type {GreenhouseController} from './greenhouse-workshop-controller';

/** Direct private Ethernet only. These fitting phases will also drive the two
 * rendered RJ45 plugs; contact during insertion does not establish a link. */
export type GreenhouseNetworkFitting={shield:number;host:number};
export const greenhouseNetworkDefaults={host:'192.168.4.10',mask:'255.255.255.0',board:'192.168.4.20'} as const;
export type GreenhouseHostNetwork={address:string;mask:string};
function phase(n:number){if(!Number.isFinite(n)||n<0||n>1)throw new RangeError('Invalid Ethernet fitting phase');return n===1;}
export function greenhouseNetworkMated(f:GreenhouseNetworkFitting){const shield=phase(f.shield),host=phase(f.host);return shield&&host;}
export function greenhouseHostConfigured(host:GreenhouseHostNetwork){
 const octets=host.address.split('.');
 if(octets.length!==4||octets.some(n=>!/^\d{1,3}$/.test(n)||String(Number(n))!==n||Number(n)>255))return false;
 return octets.slice(0,3).join('.')==='192.168.4'&&Number(octets[3])>0&&Number(octets[3])<255&&Number(octets[3])!==20&&host.mask===greenhouseNetworkDefaults.mask;
}
export type GreenhouseTelemetryReading=Pick<GreenhouseController,'raw'|'moisture'|'celsius'|'valid'|'pump'|'fan'|'soak'>;
export type GreenhouseTelemetry={clockMs:number;nextPollMs:number;reachable:boolean;fresh:boolean;receivedAtMs:number|null;reading:GreenhouseTelemetryReading|null;requests:number};
export type GreenhouseTelemetryInput={fitting:GreenhouseNetworkFitting;host:GreenhouseHostNetwork;logicPowered:boolean;programLoaded:boolean;pageOpen:boolean;controller:GreenhouseController};
export const greenhouseTelemetryInitial=():GreenhouseTelemetry=>({clockMs:0,nextPollMs:0,reachable:false,fresh:false,receivedAtMs:null,reading:null,requests:0});
/** Model of the sketch's two-second page refresh. Never feeds a reading back
 * into local control: removing Ethernet must leave watering/ventilation alone.
 * Call with the current controller sample; elapsed intervals do not manufacture
 * historical packets from an unavailable earlier controller state. */
export function greenhouseTelemetryAdvance(previous:GreenhouseTelemetry,input:GreenhouseTelemetryInput,elapsedMs:number):GreenhouseTelemetry{
 if(!Number.isFinite(elapsedMs)||elapsedMs<0)throw new RangeError('Invalid telemetry interval');
 const clockMs=previous.clockMs+elapsedMs,reachable=greenhouseNetworkMated(input.fitting)&&greenhouseHostConfigured(input.host)&&input.logicPowered&&input.programLoaded&&input.pageOpen;
 if(!reachable)return {...previous,clockMs,reachable:false,fresh:false,nextPollMs:clockMs};
 if(!previous.reachable||clockMs>=previous.nextPollMs){
  const c=input.controller,reading={raw:c.raw,moisture:c.moisture,celsius:c.celsius,valid:c.valid,pump:c.pump,fan:c.fan,soak:c.soak};
  return {clockMs,nextPollMs:clockMs+2000,reachable:true,fresh:true,receivedAtMs:clockMs,reading,requests:previous.requests+1};
 }
 return {...previous,clockMs,reachable:true,fresh:previous.receivedAtMs!==null&&clockMs-previous.receivedAtMs<2000};
}
