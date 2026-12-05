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

The initial foundation had 146 listed unique part owners, including individual used/unused Uno and driver sockets, three independently labelled modules, mounts, tyres and the prepared tactile-button carrier. Labels anchor to actual rendered geometry. Direct scene clicks highlight the part's material; Clear highlight also hides the caption. Inspection freezes physics and hides the course targets so they cannot obscure tiny contacts. Parking lane restores the real target geometry before running. The power controls and switch still exercise the controller model independently of circuit readiness. The next checkpoint below adds prepared power/signal leads; USB and circuit admission remain pending.

## Initial foundation verification — 6 December 2026

- **19/19 controller/world tests pass together**, including compiled-sketch parity. Log: `/tmp/parking-all-unit.log`.
- Strict focused TypeScript checking of `ParkingPreview.tsx` and its imported source closure passes with the repository's ES2022/bundler/React/JSON/TS-extension options. Log: `/tmp/parking-preview-types.log`.
- Native Chrome at **1300 and 390 px** verifies wide-bay containment, real displayed wheel angles, separate motor gating, frozen clock/pose on Pause, short measured-gap rejection, physical target abort before contact and no page errors/overflow. It checks every listed owner exists in the scene and all 146 IDs are unique. Log: `/tmp/parking-preview-native.log`; runner: `node scripts/inspect-parking-preview.cjs`.
- **24 actual surface clicks** across 12 owners × two widths pass from cleared selection: front transmitter, side receiver, rear PCB, each module's small contact, a sonar fixture bolt, a motor captive screw, a tyre, Uno MCU, driver IC and physical switch actuator. Each check requires the real ray hit, actual purple material, matching visible caption and explanation. Log: `/tmp/parking-parts-native.log`; runner: `node scripts/inspect-parking-parts.cjs`.
- The subsequent rounded-rim refinement passes its two direct transmitter surface/caption checks again (`PARKING_PART_SMOKE=1`; `/tmp/parking-rim-native.log`). The final timeout-bound calculation change passes the controller/world suite and focused typecheck. These last changes do not replace the earlier complete functional-flow evidence.
- Initial car, parked course and close-up part screenshots were visually reviewed, including `/tmp/parking-preview-car-1300.png`, `/tmp/parking-preview-parked-1300.png`, `/tmp/parking-part-parking-front-tx-390.png` and corresponding phone views. Early inspect-view card occlusion was corrected by explicit paused isolation; selected/disabled button contrast and initial Waiting readouts were corrected.
- The inventory audit passes unchanged at 106/150. All native browser jobs are terminal and closed. Source was not edited during a native GPU verification job. This private fixture is not a production route and has not been added to `dist`.

## Prepared harness and follow-camera checkpoint — 6 December 2026

The private model now has 32 individually authored leads, 64 distinct contacts and 242 unique selectable owners. Wires, plug housings and prepared joints have actual mesh hit targets, material highlighting and connection explanations derived from their endpoints. The baked loom layout is project-specific; no runtime automatic routing is used. D3/D5 PWM, the three A0–A5 sonar pairs and D2 Start follow the retained sketch. Two five-contact distribution strips are filled exactly; motor and switch returns use their separate intended contacts.

Follow car fits the full chassis once, then translates camera and orbit target by actual chassis displacement, preserving orbit and zoom. It clears the inspection caption so it does not cover the moving car. This is a camera improvement, not a prescribed parking path.

- **27/27 controller, world and wiring tests pass together** (`/tmp/parking-all-unit.log`), including 8 wiring tests for unique contacts, source pin mapping, independent withdrawal, fixed cable length, real connector axes and conservative footprint bounds.
- `scripts/check-parking-harness-clearance.cjs`: all 496 cable pairs checked with 256 arc-spaced segments and rendered tube radii. Zero crossings; nearest surface gap approximately **0.15446 mm** (`/tmp/parking-wire-wire-final.json`). This is static prepared routing, not moving assembly clearance.
- `scripts/inspect-parking-contacts.cjs`: **54 jumper interfaces and 10 prepared joints pass** (`/tmp/parking-contact-native.log`). Rendered contact intervals and metal bounding-box overlap/touch verify seating; joint checks use triangle distances. Uno overlap is 2 mm, breadboard 2.5 mm, driver 2.225 mm and sonar 3.25 mm. Prepared joints represent teacher-prepared solder work, not student plug insertion.
- `scripts/inspect-parking-wire-hardware.cjs`: **16,416 sampled wire points against 2,475 physical mesh instances**, including plug housings, find no clipping (`/tmp/parking-wire-hardware.log`). The test excludes text, other wire tubes and each lead's own intended termination within 12 mm. It is sampled static evidence, not continuous moving-cable proof.
- `scripts/inspect-parking-wired-parts.cjs`: **20 actual surface click checks** across desktop 1300 px and phone 390 px pass with the expected highlighted mesh, label and explanation. All 242 catalog IDs are unique and have scene owners; no page errors or horizontal overflow (`/tmp/parking-wired-parts-native.log`).
- `scripts/inspect-parking-follow.cjs`: both widths pass through reverse arcs, centering and the final contained footprint. The close view retains all conservative body corners onscreen and preserves camera offset to 0.01 mm (`/tmp/parking-follow-native.log`).
- All native GPU verification jobs are closed. Source was not edited while those jobs ran. The public registration remains **106 workshops / 150 guides**. This harness does **not** yet drive electrical admission in the simulated controller.

## USB and through-mounted start carrier — 6 December 2026

The project now has its own authored USB cable route (`self-parking-usb.ts` / `ParkingUsb.tsx`), with separately selectable USB-A and USB-B plugs. The route passes inboard of the front fixture, rather than reusing the Bluetooth car cable path. Both plugs use the existing detailed kit socket datums. The cable is a static prepared teaching envelope (approximately 232.10 mm centreline), not a validated moving cable or upload workflow. Withdrawal parameters are reserved for subsequent assembly authoring and are not exposed as a completed assembly interaction.

`ParkingStartCarrier.tsx` replaces the solid carrier supports with a pierced 14 mm board, four 5.7 mm bored spacers, four M1.5 teaching through-bolts and washers, slotted screw heads and four lower bored hex nuts. Four corresponding chassis holes are actually cut in the plate. The original switch/contact positions remain unchanged, preserving prepared pigtail seating. There are now **257 unique selectable owners**, including 12 new individual mounting owners and 3 USB owners.

- `scripts/inspect-parking-usb.cjs` verifies **all eight rendered plug contacts** overlap eight distinct socket contacts. Each contact has positive 3D metal-box overlap, including more than 2 mm longitudinal overlap. It also checks the whole static cable remains inside the conservative driving footprint. Log: `/tmp/parking-usb-contacts.log`; reviewed image: `/tmp/parking-usb-car-1300.png`.
- `scripts/check-parking-harness-clearance.cjs` now checks all **33 cable routes / 528 pairs** at 256 segments. No intersections; the existing nearest surface gap remains approximately 0.15446 mm. Log: `/tmp/parking-usb-wire-clearance.json`.
- The updated `scripts/inspect-parking-wire-hardware.cjs` samples **16,929 cable points against 2,561 physical mesh instances**, including new mounting hardware and plug housings. No candidates penetrate expanded physical bounds; no collisions. Log: `/tmp/parking-usb-mounted-hardware.log`. The earlier endpoint/text exclusions and static/sampled limitations still apply.
- `scripts/inspect-parking-start-mounts.cjs` checks all four actual mount axes, spacer-to-board and spacer-to-plate faces, nut-to-plate faces, clear bores through board/spacer/chassis, and positive-control rays outside each hole. All pass. Spacers span 42.5–48.2 mm; nuts 36.7–38.5 mm; bolt bounds 36.2–51.4 mm. Log: `/tmp/parking-start-mounts.log`; reviewed close-up: `/tmp/parking-start-mounts-1300.png`.
- Updated actual-surface picking checks pass **32 cases across 1300 and 390 px**, including a spacer, screw, lower nut, USB cable, both USB plugs and the retained wire/component checks. All 257 IDs are unique and resolve to scene owners; no page errors/overflow. Log: `/tmp/parking-usb-mount-clicks.log`.
- Final strict focused TypeScript checking passes (`/tmp/parking-usb-mount-types-final.log`). The inventory audit remains 106/150. Native GPU jobs are terminal/closed and source was not edited during them. These changes remain private; the preceding public `dist` is unchanged.

## Required before public registration

1. Verify remaining moving assembly clearances, cover/part-image correspondence and final studio lighting. Static start-carrier through-mounting is now verified above.
2. The 32 power/signal leads and USB cable are fitted and statically checked above; verify intermediate assembly/withdrawal clearances and couple admission to the actual assembled circuit. Do not imply an open STBY pin is automatically safe: the retained driver board has a pull-up.
3. Author the reversible narrated mechanical/wiring assembly sequence and checkpoint persistence. This preview starts with prepared geometry and does not yet animate assembly.
4. Add guarded Arduino board/library/sketch/upload practice, physical instructions and calibration with the retained program. Preserve early-Start, missing-echo and side-missing limitations clearly.
5. Complete the student-facing working demo, guided experiments, calibration explanation and actual outcome reporting; align all five existing guide stages and component images with the final kit.
6. Integrate the sixth public route only after desktop/phone interaction, fit/connection, navigation/return and production-build verification. Then advance the count to 107. Continue the remaining frozen Phase 1 cohort before the 61 Phase 2 guides.
