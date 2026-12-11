import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { recycling82DemonstrationRest, recycling82DemonstrationStep, type R82DemoAction, type R82Demonstration, type R82DemonstrationInput } from '../data/recycling82-demonstration';
export type R82DemoCommand = { type: 'start'; sample: 0 | 1 | 2 } | { type: 'stop' };
export default function Recycling82DemoDirector({ command, read, act, report }: { command: RefObject<R82DemoCommand | null>; read: () => R82DemonstrationInput; act: (action: R82DemoAction) => void; report: (state: R82Demonstration) => void }) {
  const state = useRef(recycling82DemonstrationRest()), key = useRef('');
  useFrame((_, dt) => {
    const input = read(), result = recycling82DemonstrationStep(state.current, input, Math.min(dt, .04) * 1000, command.current ?? undefined);
    command.current = null; state.current = result.state;
    for (const action of result.actions) act(action);
    const next = JSON.stringify([state.current.phase, state.current.message]);
    if (next !== key.current) { key.current = next; report({ ...state.current }); }
    (window as any).__recycling82Demonstration = { state: state.current, input };
  });
  return null;
}
