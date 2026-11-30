# Classroom rotation workshop — private foundation

Project: directory-50, NEP 2020 Aligned STEM & Robotics Laboratory Setups. This prototype is not registered as a completed sixth stage. The frozen totals remain 96/150 Phase 1 workshops, 54 remaining, and 61 unpublished Phase 2 guides.

## Teaching scope

The existing guide has three stations: an active-low switch/LED circuit, a 25/60 cm ultrasonic measurement, and a hand-moved unpowered route chassis. The workshop preserves these distinct activities. It does not invent autonomous steering, a connected battery or a motor controller for the passive route marker. The UI prompts prediction, an observable trial and explanation, with builder/observer/recorder roles and the guide’s 12-minute stations plus two-minute rotations. It does not certify a laboratory or prescribe building dimensions. The policy basis is experiential, hands-on and competency-oriented learning in NEP 2020 §4.6: https://www.education.gov.in/sites/upload_files/mhrd/files/NEP_Final_English.pdf. This is educational alignment, not a government certification.

## Implemented foundation

A unique three-table authored classroom scene uses the existing source-based Uno R3 and HC-SR04 component meshes with project-specific owner prefixes and pin explanations. Switch Uno: D2 INPUT_PULLUP, switch to GND, D9 through 220 Ω to the LED anode and cathode to GND. Range Uno: 5 V, GND, D5 TRIG and D6 ECHO. Sensor descriptions override the source component’s unrelated project pin assignments. Both Uno boards have four bored insulating supports at their actual mounting-hole positions and prepared fixings.

The switch cap moves and its active-low contact controls the actual LED material. The range target moves independently of taking a reading; a slowed acoustic teaching marker shows outgoing/return progress. Pulse calculation uses the guide’s 0.01715 float32 conversion and 12,000 µs timeout, with No echo rather than a false zero distance. Animation speed is explicitly not sound speed. The metre-scale placement is measured from the outer transducer rim. A 4×3 grid, obstacle and goal accompany a treaded passive chassis with axle/caster and retained wheel phase. Completed observations and commands populate an evidence panel without claiming to grade the learner’s explanation.

Seven tests in tests/classroom-workshop.test.mjs pass: active-low logic, range/timeout reference values, measurement-only evidence, obstacle/boundary commands and a valid route, pause/cancellation/deferred commits, target/turn/pulse poses, continuous wheel phase and idle-state stability. These are controller/reference tests; compiled Arduino parity and hardware electrical validation are not claimed. Focused strict TypeScript for ClassroomWorkshop.tsx and its imported modules passes.

## Native evidence

The private browser fixture at /scripts/fixtures/classroom-workshop.html passes the complete station workflow in native Chrome at 1500×1100. It verifies the moving switch cap and LED emissive state, 25.0/60.0 cm and No echo cases, an unchanged blocked forward move and a seven-command route reaching row 3, column 4. All 55 unique actual owner groups pass visible triangle selection, real material highlight and visible surface-label assertions, including both boards’ components and supports, all four range leads, actual sensor contacts/transducers, the slowed pulse marker, tyres, axle and caster. No page errors or horizontal overflow were observed.

Actual transformed PCB/support bounding boxes show the four supports meeting each PCB underside within 0.001 mm tolerance. The final rendered card front measures 60.00000000048 cm from the maximum Z of the actual transmitter/receiver meshes, with text excluded from the bounds. The ruler origin was corrected from the ring centre to the outer rim datum (-286.82 mm in the range kit). Whole classroom, switch circuit, range lane and route-grid screenshots were visually reviewed. This is bounded evidence, not an exhaustive collision/connector audit.

## Required before publication

- Detailed learner-driven component placement and wiring, including the range station’s second breadboard from the guide.
- Visible USB power/upload source and guarded preparation; the current prepared-kit preview does not yet show the full power path.
- Actual sensor mounting fasteners/contacts and further breadboard, lead, support/caster and moving geometry refinement.
- Explicit missing-echo fault presentation rather than an unexplained result change.
- Retained session, clean reset, moving-part label/cancellation checks, clear close-ups and classroom observation/explanation flow.
- Phone interactions, all six real routes, complete application TypeScript/build, executable downloads and independent compiled desktop/phone verification.

The private scene remains a development checkpoint, not a completed/published workshop. No production build or deployment was made for this foundation.
