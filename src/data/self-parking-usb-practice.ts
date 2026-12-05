import {parkingUsbTravel,type ParkingUsbPose} from './self-parking-usb';
export type ParkingUsbPractice={active:boolean;end:'a'|'b';withdrawal:number;target:0|6|10};
export const parkingUsbPracticeKey='atlas-parking-usb-practice-v1';
export function parkingUsbPracticeInitial():ParkingUsbPractice{return{active:false,end:'a',withdrawal:0,target:0};}
export function parkingUsbPracticeSeated(s:ParkingUsbPractice){return s.withdrawal===0&&s.target===0;}
export function parkingUsbPracticePose(s:ParkingUsbPractice):ParkingUsbPose{return{a:s.end==='a'?s.withdrawal:0,b:s.end==='b'?s.withdrawal:0};}
export function parkingUsbPracticeAdvance(s:ParkingUsbPractice,mm:number):ParkingUsbPractice{if(!Number.isFinite(mm)||mm<0||mm>1)throw new RangeError('Use bounded USB fitting travel');if(!s.active||s.withdrawal===s.target)return s;const next=s.withdrawal+Math.sign(s.target-s.withdrawal)*Math.min(mm,Math.abs(s.target-s.withdrawal));return{...s,withdrawal:Math.round(next*1000)/1000};}
export function parkingUsbPracticeChoose(s:ParkingUsbPractice,end:'a'|'b'):ParkingUsbPractice{if(!parkingUsbPracticeSeated(s))throw new Error('Refit the current plug before changing ends');return{...s,end};}
export function parkingUsbPracticeLeave(s:ParkingUsbPractice):ParkingUsbPractice{if(!parkingUsbPracticeSeated(s))throw new Error('Fully seat the USB plug before leaving');return{...s,active:false};}
export function parkingUsbPracticeSave(s:ParkingUsbPractice){if(s.withdrawal!==s.target)throw new Error('Save only settled USB checkpoints');return JSON.stringify({version:1,...s});}
export function parkingUsbPracticeRestore(raw:string|null):ParkingUsbPractice{try{const o=JSON.parse(raw??'null');if(o?.version!==1||typeof o.active!=='boolean'||!['a','b'].includes(o.end)||![0,parkingUsbTravel[o.end as 'a'|'b']].includes(o.withdrawal)||o.target!==o.withdrawal||(!o.active&&o.withdrawal!==0))return parkingUsbPracticeInitial();return{active:o.active,end:o.end,withdrawal:o.withdrawal,target:o.target};}catch{return parkingUsbPracticeInitial();}}
