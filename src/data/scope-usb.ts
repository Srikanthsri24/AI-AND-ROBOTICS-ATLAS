import{scopeRounded}from'./scope-workshop-wiring';
import{scopeStack}from'./scope-wrist-mount';
import{scopeBoardLayouts,scopeBoardPoint,type ScopePoint as P}from'./scope-workshop-boards';
export type ScopeUsbMotion={mini:number;host:number};
export type ScopeUsbSource='computer'|'bank';
const e=scopeBoardLayouts.nano.elements.find(e=>e.name==='J3')!,p=scopeBoardPoint('nano',e.x,e.y,scopeStack.nanoBottom+1.6);
/** Exact source footprint placement, authored mating envelope. Package +Z is
 * Nano +X after the source R90 transform. Heights are not manufacturer CAD. */
export const scopeMiniPackage={at:p,angle:Math.PI/2,front:-8.89,centreX:1.6};
export const scopeMiniFace:P=[p[0]-8.89,p[1],p[2]-1.6];
export const scopeHostFace:P=[-82.5,9,-55];
export const scopeUsbLength=350;
export function scopeUsbAdvance(before:ScopeUsbMotion,requested:boolean,dtMs:number):ScopeUsbMotion{for(const n of[before.mini,before.host])if(!Number.isFinite(n)||n<0||n>12)throw new RangeError('USB travel is 0–12 mm');if(!Number.isFinite(dtMs)||dtMs<0)throw new RangeError('Invalid USB delta');const d=Math.min(dtMs,50)*.016,m={...before},move=(k:keyof ScopeUsbMotion,to:number)=>m[k]+=Math.sign(to-m[k])*Math.min(d,Math.abs(to-m[k]));if(requested){if(m.mini>0)move('mini',0);else move('host',0);}else if(m.host<12)move('host',12);else move('mini',12);return m;}
export function scopeUsbStable(m:ScopeUsbMotion){return m.mini===0&&m.host===0;}
export function scopeUsbCurve(m:ScopeUsbMotion){for(const v of[m.mini,m.host])if(!Number.isFinite(v)||v<0||v>12)throw new RangeError('USB travel is 0–12 mm');const a:P=[scopeMiniFace[0]-8.8-m.mini,scopeMiniFace[1]+2,scopeMiniFace[2]],b:P=[scopeHostFace[0]+10+m.host,scopeHostFace[1],scopeHostFace[2]],route=(slack:number)=>scopeRounded([a,[a[0]-12,a[1],a[2]],[-65,-1.1,35+slack],[-95,-1.1,35+slack],[-65,-1.1,-10],[b[0]+12,b[1],b[2]],b],3);let lo=0,hi=200;if(route(lo).getLength()>scopeUsbLength||route(hi).getLength()<scopeUsbLength)throw new RangeError('USB service loop cannot reach');for(let i=0;i<27;i++){const mid=(lo+hi)/2;if(route(mid).getLength()<scopeUsbLength)lo=mid;else hi=mid;}return route((lo+hi)/2);}
export const scopeUsbParts=[
 {id:'scope-usb-mini-plug',label:'Five-contact Mini-B data plug',does:'A hollow tapered metal sleeve fits the classic Nano’s real source-positioned receptacle.',connects:'Its insulated bed carries source-footprint contacts J3/1 GND, J3/2 unused ID, J3/3 D+, J3/4 D− and J3/5 VBUS. The boot stays outside the shield. Connect this end before the source end; disconnect the source first.'},
 {id:'scope-usb-host-plug',label:'Four-contact USB-A source plug',does:'Seats in the modeled computer or compatible five-volt power-bank output.',connects:'The computer carries programming data and power. The bank is for a previously programmed bench demonstration. Both plugs must be fully seated for the workshop’s stable-power admission.'},
 {id:'scope-usb-cable',label:'350 mm USB service cord',does:'Keeps a fixed authored jacket length while the two plugs seat in order.',connects:'The service loop stays to the left of the wrist mount and retains slack. This browser illustration never reads a real USB device.'},
 {id:'scope-usb-source-body',label:'Computer / power-bank enclosure',does:'A hollow teaching enclosure holds the actual USB-A socket. Its feet rest on the bench.',connects:'Switch sources only with both cable ends removed. The bank must support low-current loads; it remains on the bench or in a pocket, not on the wrist.'},
 {id:'scope-usb-source-port',label:'Source USB-A socket and contacts',does:'An open metal shell, insulating tongue and four contacts receive the USB-A plug.',connects:'The four contact lanes remain separate. This authored mating envelope explains insertion and does not claim manufacturer dimensional certification.'},
 {id:'scope-usb-source-display',label:'Computer programming screen / bank indicator',does:'Shows the selected offline teaching source and its connection status.',connects:'Use Arduino C++ and Arduino IDE on your own computer for the real upload. A power bank cannot upload a sketch.'},
 {id:'scope-usb-source-input',label:'Computer keyboard / bank control',does:'Represents the source controls in the self-contained workshop.',connects:'The workshop performs a browser simulation. Real programming uses the downloadable wearable_scope.ino with the Adafruit SSD1306 and GFX libraries.'},
];
