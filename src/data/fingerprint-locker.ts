import {lockerWires} from './fingerprint-locker-wiring';
import type { Build } from './guided-projects';

export const fingerprintLocker:Build={
  id:'directory-58',title:'Fingerprint-Based Bank Locker System',
  outcome:'Build a tabletop locker that recognizes an enrolled fingerprint, retracts a servo latch, and waits for the door to close before it relocks.',
  parts:[
    ['Arduino Uno R3','1','Talks to the fingerprint module, reads the door contact and positions the latch servo. Power it over USB.'],
    ['Adafruit 751 optical fingerprint sensor','1','Use the pictured four-wire module or a pin-compatible optical UART module rated for 5 V power and Uno logic. Verify both ratings before wiring. It compares scans to templates stored on the module. The Uno receives a match ID.'],
    ['Positional micro servo','1','A 5 V positional servo turns a short cardboard latch tab. Bring its horn and screw.'],
    ['Magnetic door contact switch','1 pair','Use a pair that closes when the magnet is near. It tells the Uno when the door is against its frame.'],
    ['Regulated 5 V supply and adapter','1 set','Power only the servo from this prepared regulated 5 V source, sized for its peak current. The reader uses Uno USB-derived 5 V. Link the two grounds; keep the positive rails separate.'],
    ['Cardboard locker and keeper','1','The workshop uses prepared corrugated panels, retaining folds, two tape hinges, a removable top and shelf, door pull, magnet, open keeper and indexed latch tab. Cable grommets protect the two factory harness routes.'],
    ['Breadboard and jumper wires','1 set','The model uses a 170-contact distribution board with separate five-contact strips and fourteen removable leads. Its ideal contacts illustrate routing; use connectors rated for the actual servo current in a physical build.'],
    ['USB-A to USB-B data cable','1','Powers the Uno and reader, and provides the upload/diagnostic link. Seat the computer plug before the Uno plug; USB is not the servo power source.'],
  ],
  assembly:[
    ['Build and retain the cabinet','Fit the prepared base, walls and front frame, then the eight retaining folds. Support the door while fitting both tape hinges, pull, keeper and magnet. Keep the top removable for shelf access.','Panel edges meet; hinge patches touch both moving and fixed edges. No powered part moves during this chapter.',[5]],
    ['Fit the prepared latch, contact and reader','Open the supported door. Fit the already indexed servo/horn/tab unit and stationary contact, then lower the shelf and object through the removable top. Place the reader on its external ledge.','The keeper and magnet move with the door; the servo and reed contact stay fixed. The reader remains outside the sweep.',[1,2,3,5]],
    ['Place the controller and thread the factory leads','Mount the complete Uno on its bored supports with four retainers. Place the distribution board and enclosed servo source OFF. Fit both soft grommets; thread bare servo/contact terminals individually before fitting their wider connector housing and boots.','The source stays disconnected. Factory joints remain attached, with separate fixed-length service loops through the protected bores.',[0,1,2,3,4,6]],
    ['Fit all fourteen removable leads','Use the named socket map below. Connect Uno 5 V to reader strip 1A–1E; external servo 5 V to separate strip 1F–1J. Join the ground strips with the 5E–5J reference lead. Cross reader TX to D2 and reader RX to D3.','Check both ends of every lead. D9 carries servo commands, D4 reads the contact, and the two positive domains remain separate.',[0,1,2,3,4,6]],
    ['Prepare, operate and compare','Connect USB with the servo source OFF. Prepare virtual ID 1 and the main Arduino C++ sketch. Enable servo power with the door open, wait for the real tab to retract, then close and test unknown and authorised virtual samples.','Only ID 1 releases the tab. Wait for actual clearance before opening; the latch stays clear while open and returns after closing.',[0,1,2,3,4,7]],
  ],
  wiring:[
    ...lockerWires.map(w=>[w.from.label,w.to.label,w.why] as [string,string,string]),
    ['Computer USB-A → Uno USB-B','Uno and reader logic power · programming link','Seat both model plugs fully. Independent servo power stays OFF during preparation.'],
  ],
  test:'A recognized ID 1 releases the latch for five seconds. If the door opens within that window, the latch stays retracted until the door closes. An unrecognized scan or a different stored ID leaves it locked. The standalone workshop uses virtual samples and captures no fingerprint. Its prepared 20° horn index is supplied; a physical build needs separate unloaded-servo calibration before fitting the horn.',
  demo:['Fingerprint match','Locked','Released','Door tab holds the door','Recognized ID retracts the latch'],
};
export const lockerReleaseMs=5000;
