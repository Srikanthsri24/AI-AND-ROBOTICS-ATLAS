import type { HorizonAssembly } from './horizon-mechanics';
import type { HorizonCircuitCheckpoint } from '../modules/HorizonCircuitStudy';
import { horizonMechanicalFits } from './horizon-mechanics';
import{horizonEvidenceValid,horizonExperiments}from'./horizon-learning';
import { horizonElectricalFits, horizonJumpers } from './horizon-circuit';

export const horizonCheckpointKey = 'atlas-horizon-guided-study-v1';
export type HorizonSaved = {
  chapter: 1 | 2;
  mechanics: HorizonAssembly;
  circuit?: HorizonCircuitCheckpoint;
};
const bounded = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const assemblyValid = (a: any, count: number) => a &&
  Number.isInteger(a.done) && bounded(a.done, 0, count) &&
  typeof a.active === 'boolean' && bounded(a.progress, 0, 1) && a.progress < 1 &&
  (a.active ? a.done < count : a.progress === 0);
const removable = new Set([
  'horizon-servo-plug', 'horizon-sensor-positive', 'horizon-sensor-signal',
  ...horizonJumpers.flatMap(j => ['horizon-wire-' + j.id + '-from', 'horizon-wire-' + j.id + '-to']),
]);
export const horizonCheckpointEncode = (s: HorizonSaved) => JSON.stringify({ version: 1, ...s });
/** Only physical progress and flash/UI choices are saved. USB/power, controller
 * RAM and running timers are deliberately absent; restored motion starts paused. */
export function horizonCheckpointDecode(raw: string): HorizonSaved | null {
  try {
    if (raw.length > 12000) return null;
    const s = JSON.parse(raw);
    if (s.version !== 1 || ![1, 2].includes(s.chapter) ||
      !assemblyValid(s.mechanics, horizonMechanicalFits.length) || s.mechanics.checked !== true) return null;
    const c = s.circuit;
    if ((s.chapter === 2 || c) && (s.mechanics.done !== horizonMechanicalFits.length || s.mechanics.active)) return null;
    if (c && (!assemblyValid(c.electrical, horizonElectricalFits.length) ||
      !bounded(c.pose, -60, 60) || !bounded(c.lamp, -60, 60) || !bounded(c.brightness, 0, 100) ||
      typeof c.loaded !== 'boolean' || c.loaded && c.electrical.done !== horizonElectricalFits.length ||
      typeof c.covered !== 'boolean' || typeof c.selected !== 'string' || c.selected.length > 100 ||
      c.withdrawn !== undefined && (!removable.has(c.withdrawn) || c.electrical.done !== horizonElectricalFits.length))) return null;
    if(c?.rows!==undefined&&(!Array.isArray(c.rows)||c.rows.length>horizonExperiments.length||c.rows.length>0&&c.electrical.done!==horizonElectricalFits.length||c.rows.some((r:any,i:number)=>!horizonEvidenceValid(r,i))))return null;
    return {
      chapter: s.chapter,
      mechanics: { checked: true, done: s.mechanics.done, active: s.mechanics.active, progress: s.mechanics.progress },
      ...(c ? { circuit: {
        electrical: { done: c.electrical.done, active: c.electrical.active, progress: c.electrical.progress },
        pose: c.pose, loaded: c.loaded, lamp: c.lamp, brightness: c.brightness,
        covered: c.covered, selected: c.selected, ...(c.rows?{rows:c.rows}:{}), ...(c.withdrawn ? { withdrawn: c.withdrawn } : {}),
      } } : {}),
    };
  } catch { return null; }
}
