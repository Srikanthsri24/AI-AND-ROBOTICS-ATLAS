/** Reference for dual_axis_solar_tracker.ino. Inputs are simulated ADC/library
 * values, not a lux model, PWM-edge emulator or an electrical simulator. */
export type TrackerAdc = readonly [number, number, number, number];
export type TrackerInput = { light: TrackerAdc; temperature: number; humidity: number };
export type TrackerController = {
  pan: number; tilt: number; level: number; panError: number; tiltError: number;
  lastStep: number; lastReport: number; weatherReady: boolean;
  steps: number; reports: number; lines: readonly string[];
};
export const trackerSerialHeader = 'light,pan_error,tilt_error,pan_deg,tilt_deg,temp_C,humidity_pct';
export function trackerControllerSetup(weatherReady: boolean): TrackerController {
  return { pan: 90, tilt: 90, level: 0, panError: 0, tiltError: 0,
    lastStep: 0, lastReport: 0, weatherReady, steps: 0, reports: 0, lines: [trackerSerialHeader] };
}
export function trackerFollow(angle: number, error: number, direction: 1 | -1, low: number, high: number) {
  return Math.abs(error) <= 36 ? angle : Math.max(low, Math.min(high, angle + direction * (error > 0 ? 2 : -2)));
}
// AVR Print::printFloat adds rounding, then extracts digits; AVR double has
// float width. JS toFixed and host iostream use different tie behaviour.
const floatText = (value: number) => {
  if (Number.isNaN(value)) return 'nan';
  let n = Math.fround(value);
  if (Math.abs(n) > 4294967040) return 'ovf';
  const sign = n < 0 ? '-' : '';
  n = Math.fround(Math.abs(n) + Math.fround(.5 / 10));
  const whole = Math.trunc(n);
  const digit = Math.trunc(Math.fround(Math.fround(n - whole) * 10));
  return `${sign}${whole}.${digit}`;
};
export function trackerControllerLoop(state: TrackerController, now: number, input: TrackerInput): TrackerController {
  if (!Number.isInteger(now) || now < 0 || now > 0xffffffff) throw new RangeError('Use uint32 milliseconds');
  if (input.light.length !== 4 || input.light.some(n => !Number.isInteger(n) || n < 0 || n > 1023)) throw new RangeError('Use four 10-bit ADC counts');
  if ([input.temperature, input.humidity].some(n => !Number.isFinite(n) && !Number.isNaN(n))) throw new RangeError('Use finite weather readings or NaN for a failed read');
  let s = state;
  if (((now - s.lastStep) >>> 0) >= 50) {
    const [tl, tr, bl, br] = input.light;
    const level = Math.trunc((tl + tr + bl + br) / 4);
    const panError = Math.trunc((tr + br - tl - bl) / 2) || 0;
    const tiltError = Math.trunc((tl + tr - bl - br) / 2) || 0;
    s = { ...s, level, panError, tiltError, lastStep: now, steps: s.steps + 1,
      pan: level >= 140 ? trackerFollow(s.pan, panError, 1, 45, 135) : s.pan,
      tilt: level >= 140 ? trackerFollow(s.tilt, tiltError, 1, 55, 125) : s.tilt };
  }
  if (((now - s.lastReport) >>> 0) >= 1000) {
    const t = s.weatherReady ? input.temperature : NaN, h = s.weatherReady ? input.humidity : NaN;
    s = { ...s, lastReport: now, reports: s.reports + 1, lines: [...s.lines.slice(-63),
      `${s.level},${s.panError},${s.tiltError},${s.pan},${s.tilt},${floatText(t)},${floatText(h)}`] };
  }
  return s;
}
