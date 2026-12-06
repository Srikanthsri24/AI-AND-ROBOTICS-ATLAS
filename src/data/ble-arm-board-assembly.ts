import {raArmBoardMounts} from './rover-arm-electronics';
import {bleArmRadioAt} from './ble-arm-logic-harness';
import {bluetoothBoardLayouts,bluetoothBoardPoint} from './bluetooth-board-geometry';
import {raArmMechanicalFits,type RaArmAssembly} from './rover-arm-assembly';
export const bleArmBoards=['uno','pca','radio'] as const;
export type BleArmBoard=typeof bleArmBoards[number];
export const bleArmBoardNames:Record<BleArmBoard,string>={uno:'Arduino Uno R3',pca:'PCA9685 PWM driver',radio:'Bluefruit LE UART'};
export const bleArmBoardMounts=[...raArmBoardMounts,...bluetoothBoardLayouts.bluefruit.elements.filter(e=>e.package.startsWith('MOUNTING')).map(e=>{const p=bluetoothBoardPoint('bluefruit',+e.x,+e.y);return{board:'radio' as const,x:bleArmRadioAt[0]+p[0]/.03,z:bleArmRadioAt[2]+p[2]/.03};})];
export const bleArmBoardFits=bleArmBoards.flatMap(board=>{
 const name=bleArmBoardNames[board],access=board==='uno'?'USB socket and headers':board==='pca'?'I²C, signal and supply terminals':'UART header and antenna area',count=bleArmBoardMounts.filter(p=>p.board===board).length;
 return[
  {id:board+'-spacers',board,part:`ble-arm-${board}-spacers`,title:name+' · place insulating spacers',instruction:`Place the ${count} hollow spacers around the matching fixture holes. Leave their centre bores open.`,why:'The spacers keep underside solder joints above the fixture and support the board without bending it.',check:'Every spacer sits flat and lines up with a real PCB mounting hole.'},
  {id:board+'-board',board,part:board==='uno'?'ble-arm-uno-pcb':board==='pca'?'ra-pca-board':'ble-arm-radio-pcb',title:name+' · lower the board',instruction:`Hold the PCB by its edges and lower its ${count} mounting holes onto the spacers. Keep the ${access} accessible.`,why:board==='uno'?'The Uno receives phone commands and sends six independent position requests to the PWM driver.':board==='pca'?'This driver produces the six independent servo pulse outputs. Its logic supply and motor V+ supply remain separate.':'The radio receives phone UART data and passes command bytes to the Uno; it does not drive the servos directly.',check:'The board sits flat on all supports and each mounting bore remains open.'},
  {id:board+'-fasteners',board,part:`ble-arm-${board}-fasteners`,title:name+' · insert screws and washers',instruction:`Insert ${count} screws through the washers, PCB holes, hollow spacers and fixture bores.`,why:'The screw path retains the whole support stack without using a socket or solder joint as a mounting point.',check:'Each washer bears on its mounting ring and every screw passes freely through the aligned holes.'},
  {id:board+'-nuts',board,part:`ble-arm-${board}-nuts`,title:name+' · retain underneath',instruction:`Fit the ${count} nuts from underneath while holding the upper screw heads. Tighten evenly without crushing the PCB or spacers.`,why:'The lower nuts and upper washers hold the board-and-spacer stack against the fixture.',check:'All supports stay seated, the PCB remains flat and nearby connectors remain accessible.'},
 ];
});
export type BleArmBoardAssembly={completed:readonly string[];active:string|null;progress:number};
export const bleArmBoardAssemblyInitial=():BleArmBoardAssembly=>({completed:[],active:null,progress:0});
export function bleArmBoardFitStart(s:BleArmBoardAssembly,id:string,mechanics:RaArmAssembly,power:{usb:boolean;servoSupply:boolean}):BleArmBoardAssembly{
 if(power.usb||power.servoSupply)throw new Error('Disconnect both sources before mounting controllers');
 if(mechanics.active||raArmMechanicalFits.some(f=>!mechanics.completed.includes(f.id)))throw new Error('Finish the mechanical assembly before mounting controllers');
 const index=bleArmBoardFits.findIndex(f=>f.id===id);if(index<0)throw new RangeError('Unknown controller fitting');
 if(s.active||s.completed.includes(id)||bleArmBoardFits.slice(0,index).some(f=>!s.completed.includes(f.id)))throw new Error('Fit the controllers in the displayed order');
 return{...s,active:id,progress:0};
}
export function bleArmBoardFitAdvance(s:BleArmBoardAssembly,ms:number):BleArmBoardAssembly{
 if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid controller fitting interval');if(!s.active)return s;
 const progress=Math.min(1,s.progress+ms/1000);return progress>=1-1e-12?{completed:[...s.completed,s.active],active:null,progress:0}:{...s,progress};
}
export function bleArmBoardPart(s:BleArmBoardAssembly,part:string){const fit=bleArmBoardFits.find(f=>f.part===part);return fit?{visible:s.completed.includes(fit.id)||s.active===fit.id,progress:s.completed.includes(fit.id)?1:s.active===fit.id?s.progress:0}:{visible:false,progress:0};}
export const bleArmSecuredBoards=(s:BleArmBoardAssembly)=>bleArmBoards.filter(board=>bleArmBoardFits.filter(f=>f.board===board).every(f=>s.completed.includes(f.id)));
