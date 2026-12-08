export const roomReferenceGuides=[
 {id:'boards-01',label:'Arduino Uno',detail:'Arduino board family · Uno R3 in this build'},
 {id:'sensors-01',label:'SHT31 temperature sensing',detail:'Temperature sensor family · SHT31 in this build'},
 {id:'components-05',label:'Target potentiometer',detail:'Variable components · 10 kΩ target dial in this build'},
 {id:'components-11',label:'MOSFET fan control',detail:'Transistor family · switched fan return in this build'},
]as const;
export function roomReferenceHash(id:string,routeBase=''){if(!validRoomReferenceId(id))throw new RangeError('Unknown room reference guide.');return (routeBase?'#'+routeBase+'/reference/':'#/room-reference/')+id;}
export function validRoomReferenceId(id:string){const m=id.match(/^(boards|sensors|components)-(\d{2})$/);return !!m&&+m[2]>=1&&+m[2]<=({boards:30,sensors:50,components:40}as Record<string,number>)[m[1]];}
export function roomReferenceFromHash(hash:string,routeBase=''){const prefix=routeBase?'#'+routeBase+'/reference/':'#/room-reference/';if(!hash.startsWith(prefix))return null;const id=hash.slice(prefix.length);return validRoomReferenceId(id)?id:null;}
export function roomWorkshopViewHash(view:'assembly'|'working',routeBase=''){return routeBase?'#'+routeBase+'/'+view:view==='working'?'#/room-working':'#/room-assembly';}
export function roomWorkshopViewFromHash(hash:string,routeBase=''):'assembly'|'working'|null{return hash===roomWorkshopViewHash('assembly',routeBase)?'assembly':hash===roomWorkshopViewHash('working',routeBase)?'working':null;}
