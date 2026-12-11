import type { R82ControllerState } from '../data/recycling82-controller';
import { recycling82DemoStory, recycling82StorySteps } from '../data/recycling82-demo-story';
export default function Recycling82DemoCoach(props: { logicPowered: boolean; loaded: boolean; calibrated: boolean; motorPowered: boolean; state: R82ControllerState; onStation: () => void; onOverview: () => void }) {
  const story = recycling82DemoStory(props);
  return <section className="rv82-demo-coach" aria-label="Live sorting explanation">
    <div className="rv82-demo-storyline" aria-label="Sorting sequence">{recycling82StorySteps.map((name, i) => <span key={name} aria-current={i === story.step ? 'step' : undefined}><b>{i + 1}</b>{name}</span>)}</div>
    <div className="rv82-demo-story-content"><div role="status" aria-live="polite"><p className="rv82-demo-eyebrow">WHAT IS HAPPENING NOW</p><h2>{story.title}</h2><p>{story.explanation}</p><p className="rv82-demo-next"><strong>Your next observation</strong>{story.next}</p></div>
      <div className="rv82-demo-score"><span>Confirmed passages<strong>{props.state.confirmed}</strong></span><span>Earned points<strong>{props.state.rewards}</strong></span><small>A learned blue/green tag earns a point only after the correct exit beam confirms its passage.</small></div>
    </div>
    <nav aria-label="Demo observation cameras"><button onClick={props.onStation}>See the tag reader</button><button onClick={props.onOverview}>Follow the whole machine</button></nav>
  </section>;
}
