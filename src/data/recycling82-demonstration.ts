export const recycling82DemonstrationPhases = ['usb', 'black', 'white', 'blue', 'green', 'clear', 'load', 'power', 'arm', 'insert', 'run'] as const;
export type R82DemoPhase = 'idle' | typeof recycling82DemonstrationPhases[number] | 'done' | 'stopped' | 'fault';
export type R82DemoAction = 'fit-usb' | 'logic-on' | 'black' | 'white' | 'blue' | 'green' | 'capture-black' | 'capture-white' | 'capture-blue' | 'capture-green' | 'clear' | 'load' | 'motor-on' | 'start' | 'insert' | 'stop';
export type R82Demonstration = { phase: R82DemoPhase; elapsed: number; entered: boolean; captured: boolean; sample: 0 | 1 | 2; message: string };
export type R82DemonstrationInput = {
  clean: boolean; usbReady: boolean; logicPowered: boolean; fresh: boolean; gateClosed: boolean;
  surface: 'reference' | 'tag' | null; reference: 'black' | 'white' | null; usable: boolean;
  onGate: boolean; calibration: { black: boolean; white: boolean; blue: boolean; green: boolean };
  empty: boolean; home: boolean; loaded: boolean; uploadFailed: boolean; motorReady: boolean;
  controller: { phase: string; reason: string; exitSeen: boolean; confirmed: number; rewards: number };
  collected: number | null;
};
export const recycling82DemonstrationRest = (): R82Demonstration => ({ phase: 'idle', elapsed: 0, entered: false, captured: false, sample: 0, message: 'Choose a miniature, then play a complete measured sorting demonstration.' });
export const recycling82DemonstrationActive = (phase: R82DemoPhase) => recycling82DemonstrationPhases.some(p => p === phase);
const messages: Record<typeof recycling82DemonstrationPhases[number], string> = {
  usb: 'Fitting both real USB plugs and powering the logic circuit.',
  black: 'Placing the matte black card under the fixed lamp, then measuring its reflected light.',
  white: 'Measuring the white reference under the same lamp.',
  blue: 'Presenting the blue-tagged bottle and waiting for it to rest on the closed gate.',
  green: 'Presenting the green-tagged can and measuring its settled tag.',
  clear: 'Removing the calibration sample and reference stand. Closing the empty gate and centring the chute.',
  load: 'Loading the matched browser controller through the observed USB power and data paths.',
  power: 'Enabling the separate servo source and checking the real motor, signal and detector paths.',
  arm: 'Arming one checked sorting cycle with the empty mechanism at home.',
  insert: 'Inserting one fresh miniature through the intake beam.',
  run: 'The real controller now measures, aims, releases and checks the exit. Follow the live explanation below.',
};
/** Only requests the same operations as the bench controls. Readiness, motion,
 * colour, exit confirmation and reward always come from the actual runtime. */
export function recycling82DemonstrationStep(previous: R82Demonstration, input: R82DemonstrationInput, ms: number, command?: { type: 'start'; sample: 0 | 1 | 2 } | { type: 'stop' }) {
  if (!Number.isFinite(ms) || ms < 0 || ms > 100) throw new RangeError('Invalid demonstration timestep.');
  let state = { ...previous }, actions: R82DemoAction[] = [];
  const fail = (message: string) => ({ state: { ...state, phase: 'fault' as const, message }, actions: ['stop'] as R82DemoAction[] });
  if (command?.type === 'stop' && recycling82DemonstrationActive(state.phase)) return { state: { ...state, phase: 'stopped' as const, message: 'Demonstration stopped. The controller is stopped too. Inspect the retained mechanism, or reset this demo for a fresh start.' }, actions: ['stop'] as R82DemoAction[] };
  if (command?.type === 'start' && state.phase === 'idle') {
    if (!input.clean) return fail('This bench has been changed. Reset the demo before playing a fresh demonstration.');
    state = { ...recycling82DemonstrationRest(), phase: 'usb', sample: command.sample };
  }
  if (!recycling82DemonstrationActive(state.phase)) return { state, actions };
  const phase = state.phase as typeof recycling82DemonstrationPhases[number];
  state.elapsed += ms; state.message = messages[phase];
  if (state.elapsed > 30000) return fail('A real preparation or passage check did not finish. Inspect the bench; reset explicitly after correcting it.');
  if (phase !== 'usb' && !input.logicPowered) return fail('Logic power was lost. The demonstration will not continue on a timer.');
  if (['arm', 'insert', 'run'].includes(phase) && input.controller.phase === 'fault') return fail(input.controller.reason);
  if (!state.entered) {
    state.entered = true;
    const entries: Partial<Record<typeof phase, R82DemoAction[]>> = { usb: ['fit-usb', 'logic-on'], black: ['black'], white: ['white'], blue: ['blue'], green: ['green'], clear: ['clear'], load: ['load'], power: ['motor-on'], arm: ['start'], insert: ['insert'] };
    actions = entries[phase] ?? [];
    return { state, actions };
  }
  let ready = false;
  if (['black', 'white', 'blue', 'green'].includes(phase)) {
    const key = phase as 'black' | 'white' | 'blue' | 'green', reference = key === 'black' || key === 'white';
    const measurable = input.fresh && input.usable && input.gateClosed && (reference ? input.surface === 'reference' && input.reference === key : input.surface === 'tag' && input.onGate);
    if (!state.captured && measurable && state.elapsed >= 1200) { state.captured = true; actions.push(('capture-' + key) as R82DemoAction); }
    ready = state.captured && input.calibration[key];
  } else if (phase === 'usb') ready = input.usbReady && input.logicPowered;
  else if (phase === 'clear') ready = input.empty && input.home;
  else if (phase === 'load') { if (input.uploadFailed) return fail('The actual teaching load failed. Inspect USB power/data and reset explicitly.'); ready = input.loaded; }
  else if (phase === 'power') ready = input.motorReady;
  else if (phase === 'arm') ready = input.controller.phase === 'reading';
  else if (phase === 'insert') ready = !input.empty;
  else if (phase === 'run' && input.controller.phase === 'complete') {
    if (!input.controller.exitSeen || input.controller.confirmed !== 1 || input.controller.rewards !== (state.sample === 2 ? 0 : 1) || input.collected !== state.sample) return fail('The completed controller result does not match the observed tray and exit. No demonstration success is inferred.');
    return { state: { ...state, phase: 'done' as const, message: state.sample === 2 ? 'The unknown tag returned through its confirmed exit. No point was awarded.' : 'The miniature reached its matching tray. The correct exit confirmed one passage and the controller awarded one point.' }, actions };
  }
  if (ready && state.elapsed >= 700) { state = { ...state, phase: recycling82DemonstrationPhases[recycling82DemonstrationPhases.indexOf(phase) + 1], elapsed: 0, entered: false, captured: false }; }
  return { state, actions };
}
