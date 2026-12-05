# Automatic self-parking workshop — private foundation

Project: `directory-61`, Advanced Automatic Self-Car Parking. This follows the released tracker in the frozen Phase 1 cohort. It is **not registered or published as a completed workshop**. The public inventory remains **150 guides / 106 workshops**: 44 Phase 1 workshops and 61 Phase 2 guides/workshops remain. The original 211-guide goal is unchanged.

Private local preview: `http://127.0.0.1:5190/scripts/fixtures/parking-preview.html`.

## Controller fidelity

`src/data/self-parking-controller.ts` mirrors the retained downloadable `public/project-files/automatic_self_parking.ino`. The `.ino` is unchanged. `scripts/check-self-parking-sketch.cjs` compiles that actual source with host Arduino IO stubs. The sole source spelling adjustment is AVR-width `unsigned long` → `uint32_t`; source decisions, pin writes and messages are retained. The stub can advance the clock while `pulseIn` blocks. This is a logic comparison, not an AVR binary or electrical test.

Parity covers 51,020 loop records across initial released/held button states, irregular monotonic clocks, sampling latencies, full scripted runs and a uint32 rollover. It compares phases, all three readings, curb/edge/gap evidence, debounced button state, every timer, next sonar index, signed PWM registers, STBY, sampled sensor, resulting clock and serial messages. Targeted tests also cover:

- 35 ms debounce; a held button at boot does not start. A fresh press during motion stops before another sonar measurement.
- One sonar per due loop, SIDE → FRONT → REAR, with 60 ms spacing between triggers and no fictitious catch-up readings.
- Missing initial front data aborts a premature Start. Front/rear clearance accepts 16 cm and stops below it or on a missing echo.
- Curb distance includes 18 cm; a stable opening is confirmed after 220 ms. The gap timestamp is the candidate edge time. A measured 2100 ms opening is accepted, including measurement-completion latency.
- 9000 ms search timeout; two 1150 ms reverse arcs and 600 ms centering; correct independent signed wheel commands.
- A missing side echo is treated as open space after the first curb by the actual supplied sketch. The model deliberately preserves and explains this limitation.
- `stop()` disables STBY while retaining the old PWM/direction registers. A nonzero displayed PWM alone does not prove powered wheel movement.

## Geometry and motion

`self-parking-world.ts` uses millimetres: 160 × 240 mm plate, 190 mm wheel track, 32.5 mm wheel radius and the actual axle 25 mm ahead of the chassis datum. Signed wheel integration rotates around that axle, not the chassis midpoint. The no-slip model uses 5 ms bounded substeps and an illustrative full-PWM wheel calibration of 900 mm/s. It is not measured RPM, acceleration/coasting, tyre slip, motor current or a guaranteed stopping-distance model.

Each sonar's equivalent acoustic origin is the midpoint between the two front can faces at 84 mm height. A central ray intersects the same broad card faces rendered by the scene. Its range cap derives from the sketch's 13,000 µs timeout and 58 µs/cm conversion. A pending echo/timeout suspends the MCU loop; the previous wheel command continues during the wait. Read completion is quantized to the next 5 ms physics substep. Last sample counts distinguish Waiting from No echo. Logic loss cancels pending measurement; reboot clears readings and preserves the actual chassis pose.

The 1300 mm bay, 450 mm short opening, optional physical bay target, front/rear targets and outer bay wall are actual geometric rectangles. The outer wall supplies returning echoes during the turn rather than fabricating a valid range when a ray misses. The short bay is rejected from measured geometry. Successful parking requires the actual conservative tyre/sonar-inclusive footprint to lie completely inside the bay; the sketch's Parked message alone is insufficient. Collision checking uses an oriented conservative rectangle against the card targets. A collision latches the physical prototype rather than teleporting through a target; it is a model diagnostic, not another firmware safeguard.

Tests pass for a fully contained wide-bay finish, short-gap rejection and obstacle abort before contact. They also check pause, independent motor/logic sources, reboot, frame partitioning, pending measurements, axle-centred pivots, target height and echo timeout bounds. Final poses vary slightly with the start/sampling phase; no final pose or path is prescribed.

## Private rendered kit

`ParkingPreviewModel.tsx` assembles the existing detailed source-layout Uno/TB6612 and stock two-wheel kit primitives into the three-sonar project. It does not reuse another project's whole workshop/controller. The geometry retains treaded bored hubs, motor cradles/captive screws/nuts, a pierced caster fixture, source-layout board supports, actual header contacts, separate AA/USB sources and chassis straps. Six extra chassis bores align with the three prepared sonar fixture bases.

`ParkingSonar.tsx` adds separate front, rear and right modules: 45 × 20 mm blue PCB envelopes with actual corner openings, hollow silver cans, rounded rolled rims and fine acoustic grilles, four individually selectable contacts, front passives/resonator, illustrative rear electronics, bored spacers, corner through-fixings and raised insulating fixtures. The module fronts are based on the retained `public/images/project-parts/hc-sr04.jpg`; dimensions/pin order and ranging convention were checked against the [Elecfreaks HC-SR04 datasheet hosted by SparkFun](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf). The HC-SR04 and fixture meshes are teaching envelopes, not manufacturer PCB CAD or fabrication drawings. Rear IC identities/clone revisions are deliberately not asserted. The existing Uno/TB6612 source-layout provenance remains in their imported data/components.

There are 146 listed unique part owners, including individual used/unused Uno and driver sockets, three independently labelled modules, mounts, tyres and the prepared tactile-button carrier. Labels anchor to actual rendered geometry. Direct scene clicks highlight the part's material; Clear highlight also hides the caption. Inspection freezes physics and hides the course targets so they cannot obscure tiny contacts. Parking lane restores the real target geometry before running. The private model's power controls and switch exercise the controller model only: its actual power/signal wires and USB cable have not yet been fitted.

## Verification checkpoint — 6 December 2026

- **19/19 controller/world tests pass together**, including compiled-sketch parity. Log: `/tmp/parking-all-unit.log`.
- Strict focused TypeScript checking of `ParkingPreview.tsx` and its imported source closure passes with the repository's ES2022/bundler/React/JSON/TS-extension options. Log: `/tmp/parking-preview-types.log`.
- Native Chrome at **1300 and 390 px** verifies wide-bay containment, real displayed wheel angles, separate motor gating, frozen clock/pose on Pause, short measured-gap rejection, physical target abort before contact and no page errors/overflow. It checks every listed owner exists in the scene and all 146 IDs are unique. Log: `/tmp/parking-preview-native.log`; runner: `node scripts/inspect-parking-preview.cjs`.
- **24 actual surface clicks** across 12 owners × two widths pass from cleared selection: front transmitter, side receiver, rear PCB, each module's small contact, a sonar fixture bolt, a motor captive screw, a tyre, Uno MCU, driver IC and physical switch actuator. Each check requires the real ray hit, actual purple material, matching visible caption and explanation. Log: `/tmp/parking-parts-native.log`; runner: `node scripts/inspect-parking-parts.cjs`.
- The subsequent rounded-rim refinement passes its two direct transmitter surface/caption checks again (`PARKING_PART_SMOKE=1`; `/tmp/parking-rim-native.log`). The final timeout-bound calculation change passes the controller/world suite and focused typecheck. These last changes do not replace the earlier complete functional-flow evidence.
- Initial car, parked course and close-up part screenshots were visually reviewed, including `/tmp/parking-preview-car-1300.png`, `/tmp/parking-preview-parked-1300.png`, `/tmp/parking-part-parking-front-tx-390.png` and corresponding phone views. Early inspect-view card occlusion was corrected by explicit paused isolation; selected/disabled button contrast and initial Waiting readouts were corrected.
- The inventory audit passes unchanged at 106/150. All native browser jobs are terminal and closed. Source was not edited during a native GPU verification job. This private fixture is not a production route and has not been added to `dist`.

## Required before public registration

1. Finish and verify mounting details, prepared start carrier through-holes/fixings, cable clearances, cover/part-image correspondence and final studio lighting.
2. Fit every actual sonar, driver, motor, switch, supply/return and USB lead to source-layout contacts, with real insertion poses, independent endpoint checks and part/connection labels. Admission must depend on the actual assembled circuit.
3. Author the reversible narrated mechanical/wiring assembly sequence and checkpoint persistence. This preview starts with prepared geometry and does not yet animate assembly.
4. Add guarded Arduino board/library/sketch/upload practice, physical instructions and calibration with the retained program. Preserve early-Start, missing-echo and side-missing limitations clearly.
5. Complete the student-facing working demo, guided experiments, calibration explanation and actual outcome reporting; align all five existing guide stages and component images with the final kit.
6. Integrate the sixth public route only after desktop/phone interaction, fit/connection, navigation/return and production-build verification. Then advance the count to 107. Continue the remaining frozen Phase 1 cohort before the 61 Phase 2 guides.
