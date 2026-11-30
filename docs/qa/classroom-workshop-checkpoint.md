# Classroom rotation workshop — private foundation

Project: directory-50, NEP 2020 Aligned STEM & Robotics Laboratory Setups. This prototype is not registered as a completed sixth stage. The frozen totals remain 96/150 Phase 1 workshops, 54 remaining, and 61 unpublished Phase 2 guides.

## Teaching scope

The existing guide has three stations: an active-low switch/LED circuit, a 25/60 cm ultrasonic measurement, and a hand-moved unpowered route chassis. The workshop preserves these distinct activities. It does not invent autonomous steering, a connected battery or a motor controller for the passive route marker. The UI prompts prediction, an observable trial and explanation, with builder/observer/recorder roles and the guide’s 12-minute stations plus two-minute rotations. It does not certify a laboratory or prescribe building dimensions. The policy basis is experiential, hands-on and competency-oriented learning in NEP 2020 §4.6: https://www.education.gov.in/sites/upload_files/mhrd/files/NEP_Final_English.pdf. This is educational alignment, not a government certification.

## Implemented foundation

A unique three-table authored classroom scene uses the existing source-based Uno R3 and HC-SR04 component meshes with project-specific owner prefixes and pin explanations. Switch Uno: D2 INPUT_PULLUP, switch to GND, D9 through 220 Ω to the LED anode and cathode to GND. Range Uno: 5 V, GND, D5 TRIG and D6 ECHO. Sensor descriptions override the source component’s unrelated project pin assignments. Both Uno boards have four bored insulating supports at their actual mounting-hole positions and prepared fixings.

The switch cap moves and its active-low contact controls the actual LED material. The range target moves independently of taking a reading; a slowed acoustic teaching marker shows outgoing/return progress. Pulse calculation uses the guide’s 0.01715 float32 conversion and 12,000 µs timeout, with No echo rather than a false zero distance. Animation speed is explicitly not sound speed. The metre-scale placement is measured from the outer transducer rim. A 4×3 grid, obstacle and goal accompany a treaded passive chassis with axle/caster and retained wheel phase. Completed observations and commands populate an evidence panel without claiming to grade the learner’s explanation.

The initial seven-test foundation was expanded to eleven tests in tests/classroom-workshop.test.mjs; all pass. The original cases cover active-low logic, range/timeout reference values, measurement-only evidence, obstacle/boundary commands and a valid route, pause/cancellation/deferred commits, target/turn/pulse poses, continuous wheel phase and idle-state stability. These are controller/reference tests; compiled Arduino parity and hardware electrical validation are not claimed. Focused strict TypeScript for ClassroomWorkshop.tsx and its imported modules passes.

## Native evidence

The private browser fixture at /scripts/fixtures/classroom-workshop.html passes the complete station workflow in native Chrome at 1500×1100. It verifies the moving switch cap and LED emissive state, 25.0/60.0 cm and No echo cases, an unchanged blocked forward move and a seven-command route reaching row 3, column 4. All 55 unique actual owner groups pass visible triangle selection, real material highlight and visible surface-label assertions, including both boards’ components and supports, all four range leads, actual sensor contacts/transducers, the slowed pulse marker, tyres, axle and caster. No page errors or horizontal overflow were observed.

Actual transformed PCB/support bounding boxes show the four supports meeting each PCB underside within 0.001 mm tolerance. The final rendered card front measures 60.00000000048 cm from the maximum Z of the actual transmitter/receiver meshes, with text excluded from the bounds. The ruler origin was corrected from the ring centre to the outer rim datum (-286.82 mm in the range kit). Whole classroom, switch circuit, range lane and route-grid screenshots were visually reviewed. This is bounded evidence, not an exhaustive collision/connector audit.

## Required before publication

- Detailed learner-driven component placement and wiring, including the range station’s second breadboard from the guide.
- Detailed USB-B mating/contact checks and power-off wiring guards. Prepared computers and animated, guarded USB supplies are now implemented.
- Actual sensor mounting fasteners/contacts and further breadboard, lead, support/caster and moving geometry refinement.
- Explicit missing-echo fault presentation rather than an unexplained result change.
- Additional moving-target/route geometry and surface-label checks, clearer station close-ups and complete classroom assembly/explanation flow. Retained session, reset, notes, export and USB moving-label checks now pass.
- All six real routes, complete application TypeScript/build, executable guide downloads and independent compiled desktop/phone verification. The private fixture phone flow now passes.

The private scene remains a development checkpoint, not a completed/published workshop. No production build or deployment was made for this foundation.

## USB supply, learning notes and responsive controls checkpoint

Each electronic station now has a separate authored prepared computer and its own USB supply. Both boards remain unpowered until their USB-B connection finishes. The passive route marker stays unpowered. The connector pose is derived from the existing Uno X2 shell datum; its finite metal shell has four walls rather than a solid block filling the socket cavity. The plug lifts from the table, aligns and approaches axially. The computer end is prepared in its own side opening. These are teaching references, not a claim of manufacturer CAD or real USB device access; detailed pin-contact/mating geometry audit is still pending.

Four additional tests bring the suite to eleven: persistent achievement after recent-history trimming or leaving the goal; a detached report snapshot; USB power gates/deferred commit/cancellation; and lift-before-insertion with continuous final USB pose. A reference target move and the manual route remain possible without electrical power.

Learners can record a prediction and explanation independently for all three stations, then download an actual JSON observation report. The completed range-distance and route-goal evidence no longer disappears when later activity changes the recent history or vehicle location. The report states its classroom/browser scope and does not grade the explanation. Completed data, power connections, notes, activity and view stay through module navigation; cleanup cancels an unfinished movement. Start a new classroom clears notes, work, power and the clicked-surface anchor. A full page reload starts a new browser session, as the UI states.

Native Chrome passes the complete private fixture at 1500 px desktop and 390×844 phone. All 59 unique real owner groups select, highlight and show their surface labels. Both USB grips are selected while paused; on resume their markers follow the same actual moving surfaces during axial insertion, with observed world-position error zero. Switch, range and passive-route cases still pass. The actual downloaded JSON parses and contains all three completed observations and the entered range note. Leaving during a target placement restores the prior 60 cm position and completed records, with notes/activity retained. Reset clears state and the actual anchor. No page errors or horizontal overflow were observed. Whole-kit/computer/USB and phone toolbar renders were inspected.

Two early phone checks timed out at pause or at the moving-label sampling phase. Pause/Stop were moved from below the long notes form to directly beneath the sticky 3D view. The static Uno geometry is memoized, and animation now advances from rendered frames in bounded steps (maximum 80 ms per rendered update) instead of a separate interval racing ahead of the renderer. This is an animation clock, not a wall-time/firmware/acoustic clock. An isolated phone insertion check and then full final phone and desktop workflows pass with those changes. The earlier timeouts do not independently establish one exact root cause; the final checks establish the revised behaviour.

Focused strict TypeScript passes for the complete ClassroomWorkshop.tsx import graph. The inventory audit remains at 96 registered Phase 1 workshops, 54 awaiting workshops and 61 unpublished Phase 2 guides. This remains a private checkpoint; no registration, production build or deployment is included.

Latest physical-circuit checkpoint: both authored 400-contact boards, project-specific hole/net maps, cutaway inspection, 81 desktop/phone selections and 23 actual inserted-contact fits are documented in `classroom-circuit-checkpoint.md`. Fourteen focused tests pass. The remaining-publication list above describes the earlier checkpoint; the current remaining work is listed in the newer circuit report.
