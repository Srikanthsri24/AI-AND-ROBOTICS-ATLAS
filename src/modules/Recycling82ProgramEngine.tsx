import{recycling82ApplyServoPose}from'./recycling82-servo-actuation';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { recycling82ControllerRest, recycling82ControllerStep, recycling82PositionRequest, recycling82ServoStep, type R82ControllerInput, type R82ControllerState } from '../data/recycling82-controller';
export type R82BrowserProgram = { loaded: boolean; command?: 'load' | 'start' | 'stop' | 'reset' };
export type R82RuntimeSignals = Omit<R82ControllerInput, 'storedProgram' | 'action'> & { usbData: boolean; opticalSamples: { ms:number; intake:R82ControllerInput['intake']; exits:R82ControllerInput['exits'] }[] };
export default function Recycling82ProgramEngine({ program, signals, onState, onAngles }: {
  program: { current: R82BrowserProgram }; signals: { current: R82RuntimeSignals | null };
  onState: (state: R82ControllerState, loaded: boolean, notice: string) => void;
  onAngles: (hold: number, swivel: number) => void;
}) {
  const state = useRef(recycling82ControllerRest()), last = useRef(''), notice = useRef('Load the local browser controller through the fitted USB connection.');
  useFrame(({scene}, dt) => {
    const input = signals.current;
    if (!input) return;
    let action = program.current.command;
    delete program.current.command;
    if (action === 'load') {
      if (input.logicPowered && input.usbData) {
        program.current.loaded = true;
        notice.current = 'Browser controller loaded. This runs locally; Arduino firmware upload is not implemented yet.';
      } else notice.current = 'Fit both USB plugs and enable computer output; power and both data contacts are required.';
      action = undefined;
    }
    const ms = Math.min(dt, .04) * 1000;
    for(const [index,sample]of input.opticalSamples.entries())state.current = recycling82ControllerStep(state.current, { ...input, intake:sample.intake,exits:sample.exits,storedProgram: program.current.loaded, action:index===0?action:undefined }, sample.ms);
    const target = recycling82PositionRequest(state.current);
    const root=scene.getObjectByName('rv82-mechanical-kit');
    if (target && root) recycling82ApplyServoPose(root,
      recycling82ServoStep(input.hold.angle, target.hold, input.hold.ready, ms),
      recycling82ServoStep(input.swivel.angle, target.swivel, input.swivel.ready, ms),
    );
    (window as any).__recycling82Program = { loaded: program.current.loaded, state: state.current, target, signals: input };
    const key = JSON.stringify([program.current.loaded, state.current.phase, state.current.route, state.current.reason, state.current.confirmed, state.current.rewards, notice.current]);
    if (key !== last.current) { if(!target&&!action&&Number.isFinite(input.hold.angle)&&Number.isFinite(input.swivel.angle))onAngles(input.hold.angle,input.swivel.angle); last.current = key; onState({ ...state.current }, program.current.loaded, notice.current); }
  });
  return null;
}
