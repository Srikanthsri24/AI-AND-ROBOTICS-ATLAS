/** Authored conservative wire-time model: 115200 baud, 8N1, no overlapping
 * sampling until the complete JPEG line has left the UART. Real FIFO buffering,
 * camera exposure and host scheduling are not emulated. */
export type TiltSerialTransfer={id:number;startUs:number;endUs:number|null;jpegBytes:number|null;hostContinuous:boolean};
export function tiltJpegWireBytes(bytes:number){if(!Number.isInteger(bytes)||bytes<1||bytes>32768)throw new RangeError('Invalid JPEG byte length');return 5+4*Math.ceil(bytes/3)+2}
export function tiltJpegWireUs(bytes:number){return Math.ceil(tiltJpegWireBytes(bytes)*10*1000000/115200)}
export function tiltSerialBegin(id:number,atUs:number,host:boolean):TiltSerialTransfer{return{id,startUs:atUs,endUs:null,jpegBytes:null,hostContinuous:host}}
export function tiltSerialFrame(t:TiltSerialTransfer,id:number,bytes:number){if(id!==t.id||t.endUs!==null)return t;return{...t,jpegBytes:bytes,endUs:t.startUs+tiltJpegWireUs(bytes)}}
