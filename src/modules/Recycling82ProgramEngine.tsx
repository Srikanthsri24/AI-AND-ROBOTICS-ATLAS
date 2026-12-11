import{recycling82UploadRest,recycling82UploadStart,recycling82UploadStep,type R82Upload}from'../data/recycling82-upload';
import{recycling82ApplyServoPose}from'./recycling82-servo-actuation';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { recycling82ControllerRest, recycling82ControllerStep, recycling82PositionRequest, recycling82ServoStep, type R82ControllerInput, type R82ControllerState } from '../data/recycling82-controller';
export type R82BrowserProgram = { loaded: boolean; phase?:R82ControllerState['phase']; command?: 'load' | 'start' | 'stop' | 'reset' };
export type R82RuntimeSignals = Omit<R82ControllerInput, 'storedProgram' | 'action'> & { usbData: boolean; opticalSamples: { ms:number; intake:R82ControllerInput['intake']; exits:R82ControllerInput['exits'] }[] };
export default function Recycling82ProgramEngine({ program, signals, onState, onAngles }: {
  program: { current: R82BrowserProgram }; signals: { current: R82RuntimeSignals | null };
  onState: (state: R82ControllerState, loaded: boolean, notice: string, upload:R82Upload) => void;
  onAngles: (hold: number, swivel: number) => void;
}) {
  const state = useRef(recycling82ControllerRest()), last = useRef(''), upload=useRef(recycling82UploadRest());
  useFrame(({scene}, dt) => {
    const input = signals.current;
    if (!input) return;
    let action = program.current.command;
    delete program.current.command;
    if(action==='load'){upload.current=recycling82UploadStart(input.logicPowered,input.usbData);program.current.loaded=false;action=undefined;}
    const ms=Math.min(dt,.04)*1000;
    upload.current=recycling82UploadStep(upload.current,ms,input.logicPowered,input.usbData);
    program.current.loaded=upload.current.stored;
    for(const [index,sample]of input.opticalSamples.entries())state.current = recycling82ControllerStep(state.current, { ...input, intake:sample.intake,exits:sample.exits,storedProgram: program.current.loaded, action:index===0?action:undefined }, sample.ms);
    program.current.phase=state.current.phase;
    const target = recycling82PositionRequest(state.current);
    const root=scene.getObjectByName('rv82-mechanical-kit');
    if (target && root) recycling82ApplyServoPose(root,
      recycling82ServoStep(input.hold.angle, target.hold, input.hold.ready, ms),
      recycling82ServoStep(input.swivel.angle, target.swivel, input.swivel.ready, ms),
    );
    (window as any).__recycling82Program = { loaded: program.current.loaded, state: state.current, upload:upload.current,target, signals: input };
    const key = JSON.stringify([program.current.loaded, state.current.phase, state.current.route, state.current.reason, state.current.confirmed, state.current.rewards, upload.current.phase,Math.round(upload.current.elapsed),upload.current.message]);
    if (key !== last.current) { if(!target&&Number.isFinite(input.hold.angle)&&Number.isFinite(input.swivel.angle))onAngles(input.hold.angle,input.swivel.angle); last.current = key; onState({ ...state.current }, program.current.loaded, upload.current.message,{...upload.current}); }
  });
  return null;
}
