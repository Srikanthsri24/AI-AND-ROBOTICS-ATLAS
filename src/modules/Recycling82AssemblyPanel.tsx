import { recycling82AssemblyDuration, recycling82AssemblyLast, recycling82AssemblyStages, type R82AssemblyClock } from '../data/recycling82-assembly';
import type { R82AssemblySnapshot } from './Recycling82AssemblyRig';
const sections = [...new Set(recycling82AssemblyStages.map(s => s.section))];
export default function Recycling82AssemblyPanel({ snapshot: s, clock, onStage, onClock, onInspect, onOperate }: {
  snapshot: R82AssemblySnapshot; clock: R82AssemblyClock; onStage: (stage: number) => void;
  onClock: (change: 'pause' | 'finish') => void; onInspect: () => void; onOperate: () => void;
}) {
  const stage = recycling82AssemblyStages[s.stage], fit = s.settled && !s.missing.length && !s.misplaced.length && s.wireSeated;
  return <section className="rv82-assembly" aria-label="Guided recycling assembly">
    <span className="rv82-assembly-eyebrow">{stage.section} · Step {s.stage + 1} of {recycling82AssemblyStages.length}</span>
    <h2>{stage.title}</h2>
    <p className="rv82-note">Explore any step. Power &amp; test opens after the final actual-fit check; choosing a step does not record a student assessment.</p>
    <label>Assembly section<select value={stage.section} onChange={e => onStage(recycling82AssemblyStages.findIndex(s => s.section === e.target.value))}>{sections.map(section => <option key={section}>{section}</option>)}</select></label>
    <label>Assembly step<select value={s.stage} onChange={e => onStage(Number(e.target.value))}>{recycling82AssemblyStages.map((stage, i) => <option key={i} value={i}>{i + 1}. {stage.title}</option>)}</select></label>
    <progress aria-label="Current part placement" max={1} value={s.progress} />
    <nav aria-label="Assembly animation controls">
      <button disabled={s.settled} aria-pressed={clock.paused} onClick={() => onClock('pause')}>{clock.paused ? 'Resume placement' : 'Pause placement'}</button>
      <button disabled={s.settled} onClick={() => onClock('finish')}>Finish placement</button>
      <button onClick={() => onStage(s.stage)}>Replay placement</button>
      <button disabled={!s.settled} onClick={onInspect}>Inspect current part</button>
    </nav>
    <div className="rv82-assembly-instruction"><h3>Why this part matters</h3><p>{stage.why}</p></div>
    <div className="rv82-assembly-instruction"><h3>How to fit it</h3><p>{stage.how}</p></div>
    <div className="rv82-assembly-check"><h3>Check before moving on</h3><p>{stage.check}</p><p role="status">{!s.settled ? 'Placement in progress — watch the actual part.' : s.missing.length ? 'A required part is missing, hidden or incomplete. Restore it and replay this placement.' : s.misplaced.length ? 'A required part is not at its fitted position.' : !s.wireSeated ? 'The actual contacts do not yet establish this lead’s continuity.' : s.stage === recycling82AssemblyLast ? s.ready ? 'Actual-fit check passed. Calibration and programming come next.' : 'Final fit check has not passed. Inspect the parts and paths before powering.' : 'Current placement is fitted.'}</p>{stage.wire && <p className="rv82-note">Observed: {s.leads}/42 leads · {s.seated}/84 fitted contacts.</p>}</div>
    <nav aria-label="Assembly navigation"><button disabled={s.stage === 0} onClick={() => onStage(s.stage - 1)}>Previous step</button><button disabled={!fit || s.stage === recycling82AssemblyLast} onClick={() => onStage(s.stage + 1)}>Next step</button>{s.stage === recycling82AssemblyLast && <button className="rv82-assembly-operate" disabled={!s.ready} onClick={onOperate}>Open power &amp; test</button>}</nav>
    {s.uncovered.length > 0 && <p className="rv82-note" role="status">Some visible hardware is outside the assembly sequence. Restore the kit and repeat the final fit check before powering.</p>}
    <span className="rv82-note">Placement duration: {recycling82AssemblyDuration / 1000}s of animation time. Pause, replay or finish the current placement whenever you need.</span>
  </section>;
}
