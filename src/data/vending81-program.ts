import { vendingLanes } from './four-slot-vending';

/** Classroom token dispenser: six active-low inputs, four servo commands.
 * Signal levels are supplied by the rendered contact/optical observers later.
 * This controller never declares a can delivered from an animation timer. */
export const vending81Timing = { debounce: 18, opticalDebounce: 3, gate: 650, returnSettle: 220, timeout: 1600 } as const;
export const vending81Pins = { token: 'D2', chute: 'D3', buttons: ['D4','D5','D6','D7'], servos: ['D8','D9','D10','D11'] } as const;
export type Vending81Input = { raw: boolean; stable: boolean; since: number };
export type Vending81Program = {
  initialized: boolean;
  phase: 'boot'|'ready'|'vending'|'locked'|'fault';
  credit: number;
  stock: number[];
  inputs: Vending81Input[];
  lane: number|null;
  started: number;
  closeRequested: boolean;
  confirmed: boolean;
  tokens: number;
  sales: number;
  lastSale: number|null;
  event: 'none'|'ready'|'token'|'opening'|'closing'|'sold'|'insufficient'|'empty'|'blocked'|'timeout'|'locked'|'fault';
  reason: string;
};
const elapsed = (now: number, then: number) => (now - then) >>> 0;
export function vending81Rest(): Vending81Program {
  return { initialized:false, phase:'boot', credit:0, stock:[2,2,2,2], inputs:Array.from({length:6},()=>({raw:false,stable:false,since:0})), lane:null, started:0, closeRequested:true, confirmed:false, tokens:0, sales:0, lastSale:null, event:'none', reason:'Fit the circuit, load two dummy cans per lane, then power and program the Uno.' };
}
export function vending81Commands(s: Vending81Program) {
  return vendingLanes.map((_,i)=>s.phase==='vending' && s.lane===i && !s.closeRequested ? 120 : 90);
}
/** A physical INPUT_PULLUP cannot diagnose every missing wire. null is a known
 * browser-model contact fault, kept separate from a physical HIGH level. */
export function vending81Step(previous: Vending81Program, input: {running:boolean; levels:readonly (boolean|null)[]}, now:number): Vending81Program {
  if (!Number.isInteger(now)||now<0||now>0xffffffff) throw new RangeError('Expected uint32 millis');
  if (input.levels.length!==6||input.levels.some(v=>v!==null&&typeof v!=='boolean')) throw new RangeError('Expected token, chute and four switch levels');
  if (!input.running) return vending81Rest();
  if (input.levels.some(v=>v===null)) return {...previous, inputs:previous.inputs.map(v=>({...v})), stock:[...previous.stock], initialized:false, phase:'fault', lane:null, closeRequested:true, confirmed:false, event:'fault', reason:'A known modeled input connection is open. Inspect and reset the classroom kit.'};
  if (!previous.initialized) {
    const fault=previous.phase==='fault';
    return {...previous, initialized:true, stock:[...previous.stock], inputs:input.levels.map(value=>({raw:!!value,stable:!!value,since:now})), phase:fault?'locked':'ready', lane:null, closeRequested:true, event:fault?'locked':'ready', reason:fault?'Connection restored. Inspect and reset before dispensing.':'Ready: insert a classroom token, then choose a lane.'};
  }
  const s:Vending81Program={...previous, stock:[...previous.stock], inputs:previous.inputs.map(v=>({...v})), event:'none'};
  const edges=input.levels.map((value,i)=>{
    const channel=s.inputs[i];
    if (value!==channel.raw) { channel.raw=!!value; channel.since=now; }
    if (channel.raw===channel.stable||elapsed(now,channel.since)<(i<2?vending81Timing.opticalDebounce:vending81Timing.debounce)) return false;
    channel.stable=channel.raw;
    return channel.stable;
  });
  if (edges[0]) {
    s.credit=Math.min(12,s.credit+1); s.tokens++;
    s.event='token'; s.reason=s.phase==='locked'?'Token counted; dispensing remains locked.':'Token passage accepted. Credit: '+s.credit+'.';
  }
  if (s.phase==='vending'&&s.lane!==null) {
    const age=elapsed(now,s.started), lane=s.lane;
    if (edges[1]&&age<=vending81Timing.timeout) s.confirmed=true;
    if (!s.closeRequested&&age>=vending81Timing.gate) {
      s.closeRequested=true; s.event='closing'; s.reason='Return the two-stop gate; wait for the mechanism to settle.';
    }
    // A return interval prevents a fresh selection from reopening a gate while
    // its lower stop is still moving back. Confirmation alone is insufficient.
    if (s.confirmed&&age>=vending81Timing.gate+vending81Timing.returnSettle) {
      s.credit-=vendingLanes[lane].price; s.stock[lane]--; s.sales++; s.lastSale=lane;
      s.lane=null; s.phase='ready'; s.event='sold'; s.reason=vendingLanes[lane].name+' chute passage confirmed. Credit and stock updated.';
    } else if (age>=vending81Timing.timeout) {
      s.lane=null; s.phase='locked'; s.closeRequested=true;
      s.event='timeout'; s.reason='No timely chute confirmation. Credit retained; inspect the mechanism with power off.';
    }
  }
  for (let i=0;i<4;i++) {
    if (!edges[2+i]||s.phase==='vending') continue;
    if (s.phase==='locked'||s.phase==='fault') { s.event='locked'; s.reason='Dispensing locked. Clear and reload the unpowered model before reset.'; }
    else if (s.inputs[1].raw||s.inputs[1].stable) { s.phase='locked'; s.event='blocked'; s.reason='Chute already obstructed. Credit retained; dispensing locked.'; }
    else if (s.stock[i]===0) { s.event='empty'; s.reason=vendingLanes[i].name+' lane is empty.'; }
    else if (s.credit<vendingLanes[i].price) { s.event='insufficient'; s.reason=vendingLanes[i].name+' needs '+vendingLanes[i].price+' classroom credits.'; }
    else { s.phase='vending'; s.lane=i; s.started=now; s.closeRequested=false; s.confirmed=false; s.event='opening'; s.reason='Open '+vendingLanes[i].name+': the upper stop holds the next can while the lower stop releases one.'; }
  }
  return s;
}
