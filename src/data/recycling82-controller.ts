import type { R82Classification } from './recycling82-calibration';

export type R82Route = 0 | 1 | 2;
export type R82Phase = 'off' | 'idle' | 'reading' | 'aiming' | 'releasing' | 'confirming' | 'closing' | 'homing' | 'complete' | 'fault';
export type R82Detector = { available: boolean; blocked: boolean };
export type R82ControllerInput = {
  logicPowered: boolean;
  storedProgram: boolean;
  calibrated: boolean;
  intake: R82Detector;
  exits: readonly [R82Detector, R82Detector, R82Detector];
  colour: Pick<R82Classification, 'label' | 'confidence'>;
  hold: { ready: boolean; angle: number };
  swivel: { ready: boolean; angle: number };
  action?: 'start' | 'stop' | 'reset';
};
export type R82ControllerState = {
  phase: R82Phase;
  elapsed: number;
  stable: number;
  candidate: 'blue' | 'green' | 'unknown' | null;
  route: R82Route | null;
  exitSeen: boolean;
  intakeSeen: boolean;
  clearMs: number;
  rewards: number;
  confirmed: number;
  reason: string;
};
export type R82PositionRequest = { hold: number; swivel: number };
export const recycling82ControllerRest = (): R82ControllerState => ({
  phase: 'off', elapsed: 0, stable: 0, candidate: null, route: null,
  exitSeen: false, intakeSeen: false, clearMs: 0, rewards: 0, confirmed: 0, reason: 'Load the program and supply logic power.',
});
export const recycling82RouteAngles = [-35, 0, 35] as const;
const active = (phase: R82Phase) => !['off', 'idle', 'complete', 'fault'].includes(phase);
const enter = (s: R82ControllerState, phase: R82Phase, reason: string): R82ControllerState => ({ ...s, phase, reason, elapsed: 0, stable: 0 });
const fault = (s: R82ControllerState, reason: string) => enter(s, 'fault', reason);
const near = (a: number, b: number) => Number.isFinite(a) && Math.abs(a - b) <= Math.fround(.6);

/** One transaction uses powered detector levels, measured colour and observed
 * load angles. No sample ID, UI route, collection flag or animation clock can
 * supply exit confirmation. Call with bounded, monotonic elapsed milliseconds. */
export function recycling82ControllerStep(previous: R82ControllerState, input: R82ControllerInput, dt: number): R82ControllerState {
  if (!Number.isFinite(dt) || dt < 0 || dt > 100) throw new RangeError('Controller steps require 0–100 ms.');
  let s = { ...previous, elapsed: previous.elapsed + dt };
  if (!input.logicPowered || !input.storedProgram) {
    return { ...recycling82ControllerRest(), rewards: s.rewards, confirmed: s.confirmed,
      reason: input.logicPowered ? 'The sorting program is not stored.' : 'Logic power is unavailable; restart after recovery.' };
  }
  if (input.action === 'reset' || input.action === 'stop') return enter({ ...s, route: null, candidate: null, exitSeen: false, intakeSeen: false, clearMs: 0 }, 'idle', 'Stopped. Check the rig before starting a new cycle.');
  if (s.phase === 'off') s = enter(s, 'idle', 'Ready for a checked start.');
  const paths = input.hold.ready && input.swivel.ready && Number.isFinite(input.hold.angle) && Number.isFinite(input.swivel.angle);
  const detectors = input.intake.available && input.exits.every(d => d.available);
  if (active(s.phase)) {
    if (!paths) return fault(s, 'A servo power, reference, signal or mechanical coupling is unavailable.');
    if (!detectors) return fault(s, 'A powered detector path is unavailable. Repair it before restarting.');
    if (!input.calibrated) return fault(s, 'Calibration changed during the cycle. Recalibrate and restart.');
  }
  if (input.action === 'start' && ['idle', 'complete'].includes(s.phase)) {
    if (!paths || !detectors || !input.calibrated) return { ...s, reason: 'Start requires both fitted drives, four powered detectors and complete calibration.' };
    if (!near(input.hold.angle, 0) || !near(input.swivel.angle, 0)) return { ...s, reason: 'Manually close the empty gate and centre the trough before starting.' };
    if (input.exits.some(d => d.blocked)) return { ...s, reason: 'Clear all three exit beams before starting.' };
    s = enter({ ...s, route: null, candidate: null, exitSeen: false, intakeSeen: false, clearMs: 0 }, 'reading', 'Waiting for a sample at the intake beam.');
  }
  if (s.phase === 'reading') {
    if (input.intake.blocked) {
      s.intakeSeen = true; s.clearMs = 0; s.stable = 0; s.candidate = null;
      return s.elapsed > 2500 ? fault(s, 'The intake stayed obstructed. Clear the entry before restarting.') : { ...s, reason: 'Entry detected. Wait for the sample to clear the upper beam.' };
    }
    if (!s.intakeSeen) return { ...s, elapsed: 0, stable: 0, candidate: null, reason: 'Armed. Place one new sample through the upper intake beam.' };
    s.clearMs += dt;
    if (s.clearMs < 250) return { ...s, reason: 'Entry beam clear. Let the sample settle on the hold floor.' };
    if (!near(input.hold.angle, 0)) return fault(s, 'The hold floor opened before colour measurement.');
    if (input.colour.label === 'unavailable' || input.colour.label === 'uncalibrated') return fault(s, 'A usable calibrated colour response is required.');
    const candidate = input.colour.label === 'blue' || input.colour.label === 'green' ? input.colour.label : 'unknown';
    const trustworthy = candidate === 'unknown' || input.colour.confidence >= Math.fround(.65);
    s.stable = trustworthy && s.candidate === candidate ? s.stable + dt : 0;
    s.candidate = trustworthy ? candidate : null;
    s.reason = 'Hold still while the measured colour settles.';
    if (s.stable >= 400) return enter({ ...s, route: candidate === 'blue' ? 0 : candidate === 'green' ? 1 : 2 }, 'aiming', candidate === 'unknown' ? 'Unrecognised surface: aim at the return tray.' : 'Measured ' + candidate + ' tag: align its receiving chute.');
    if (s.elapsed > 2500) return fault(s, 'The colour reading did not settle. Check the lamp, tag and receiver view.');
  } else if (s.phase === 'aiming') {
    if (!near(input.hold.angle, 0)) return fault(s, 'Keep the hold floor closed while the trough moves.');
    if (input.exits.some(d => d.blocked)) return fault(s, 'An exit became obstructed before release.');
    s.stable = near(input.swivel.angle, recycling82RouteAngles[s.route!]) ? s.stable + dt : 0;
    if (s.stable >= 180) return enter(s, 'releasing', 'Trough aligned. Open the hold floor.');
    if (s.elapsed > 2500) return fault(s, 'The trough did not reach its observed target angle.');
  } else if (s.phase === 'releasing' || s.phase === 'confirming') {
    if (!near(input.swivel.angle, recycling82RouteAngles[s.route!])) return fault(s, 'The trough moved away from its receiving chute.');
    if (input.exits.some((d, i) => i !== s.route && d.blocked)) return fault(s, 'A different exit beam was interrupted; no reward is issued.');
    if (near(input.hold.angle, 35) && !input.intake.blocked && s.phase === 'releasing') s = enter(s, 'confirming', 'Sample released. Waiting for its exit beam.');
    if (input.exits[s.route!].blocked) s.exitSeen = true;
    // An actual block followed by clear is mandatory; a timer cannot award.
    s.stable = s.phase === 'confirming' && s.exitSeen && !input.exits[s.route!].blocked ? s.stable + dt : 0;
    if (s.stable >= 80) return enter(s, 'closing', 'Exit interruption and clearance confirmed. Close the hold floor.');
    if (s.elapsed > 7000) return fault(s, 'No complete exit passage was confirmed. Inspect the chute for a jam.');
  } else if (s.phase === 'closing') {
    if (input.intake.blocked) return fault(s, 'The intake is obstructed while closing. Inspect the hold floor.');
    if (near(input.hold.angle, 0)) return enter(s, 'homing', 'Hold floor closed. Return the empty trough to centre.');
    if (s.elapsed > 2500) return fault(s, 'The hold floor did not close.');
  } else if (s.phase === 'homing') {
    if (input.intake.blocked || input.exits.some(d => d.blocked)) return fault(s, 'A detector was interrupted while returning home. Inspect the rig.');
    if (near(input.swivel.angle, 0)) return enter({ ...s, confirmed: s.confirmed + 1, rewards: s.rewards + (s.route === 2 ? 0 : 1) }, 'complete', s.route === 2 ? 'Return passage confirmed. No recycling point awarded.' : 'Recycling passage confirmed. One point awarded.');
    if (s.elapsed > 2500) return fault(s, 'The trough did not return to centre.');
  }
  return s;
}

/** Desired angles only. The actuator must separately require observed powered
 * electrical paths and fitted couplings, and limit its angular speed. */
export function recycling82PositionRequest(state: R82ControllerState): R82PositionRequest | null {
  if (!active(state.phase)) return null;
  return {
    hold: ['releasing', 'confirming'].includes(state.phase) ? 35 : 0,
    swivel: state.phase === 'reading' || state.phase === 'homing' ? 0 : recycling82RouteAngles[state.route ?? 1],
  };
}
export function recycling82ServoStep(actual: number, requested: number, admitted: boolean, dt: number) {
  if (!Number.isFinite(actual) || !Number.isFinite(requested) || !Number.isFinite(dt) || dt < 0 || dt > 100) throw new RangeError('Invalid servo step.');
  if (!admitted) return actual;
  const limit = 60 * dt / 1000;
  return actual + Math.max(-limit, Math.min(limit, requested - actual));
}
