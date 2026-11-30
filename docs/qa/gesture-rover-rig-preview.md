# Gesture rover — private raised-wheel rig

`directory-53` remains in progress. No sixth route is registered or counted; the completed total remains 99 / 150. Local engineering preview: `http://127.0.0.1:5190/scripts/fixtures/gesture-rover-rig.html`.

## Current implementation

The project now has a dedicated physical operating rig: drilled chassis, two TT-style geared motor envelopes, bored five-spoke hubs with raised tread and matching rotating D shafts, actual motor cradles/pads/fasteners, bored caster fork/wheel, insulated source-based Uno/TB6612 boards, four series AA cells and supply switch, separate USB bank and prepared supply cable. The handheld IMU/button card is displayed on an authored ball-joint stand, with its own source-based Adafruit MPU-6050, standoffs, 170-contact breadboard and momentary cap. This is not a copy of the complete Bluetooth car scene; it reuses physical component geometry where the real kit uses the same components.

Eighteen local electrical leads, five separate strain-relieved tether conductors and the USB lead show the specified circuit. Each tether conductor passes through actual bored guides in the pad/chassis frames and retains its own 600–624 mm prepared centreline length as the pad tilts. Motor VM and logic 5 V are separate positives with a common reference. Male and distinct female header ends are present. All board-source attribution/licensing remains in place; motor/package envelopes, supports, guides and fixture hardware are authored teaching geometry, not manufacturer mechanical tolerances.

The private UI drives the verified firmware playback. Calibration captures the current frames over time; Enable presses and changing pad input can fail it. Normal readings, the four drive directions, neutral/diagonal/excessive stops, authored read faults, reset and power/pause are available. The actual switch cap depresses, actual wheel/shaft geometry rotates, and the selected real surface changes material. A selected tether anchor follows the changed pad-side triangle; a selected tyre anchor follows continuous wheel rotation. The driver command cannot move the wheels without the separate AA supply. Wheel rate/coast are illustrative, not measured motor RPM. Nominal controller time plays at quarter speed, explicitly labelled.

Hold Enable with pointer capture or Space/Enter. Global key release/window blur releases it; changing focus to choose another pose while Space remains held now allows live steering, and releasing Space afterwards still cuts drive. Touch-layout and desktop render paths were checked, but these tests are mouse/keyboard browser checks at those sizes, not physical mobile-device/touch-hardware certification.

Recorded Serial lines are filtered to the current boot so resetting does not show negative timestamps from an older boot. The 24-frame calibration chart is explicitly a workshop trace, not invented sketch Serial output. The sketch's actual throttled lines and reference timing remain separate.

## Verification at this checkpoint

- Focused strict TypeScript, including unused checks, passes for the rig and imported modules.
- Eighteen firmware/playback/pose/rig geometry tests pass. They include the previous 5,628 compiled Arduino comparisons, 75 posed tether-route checks for fixed length, actual endpoint frames and tabletop clearance; 25 pad poses for sampled narrow-neck/socket clearance and the main-post height bound; and the correct source socket/pin mapping.
- `scripts/inspect-gesture-rover-rig.cjs` passes private desktop (1450 px) and mobile-layout (390 × 844) workflows. Twelve representative real surfaces are ray-picked and actually highlighted with visible labels: chassis, left motor, tyre, D shaft, Uno MCU, driver IC, IMU IC/axis print, Enable switch, VIN conductor and both strain reliefs. This does not prove all 107 catalogued groups have final inspection coverage.
- Actual controller outputs and illustrated left/right wheel signs pass Forward, Reverse, Left, Right, Diagonal, Excessive and Level cases. Enable release stops drive. A new read failure latches; restoring input does not resume reading until the supply-off/reset sequence. Pause and evidence download pass. No page errors, failed/external requests or horizontal document overflow were observed in the full workflows.
- The corrected moving-label check waits for the new 25-degree pad pose, verifies a changed actual pad-side tether triangle, then verifies the label's world position matches it. It does not pass merely because an unchanged pre-update anchor still matches. A separate native check follows the selected actual tyre during a nonzero angular change.
- The final mobile-layout workflow additionally checks a nonzero firmware command with AA off leaves the actual wheels stopped, and checks current-boot Serial timestamps. A subsequent desktop live-steering check verifies Forward → Right → Diagonal → Reverse while Enable remains held after focus changes, then verifies release stops drive.
- `scripts/inspect-gesture-mpu-compat.cjs` checks the shared MPU renderer change. Its default 30 balance-prefixed IDs are unchanged; the custom namespace normalizes to the same set. Actual default/custom IC clicks and material changes pass independently. The prefix is optional and defaults to the original balance IDs.
- Whole-rig and close-up pad renders were inspected. The original project cover is an older simple illustrative render; final cover alignment/quality should be reviewed when the completed floor/assembly scenes are ready.

## Required before release

The private preview now has 35 electrical/wiring steps, a guarded support transfer and short guided operator-driving trials. Complete mechanical assembly, supply insertion, all-important-surface/rendered fitting checks and final public/compiled guide verification. Pose presets currently change the authored pad pose directly; add gradual motion feeding the same visible pose into captured input samples. Complete the project instructions/use-case explanation at each step.

Finish rendered support, bore, keyed-hub, electrical-contact, USB and full wire/tether clearance checks throughout assembly and operating poses. In particular, the present checks do not prove all local-wire crossings or all cable-to-component clearances. Consider a split/removable strain-relief construction or explicitly prepared harness so assembly does not push a pre-crimped connector through a smaller closed bore. Improve the motor neck's internal bore detail and verify caster/shaft fits. Inspect all important visible groups in appropriate assembly contexts; normally covered mounting pads need not be falsely claimed visible through their retaining heads.

Then verify the complete native desktop/mobile guide, all six application routes, retention/stop/reset, realistic finished motion, final screenshots and independently compiled/downloaded behavior. Run the full build and inventory audit before registering/counting/releasing the workshop. Existing 99 releases and the 211-guide goal scope are unchanged; no cloud deployment occurred.

## Split-clamp assembly checkpoint

Replaced both closed tether guides with two separate semicircular-channel halves. The removable cap and its two retained screws lift 18 mm; separate bored ears remain in the lower half. This permits laying prepared conductors into open channels rather than forcing fitted connectors through smaller holes. Cap screws are authored teaching geometry, not a manufacturer threading/tolerance model. Opening requires USB and AA supplies off and Enable released; both supply controls are disabled while the caps are open. The UI explains the sequence and explicitly says the conductors are already seated: this is cap removal/replacement, not a claim that the complete harness-installation animation is finished.

The private preview remains unregistered, with full assembly and floor trials pending. Completed counts stay 99 / 150.

Verification: `scripts/inspect-gesture-rover-clamps.cjs` passes at 1450 px and 390 px, checking both cap endpoints, separate half profiles, two screws per cap, USB/AA interlocks and overflow/errors. The full desktop `inspect-gesture-rover-rig.cjs` regression passes with actual part highlights, direction/stop/fault/reset behavior and moving tether/tyre labels. Focused strict TypeScript and the six geometry/axis tests pass. The opened pad render was visually reviewed. This does not establish complete mechanical tolerance or full harness collision coverage.

## Electrical placement sequence (private)

Added an explicit eight-step component-installation exercise on the prepared raised-wheel mechanical fixture. The actual Uno, driver, IMU, retaining heads, mini breadboard and tactile switch descend in their own coordinate frames; they retain their source geometry, selectable owners and material highlights. Board support spacers remain fitted, and retaining heads are withheld until the board has seated. Later electrical components are hidden until their step. Each step supplies instructions, rationale and a visual check. Next is gated on completed movement; logic/motor power and Enable are disabled throughout the exercise.

This is electrical component placement, not a finished whole-project assembly sequence. Wires and the USB lead are hidden while placement is active; returning explicitly opens the existing prepared operating rig. Full mechanical installation, cable routing/connector insertion and the subsequent stand/floor handoff remain release requirements. Motion is an authored placement demonstration, not simulated tool torque or a physical collision solver.

Electrical placement verification: focused strict TypeScript and two state/timing tests pass. `inspect-gesture-rover-assembly.cjs` passes all eight actual placement motions at desktop (1450 px) and phone (390 px), checking intermediate and seated positions, next-step/power gates, absent wiring during placement, restoration of the prepared rig and layout/page errors. The installed, unretained IMU render was visually reviewed. These checks do not prove collision-free mechanical fabrication or complete wire routing.

The full prepared-rig desktop regression also passes after adding placement wrappers: representative real surfaces/material highlights, wheel directions and stops, latched read faults/reset, moving tyre/tether labels, pause/export, request/errors and overflow remain verified.

## Local wiring and tether insertion (current private sequence)

The earlier eight-step placement checkpoint is now extended to 33 steps: eight component placements, eighteen individual local conductors, clamp opening, five individual tether conductors and clamp closure. Later wires remain hidden until their step. Removable ends seat sequentially on their actual named contacts. Prepared motor/battery solder tails remain fixed; this does not claim to simulate soldering. The five tether conductors lower into the open guides before their pad/Uno plugs seat, retaining their respective 600–624 mm geometric centreline lengths during the authored sequence. The caps then close over the seated conductors. The USB power lead remains absent during assembly; power controls stay locked throughout. Starting assembly levels the pad and updates its authored acceleration input together.

Per-wire curve caching preserves settled geometry while the current conductor changes. Actual cable geometry and connector groups share insertion offsets; wires are not translated through their attached terminals as one rigid object. Individual step instructions explain named endpoints and circuit purpose. These animations remain authored teaching paths, not a flexible-body solver. Local lead length preservation, full connector/contact and moving-wire collision fits remain release gates; do not infer those from the tether-length tests.

Complete mechanical assembly, stopped-supply stand removal, floor motion, supply insertion, all-important-surface coverage and the final compiled/public guide checks remain pending. The workshop is still unregistered; completed totals remain 99 / 150.

### Power-distribution fit issue found at checkpoint 05eb13f (corrected below)

The present prepared rig still routes both `vcc.from` and `t-vin.uno` to the single Uno 5 V socket. Electrical intent (one 5 V supply feeding two loads) is correct, but two standard plugs cannot occupy that one socket. This is a known pre-release physical defect, not evidence of a fitted connection. Add a real distribution/splice component with separate accessible contacts, update both geometry and instructions/parts, and verify connector occupancy before release. The current animation checks do not validate that duplicated contact. Keep this workshop private until corrected.

Current wiring verification: focused strict TypeScript passes. Six assembly/geometry tests pass, including all-step gating, fixed solder tails, sequential plug insertion, prepared tether length/endpoint checks throughout insertion, the earlier 75 posed routes and joint clearance. Native `inspect-gesture-rover-assembly.cjs` passes every one of the 33 steps at 1450 px and 390 px, checking actual intermediate/end motion, curve/connector changes, both caps, power/Next gates, prepared-rig return, page errors and overflow. Pad-local and whole-tether renders were visually reviewed. Read-only inventory audit confirms 99 registered/rendered Phase 1 workshops, 51 awaiting, and 61 unpublished Phase 2 guides. No release registration or cloud deployment occurred.

The prepared operating-rig desktop live-steering regression also passes: twelve representative actual surfaces can be clicked/highlighted with visible labels; the controller calibrates, and Forward → Right → Diagonal → Reverse commands remain valid while Enable is held. Releasing Enable after focus changes stops drive. This targeted regression does not replace the final full release workflow.


## Separate 5 V distribution contacts (current)

Corrected the duplicate Uno 5 V socket occupancy. A second 170-contact mini breadboard is mounted on the clear front-left chassis area. One Uno 5 V lead uses the first contact of its marked upper five-hole strip. Driver VCC uses another contact and the IMU VIN tether uses a third, all on that same electrically common strip. The lower marked strip is explicitly unused; motor VM is not connected to either strip. The new feed uses a male plug at both Uno and breadboard ends; the driver and IMU leads keep their appropriate end types. No two leads are stacked in one source socket.

Updated the guide parts quantity, assembly/wiring text, matching mini-breadboard image reference and downloadable sketch wiring comments. Firmware logic is unchanged. The electrical sequence now has 35 steps (nine component placements, nineteen local leads, clamp opening, five tether leads and clamp closure). Source-based source/target endpoint checks prove one Uno 5 V plug and distinct strip holes. All external lead-contact centres are separated by at least 2.3 mm in the assembled pose; this is a point-spacing bound, not proof of full connector-envelope/component collision clearance.

Focused strict TypeScript passes for the rig and updated guide/photo data. Seven assembly/geometry tests pass; the stronger contact-spacing check also passes separately. Native desktop and phone workflows pass all 35 actual placement/wiring/cap motions and gates, including the new distribution board and feed. Complete mechanical assembly, full rendered fits, local-lead length preservation, supply insertion, stand/floor handoff and final release verification remain pending. Keep the workshop private and excluded from completed counts.

The targeted desktop operating regression additionally verifies actual-surface clicking, material highlights and visible labels on the new distribution board and Uno feed, alongside twelve existing representative groups. Live held-Enable steering and release after focus changes pass. The full bench render with the added distribution board was visually reviewed. This remains a private source checkpoint, not a workshop release or deployment.

## Fixed-length local leads and motor-edge routing

Local connector insertion now uses each lead's settled geometric centreline length as its prepared reference. The current end offsets remain attached to the actual connector groups; the authored slack controls adjust rather than stretching the cable. Motor solder tails retain their fixed endpoint and outside-edge drop waypoints. Four separate routes approach the motor tabs from rear lanes at Z −21 / −26 mm and cross chassis height at the side, outside the 160 mm-wide plate. This corrects the earlier through-solid-plate motor routing. Other lead slack may blend toward the direct span if required; full plug-outlet, component and wire-to-wire clearance is still a release requirement, not established by length preservation alone.

Focused strict TypeScript and nine assembly/geometry tests pass. New checks cover all nineteen local leads at 41 insertion states (779 paths), preserving length within 0.01 mm and matching actual endpoint offsets. Four motor leads are also sampled at 21 insertion states and 1,501 curve points per state with cable-radius padding to confirm they cross the chassis slab outside its solid perimeter. This is sampled centreline/slab evidence, not a complete mesh collision proof. An additional exploratory AA-return sample found no contact with the authored battery-cell cylinder envelopes; it does not prove all holder/connector fits.

### Stand handoff dimensions for the next implementation

The raised rig currently places tyre bottoms at Y=20 mm; the support/cap top is Y=58.5 mm. Raising the chassis only a little would allow the sliding support to intersect a tyre. A lateral support-removal animation needs car Y at least 59 mm (proposed 60 mm) before moving the support, then can lower to car Y=0 for wheel contact. The original car Y=20 must be restored for the reverse operation. A proposed parked support centre X=−85 mm keeps its 40 mm width clear of both the pad card and the lowered chassis; verify actual moving geometry/tether before using it. Both supplies must be off, Enable released and wheel coast finished for the handoff. The floor demo must derive body travel from actual illustrated wheel displacement and retain the tether length; it must not invent firmware boundary/obstacle sensing.

Rendered verification for the fixed-length/routed-lead checkpoint: all 35 actual assembly steps pass at desktop and phone sizes. The full desktop prepared-rig regression passes actual click/highlight/visible-label checks on all four motor conductors alongside fourteen other representative groups, direction/neutral/release behavior, AA-off wheel stop, latched failure/reset, moving tyre/tether labels, pause/export, page/request errors and overflow. The updated whole-bench render was visually reviewed. No full mechanical/floor release claim is made; completed totals remain 99 / 150.

## Two-way stand-to-test-surface transfer (private)

Implemented the planned supply-off handoff using the actual complete rover and support geometry. The rover lifts from Y=20 to Y=60 mm before the support moves from X=95 to X=−85 mm, then lowers to the nominal Y=0 test-surface position. Return reverses the order. The five tether conductors retain their prepared lengths and follow the real rover-frame contacts throughout the height change. This is a tabletop teaching transfer, not a released floor-driving demo or a simulated human lifting model.

Start requires logic/motor supplies off, Enable released, pad level, no assembly in progress, both cap targets closed and both actual caps finished closing, and both illustrated wheel rates below 0.01 rad/s. Actual cap and wheel state are read from the rendered groups. Power controls also wait for actual cap closure. Assembly and power controls are locked throughout transfer and surface inspection; driving remains deliberately unavailable until its actual body-motion demo is implemented. Transfer can pause/resume mid-motion. Returning to the stand restores raised-wheel controls and calibration.

Twelve assembly/geometry/transfer tests pass, including both directions, partial/large time steps, each start gate, tyre/support ordering, 250 moving tether paths with endpoint/length/tabletop bounds, the earlier local-lead and contact checks. Focused strict TypeScript passes. The earlier full desktop operating regression passes with eighteen representative actual surface groups, including all four motor conductors, wheel direction/stop/fault/reset and moving labels. Current inventory remains 99 registered Phase 1 workshops, 51 awaiting and 61 unpublished Phase 2 guides. No public route was added.

The first native desktop/phone transfer checks pass actual two-way mesh movement, pause/resume, a selected real stand triangle and its moving label, rover tether endpoint/length, interlocks and overflow/page errors. After returning to the stand, both layouts can calibrate and actually drive the illustrated wheels again. The nominal surface render was visually reviewed. Full mesh/contact/cable collision proof, source component mechanical assembly, supply insertion, working surface travel and final public/compiled release checks remain pending.

Final cap-gate refinement: the native desktop and phone transfer workflows also pass after adding rendered cap-closure readiness. While a cap is still closing, transfer stays disabled; after actual closure the full handoff, pause/moving stand label, reverse return, calibration and held-Enable wheel drive pass. This checkpoint leaves the goal active and completed total unchanged.

## Wheel-phase driving geometry (prior fit-foundation checkpoint)

Added a no-slip teaching integrator using the actual illustrated wheel-phase increments, nominal 32.5 mm tyre radius, 190 mm track and the actual axle 35 mm forward of the chassis origin. It integrates the axle centre first; a pivot therefore keeps the physical axle centre fixed instead of incorrectly pivoting about the chassis origin. Raised-wheel phase updates refresh the baseline without moving the body, preventing a jump when a later grounded trial starts. Separate table/support footprint helpers are explicitly operator-fixture checks, not Arduino navigation/boundary sensing.

The renderer now accepts an optional controlled wheel-phase pair and translated/yawed rover pose. Actual source boards, motors, wheels and local wiring all follow the body transform. Rover-end tether plugs and the body-side cable guide tangents follow the same yaw; each tether retains its prepared length. Existing free/firmware-preview wheel behavior remains the default when controlled phases are absent.

Private validation fixture: `/scripts/fixtures/gesture-rover-pose.html`. It is clearly labelled scripted wheel-phase/pose fitting, not the firmware-driven demonstration. It supports individual straight/reverse phases up to ±1 rad (32.5 mm travel) and separate left/right pivots up to ±65/190 rad (about 19.6°), from the neutral position. It does not prove arbitrary combinations of those extremes. In particular, the VIN tether cannot follow the tested combined pose X=95, Z=−35, yaw=−0.35 with the existing prepared path; the geometry rejects it rather than stretching the cable. The live trial must respect table, support and tether reach and narrate operator release without inventing firmware sensors.

Eighteen drive/assembly/geometry/transfer tests pass, including exact straight/reverse displacement, physical pivot centre, phase subdivision, raised baseline handling, footprint checks, 420 supported posed tether paths and an explicit unreachable-pose rejection. Focused strict TypeScript passes for the rig and new fixture. Native `inspect-gesture-rover-pose.cjs` passes 16 rendered phase/pose samples per layout at desktop and phone sizes: actual wheel angles/body transforms, actual wheel selection/highlight, moving surface label, and all five rendered tether endpoints/lengths. Actual VIN-conductor clicking also passes in every posed case. The right-pivot render was visually reviewed. The full desktop prepared-rig operating regression passes after the optional phase/pose additions, including eighteen real surface groups, live commands/stops/fault/reset, rotating tyre/moving tether labels, pause/export and page/request/overflow checks.

This is the verified geometry foundation. The live firmware-driven, bounded operator trial is still not connected to the workshop UI; mechanical assembly, remaining rendered fits, supply insertion and final compiled/public release gates also remain pending. Keep directory-53 private and excluded from the 99 completed workshops.


## Controller-driven guided surface trials (current private checkpoint)

Connected the C++-validated TypeScript sketch model to the wheel/axle integrator and actual rendered hardware. A separate virtual operator powers logic, keeps motor power off through all 24 calibration samples, tilts the physical pad gradually, enables motor power and holds the actual thumb switch. The published-sketch model supplies the ±1 direction outputs, PWM 105 and STBY state. Those outputs feed an explicitly illustrative motor response (target 5 rad/s, 0.12 s response and 0.18 s coast), whose integrated wheel phases drive both real wheels and chassis pose. The operator releases Enable early, levels the pad, waits for tyre rest and powers both supplies off. The Arduino sketch itself has no distance, tabletop or tether sensing.

The trial advances in 2 ms model-time substeps. Nominal controller time remains one quarter of model time, as in the engineering controller preview; the guided animation plays at nominal half model speed and may slow further on a low-frame-rate renderer. Ideal acceleration frames follow the same visible pad pose; this is a simulation of the downloadable sketch behavior, not a browser Arduino binary, motor-RPM measurement or physical bus/noise emulator. One bounded maneuver is available per prepared setup. Forward/reverse finish about 30.2 mm from the mark; separate turns finish about ±18.2 degrees. No arbitrary combination or unlimited free driving is claimed. The named Reset rewinds the prepared teaching model.

The UI explains each operator/controller phase, shows the actual current calibration/command/pins, offers pause, Stop and evidence download, and keeps manual surface power/pose inputs disabled while the virtual operator owns the trial. Stop unpauses and cuts motor power, allowing visible coast rather than freezing the chassis. Window blur also cancels the virtual operator. Authored sensor read failures use the real reference-model latch and power-down path. Controller Serial lines remain the actual throttled sketch-model lines; they are not invented to show every short drive pulse.

Controlled wheel angles/rates and chassis transforms now commit together. The selected real-triangle marker is refreshed after those commits as well as during animation, avoiding a body/wheel or surface-label mismatch between frames. No shared label component was changed for the existing released workshops. The optional camera follows the actual pad during calibration/tilt, then closes in on the rover during motion; selecting a part preserves inspection, and manual camera choices switch following off.

Return after a maneuver first lifts to Y=20 mm, aligns the rover in the air, then lifts to Y=60 mm before sliding the support home and lowering onto it. This is explicitly narrated as operator repositioning, not powered steering. It avoids the VIN tether reach limit that would be exceeded by lifting the left-pivot pose directly. All wheel phases remain unchanged while the carried rover is aligned; the final stand pose is the original neutral pose. A fresh trial requires Reset, preventing accumulated or unsupported moves.

Verification: all 38 gesture tests pass, including 5,628 compiled-sketch comparison snapshots, calibration/playback, drive/transfer/geometry, jittered complete trials, paused Stop, read-failure shutdown, all moving-pad tether routes and all four completed-trial return alignments. Focused strict TypeScript passes. Native desktop and phone workflows pass all four complete trials, actual live PWM/direction observation, 24 accepted samples, actual controlled wheel/body agreement, a moving selected wheel label, coast/power-down, all five final rendered tether ends/lengths, evidence downloads, air-aligned return to the exact stand pose, reset, paused moving-trial Stop, page errors and overflow. The prepared-rig full desktop regression also passes all eighteen representative physical selections and its direction/fault/reset/pause/moving-label checks.

A subsequent phone recheck of forward/right trials and paused Stop passes with the camera-follow UI; the close rover render was visually reviewed and replaces the too-small default whole-bench view during driving. The broader whole-bench view remains available explicitly. Inventory remains 99 registered Phase 1 workshops, 51 awaiting and 61 unpublished Phase 2 guides. This sixth route is still unregistered; mechanical assembly, supply insertion, remaining full rendered fits/all-part coverage, retention/navigation, cover review and final production build/compiled/public workflows remain release requirements.


## Keyed wheel fitting and bored output necks (current private checkpoint)

Added left/right axial wheel installation before the board/wiring stages, making 37 steps. Each actual wheel slides inward along its keyed shaft, with the matching D flats already aligned. The shaft remains with the prepared motor instead of moving with the wheel. Starting assembly now also waits for the illustrated wheels to be at rest. The two wheel steps frame their actual wheel/shaft and motor together from the appropriate outboard side, improving the hub/neck view on phones. Manual close-up navigation remains available.

Replaced the closed solid gearbox neck envelopes with extruded annular necks: nominal 5.5 mm outer radius, 2.15 mm circular bore and 8.5 mm axial length. These are authored teaching dimensions, not manufacturer tolerances or an internal gearbox model. Actual shaft/hub geometry retains its existing D profiles and transforms. The nominal shaft/profile clearance in the hub is about 0.15 mm and axial overlap about 12.25 mm when seated. The wheel-to-plate and neck spacing are unchanged.

Verification: focused strict TypeScript and nine assembly/geometry tests pass. Native `inspect-gesture-rover-assembly.cjs` passes all 37 actual steps at desktop and phone sizes using vector displacement for axial as well as vertical placements. The full prepared-rig desktop operating regression passes its eighteen representative actual clicks/highlights/labels, wheel commands, faults/reset, coast, pause/export and moving tyre/tether anchors. `inspect-gesture-rover-wheels.cjs` additionally checks both rendered necks by raycasting: the centre path misses the annulus while an offset path hits it. It transforms sampled actual shaft-profile points into each actual hub-bore frame, proves containment with approximately 0.15 mm clearance, and checks zero pre-insertion overlap and approximately 12.25 mm seated overlap. Both actual axial animations pass on desktop and phone. The close phone wheel render was visually reviewed. These checks cover the displayed profiles and mesh probes, not complete internal gearbox geometry or every moving-component collision.

Remaining mechanical sequence: show insulated pads from below; place motor cases/attached shafts with the U cradles absent; raise the U cradles from below; insert their screws from above and nuts from below. Do not slide a protruding gearbox neck through an already installed cradle, or lift a screw head through a smaller chassis bore. The existing imported cradle geometry has side/pad clearance around the motor cases, while necks sit between the two cradle stations. Separate the currently grouped pads/cradles/fasteners for those stages. Caster, holder/bank/cell and supply-connector installation, remaining rendered fits/all-visible-part coverage, retention/navigation, cover and final compiled/public release checks also remain pending. Completed count stays 99 / 150; directory-53 is still private.


## Motor mounting checkpoint (private, December 1)

Expanded assembly to 44 stages with separate insulating pads, motor cases and attached shafts, cradles, screws, nuts and USB bank placement. Added bank mounting pad, moved its footprint clear of cradle screw heads, and derived its prepared USB connector position from the bank. The private Canvas now filters invisible ancestors from pointer hits so hidden future wheels cannot intercept motor selection.

Focused TypeScript and nine assembly/geometry tests passed. The complete 44-stage native run passed on desktop and phone, and the prepared operating regression passed on desktop before the final bank-pad addition. The subsequent targeted mount run passed desktop selections and sweep probes but reported an intermediate phone motor-pad / left output-neck bounding-box overlap. This remains unresolved; a bounding-box probe does not establish exact mesh contact. Do not treat this as final mechanical clearance approval.

Still private and unregistered; published inventory remains 99/150. Resolve insertion clearance, caster/AA holder fit, remaining mechanical and supply assembly, full coverage and final production checks before release.


### Motor approach clearance correction

The previous straight forward insertion could carry the projecting output neck across an already installed insulating pad. Motor placement now approaches 14 mm below the final seat, completes its forward movement during the first 70 percent, then lifts vertically between the pad stations. Both attached shafts use the same placement transform. Instructions describe the two motions.

Focused strict TypeScript and nine assembly/geometry tests pass. The targeted native mount check now passes all six fitting stages on desktop and phone, including sampled bounding-box clearances, shaft/case alignment, bore probes, bank screw clearance, real part clicks, highlights and labels. Desktop close-up visually reviewed. These remain sampled probes rather than a continuous full-mesh collision proof. The earlier unresolved sampled motor-pad overlap is resolved in this run; other release gates remain unchanged.


### AA holder / caster clearance

Moved the AA holder centre from x28 to x44 mm to clear the two right caster screw heads. Its base now occupies x12..76 mm, within the 80 mm chassis edge. Added a 0.5 mm mounting pad between chassis top42.5 and holder bottom43. The switch position and both prepared battery lead endpoints derive from the holder placement, preventing stale hard-coded terminal coordinates.

Focused strict TypeScript and six geometry tests pass. New native `inspect-gesture-rover-aa-fit.cjs` passes desktop and phone: actual holder and pad boxes clear all four rendered caster heads, pad contacts the plate and holder, and both actual terminal centres match their lead endpoints within numerical precision. This check covers those authored external envelopes, not retention strength, internal holder contacts, or the still-pending caster/holder/cell assembly sequence. Published inventory remains unchanged.


## Caster and battery assembly checkpoint

Added five stages, taking the private sequence to49: raise the prepared caster plate/fork/wheel, insert its four screw/washer sets from above, raise four lower retaining nuts, place the empty switched AA holder and mounting pad, then insert the correctly oriented prepared cell set. The switch travels with the empty holder; cells remain absent until their own stage. Replaced decorative caster heads with the existing authored through-shank/washer/bored-nut component, transformed to the four actual plate holes. Fastener groups have separate selectable metadata and highlights. This is authored placement rather than a torque or individual cell-contact simulation.

Focused strict TypeScript and nine assembly/geometry tests pass. The updated actual rendered AA clearance/terminal check passes desktop and phone with the new fastener envelopes. The complete49-stage desktop/phone native animation run now passes (`/tmp/gesture-49-native.log`): actual per-stage displacement, prior/future part visibility, wire endpoint seating, clamp motion, Next gating, supply-off controls, prepared-rig return and no page errors/overflow. Final supply insertion, remaining fits/all-part coverage and public release gates remain pending. Inventory stays99/150.


Caster/battery selection follow-up: native `inspect-gesture-rover-caster-battery.cjs` passes all six actual owner selections on desktop and phone (caster, caster screws, caster nuts, holder, switch and cells), with material highlights, visible surface labels, no page errors and no overflow. The phone selected-cell render was reviewed; the low inspection angle obscures most of the cells behind the holder, so an overhead cell showcase remains a visual refinement. These checks do not establish complete all-part coverage or release readiness.


## USB insertion implementation checkpoint

Added two final supply-cable stages (51 total): bank USB-A first, then the Uno USB-B end, with both supplies kept OFF and explicit connector labels following their illustrated plugs. The cable now uses an independent data pose, separate axial end withdrawal and a fixed500 mm centreline with authored elevated slack adjusted by bisection. It appears only when its connection stage starts; the second end stays withdrawn until its own stage.

Focused strict TypeScript and ten geometry/assembly tests pass, including441 paired insertion states proving centreline length and both endpoint continuity. The full51-stage desktop/phone native run is active in `/tmp/gesture-51-native.log`; no final browser approval yet. Existing plug/socket solid-envelope representations still need hollow shell/cavity refinement and insertion fit probes; these tests do not establish physical connector mating or full cable/component clearance. This remains an unregistered private workshop, with remaining display/retention/all-part and production release checks.


### USB browser result and hollow shells

The complete51-stage native sequence passed desktop and phone before the shell refinement, including both independent USB insertion motions, fixed500 mm centreline and the existing supply/Next gates. Replaced the two solid plugs with0.4 mm hollow extruded shells; USB-B has authored upper chamfers. The bank body now has a14x6 mm opening, a matching recessed rim, retained tongue/contact detail and a closed rear cap. These are teaching dimensions, not manufacturing or connector certification geometry.

Focused strict TypeScript passes after integration. New native `inspect-gesture-rover-usb-shells.cjs` passes desktop and phone on actual rendered meshes: centre rays miss both hollow plug shells and the bank opening/body, while offset rays hit their walls. This establishes open cavities, not full contact mating, key rejection, every swept collision, or internal electrical contact correctness. Those fitting probes and the remaining display/retention/all-part/production gates remain pending.


### Sampled USB mating probes

Added `inspect-gesture-rover-usb-fit.cjs`. On desktop and phone it checks actual plug geometry against socket wall envelopes and internal tongue geometry at41 axial positions per end. The run reports34,998 tongue samples inside the respective plug holes and37,392 wall samples without reported intrusion per layout. The bank-body wall check accounts for its pierced opening. This improves the earlier centre-ray check but remains vertex sampling plus conservative wall envelopes; it is not a continuous triangle collision proof, contact-force model or electrical mating certification. Both runs pass.

An exhaustive private-rig catalogue surface-selection audit is now running separately; record its uncovered IDs before final release.


## Catalogue surface audit

The desktop audit visited all114 metadata targets. All113 exposed targets passed actual pointer selection, matching surface ownership, material highlight and visible label. The remaining target, the IMU plated mounting rings, is physically covered by the larger screw heads/spacers in the assembled rig. No hardware dimensions were reduced to make it artificially exposed.

New `inspect-gesture-rover-mounting-rings.cjs` follows the real assembly controls through board placement, pauses before fitting retainers, then clicks/highlights/labels the actual rings. It passes on desktop and phone. The prepared-rig audit now explicitly reports that one assembly-only target and fails for any unexpected uncovered target. A full113-target phone audit is active in `/tmp/gesture-all-parts-phone.log`; final phone outcome still pending. These catalogue audits do not prove that every individual mesh subfeature has its own metadata or that every connection explanation has been manually reviewed.


## Phone catalogue and Enable-release verification

The complete113-exposed-target phone audit passes with zero failures (`/tmp/gesture-all-parts-phone.log`), matching the desktop audit. The concealed IMU mounting rings separately pass through real pre-retainer assembly controls at both sizes. Coverage therefore includes all114 current metadata targets in their applicable assembled/assembly state; it does not assert individual metadata for every mesh subfeature.

All39 current gesture unit tests pass. New native `inspect-gesture-rover-release.cjs` passes desktop and phone: actual pointer capture followed by release outside Enable, keyboard Space release after focus changes, and an explicitly dispatched window blur event each release the input, set PWM5 to0 and let actual illustrated wheel rates reach rest. The blur case verifies the handler rather than real operating-system tab switching. No page errors occur. Real navigation/unmount, full visual review and production/public-route checks remain separate release requirements.


## Lifecycle cleanup and control-panel layout

Scene cleanup now releases the global debug snapshot when its owning scene unmounts. Page-hide and document-hidden events use the existing blur/release/trial-cancellation handler, with matching listener cleanup. A private-only React harness now supports real component unmount/remount without registering a public route.

Focused strict TypeScript passes. Native `inspect-gesture-rover-lifecycle.cjs` passes desktop and phone: leave during manual wheel motion and during a live guided trial, verify Canvas and debug snapshot removal, then reopen with logic/AA/Enable OFF and no stale trial/assembly. This verifies React component lifecycle in the private harness, not the eventual public router or every browser visibility transition.

Added gesture-only desktop sticky/scrolling controls so the long control content no longer creates a mostly empty page beside it. Reviewed refreshed desktop and phone screenshots. Both have no horizontal overflow; desktop page height is1894 px at1450x1100, control viewport986 px for3029 px contents. Phone retains the existing model-first sticky stage and full-page controls. Mobile mode selection, code-oriented copy and final product-level visual review remain refinements; public routing and production checks are still pending.


## Moving rear caster

The rear caster now has a separate swivel fork and rolling wheel, with subtle moulded tread marks so rotation is visible. Its stationary mounting plate and through-fasteners remain fixed to the chassis. An ideal zero-trail kinematic helper derives local caster velocity from the actual displayed drive-wheel phase increments, the190 mm track,32.5 mm drive radius and115 mm rear lever. Roll integrates the travelled arc at10 mm caster radius; swivel uses the end tangent. Airborne transfers update phase baselines without rolling the caster. The part explanation identifies this as an ideal illustration without bearing/friction dynamics.

Three caster tests pass, including straight/reverse travel, airborne baselines, symmetric pivots and equal roll for one large versus100 small pivot increments. Focused strict TypeScript passes. The extended full native driving regression passed all four directions, actual caster transforms, Pause/Stop, fixed tether lengths and stand return on desktop and phone before the arc correction. After correcting chord-based frame dependence, a phone forward/right plus Pause/Stop/return run passes on the final formula (`/tmp/gesture-caster-final-native.log`). Full rendered collision/contact proof and final visual/public-router/compiled release remain pending; the catalogue count stays99.


## Compiled private-entry verification and matching cover

Full application `tsc -b` passes. Vite builds the application plus the private fixture as separate HTML inputs (4068 modules,28.51 seconds); this is a local verification bundle, not public workshop registration or cloud deployment. The existing large-chunk warning remains. A separate preview runs on5191 while development5190 remains available.

New independent `inspect-gesture-rover-compiled.cjs` passes desktop and phone. It visits the existing five public guide stages, checks no horizontal overflow, downloads gesture_rover.ino and proves byte identity with the shipped file. The actual downloaded sketch is compiled in the existing host harness for four direction/release cases per layout; expected direction pins, PWM105 and stopped STBY/PWM match. It then visits the compiled private HTML and verifies24-frame calibration, four real wheel commands, release/coast and unmount/debug cleanup with no failed local assets, page errors or browser source-module imports. Host execution remains a control-flow reference, not an AVR/device timing proof.

Replaced the old simplified project-cover render with a150 KB high-resolution capture of the actual detailed rig and pad; reviewed the result. Public six-route integration, final student-facing copy/visual refinement and release inventory update still remain. The public registration count stays99/150.


## Public sixth-stage release — December 1

Registered directory-53 and its dedicated lazy rendering branch after the preceding private checks. The student-facing introduction now explains building, selecting parts, raised-wheel tests and held/released Enable without private-engineering status copy. All 51 assembly instructions remain available. No cloud deployment was performed.

Final validation: all42 gesture unit tests, full application tsc-b and the standard single-entry production build pass (4065 modules,29.74 seconds; existing large-chunk warning). Independent compiled public-route checks pass at1450x1100 and390x844 with no source-module browser imports, page errors, failed local assets or horizontal overflow. All six route tabs navigate, the actual downloaded sketch is byte-identical and passes four direction/release host cases per size, the actual bank surface selects and labels inside the app shell, calibration collects24 samples, all four wheel commands/release/coast work and leaving via Overview removes the scene/debug reference. Direct workshop navigation also passes. Both full-page public layouts were visually reviewed.

The authored geometry, ideal kinematics and illustrative motor/coast assumptions remain explicit; earlier sampled fits are not continuous collision, manufacturing or physical-device certification claims. These are model limits rather than outstanding implementation gates. The sixth stage is now released in local/source code; the completed count is100/150, with50 Phase1 and61 Phase2 remaining. The next project is directory-54.
