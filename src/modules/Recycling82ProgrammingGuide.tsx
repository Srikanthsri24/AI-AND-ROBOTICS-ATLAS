import Firmware from './Recycling82FirmwarePanel';
import { recycling82GuidedBuild, recycling82ProgrammingSteps } from '../data/recycling82-guide-content';
import './recycling82-study.css';
export default function Recycling82ProgrammingGuide() {
  return <div className="gp-guide gp-program">
    <div className="gp-program-meta"><div><span>Language</span><strong>Arduino C++</strong></div><div><span>Board and tools</span><strong>Uno R3 · Arduino IDE · Servo · Adafruit APDS9960 + BusIO · Serial 115200 baud</strong></div></div>
    <div className="gp-program-grid">
      <section className="gp-program-card"><h3>From the unpowered kit to a confirmed passage</h3>
        <ol className="gp-program-steps">{recycling82ProgrammingSteps.map(([title, text]) => <li key={title}><strong>{title}.</strong> {text}</li>)}</ol>
        <div className="gp-check"><div><strong>Expected result</strong><p>{recycling82GuidedBuild.test}</p></div></div>
      </section>
      <section className="gp-program-card"><h3>What the program decides</h3>
        <p>Black and white references normalize the observed colour response. The program compares that response with the two taught bands. The closed floor holds the miniature while the tray aims at −35°, 0° or +35°. Its corresponding exit must first block and then clear. A timer or a selected bin label cannot award a point.</p>
        <div className="gp-table"><table><caption>One new sample per armed cycle</caption><thead><tr><th>Measured band</th><th>Receiving path</th><th>Point after confirmed passage</th></tr></thead><tbody><tr><td data-label="Measured band">Taught blue</td><td data-label="Receiving path">Bottle bin</td><td data-label="Point after confirmed passage">1</td></tr><tr><td data-label="Measured band">Taught green</td><td data-label="Receiving path">Can bin</td><td data-label="Point after confirmed passage">1</td></tr><tr><td data-label="Measured band">No learned match</td><td data-label="Receiving path">Return tray</td><td data-label="Point after confirmed passage">0</td></tr></tbody></table></div>
        <p>The browser observes modeled contacts, powered paths and actual load/coupling angles. The physical sketch uses sent-angle estimates and your manual check acknowledgement. Its INPUT_PULLUP wiring cannot detect every disconnected receiver lead. Check the real hardware before arming.</p>
        <Firmware />
      </section>
    </div>
  </div>;
}
