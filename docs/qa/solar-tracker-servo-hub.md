# Solar tracker separate servo source

Private fixture: `scripts/fixtures/tracker-servo-hub.html`. Directory-60 remains unpublished.

## Physical and electrical model

The authored classroom 5 V unit has a closed 60 × 38 × 20 mm enclosure, insulating feet, cover screws, vents, inset output display, clickable rocker switch and output indicator. It represents a prepared matched source/distributor, not manufacturer CAD, current certification or an internally simulated regulator.

Two actual three-pin output rows mate with the pan and tilt factory plugs. Each pole is separately selectable: brown return, red +5 V and orange command. Fully seated sleeves overlap the male tips by 3.7 mm with a 0.05 mm plastic gap. The input sockets have actual open bores and spring leaves; their jumper tips overlap the spring interval by 2 mm. D9 feeds pan, D10 feeds tilt, and the unused Uno GND beside VIN supplies the common reference.

The three independent 250 mm command/reference leads use rounded, layered service routes. PAN and TILT have different source heights and forward offsets to avoid crossing at adjacent Uno sockets. They sweep around the left side of the hub below the raised factory cable guides. Either end can be withdrawn independently, paused and refitted. Rendered tubes retain their allocated buffers during fitting.

The motor-positive rail never joins the USB-fed sensor-positive rail. Motor return goes directly to the separate source; the reference jumper establishes signal meaning without routing motor current through the breadboard. Motor power, whole-plug seating, corresponding signal, common reference, USB and installed sketch remain distinct conditions. The present private fixture deliberately has neither USB nor programming: switching on lights the display and source indicator, but cannot command either servo. Output must be off before changing any removable connector. A moving connector immediately locks out output enable.

## Verification

Five data tests pass for the revised factory leads and hub: fixed nominal lengths, endpoints and inverted/indexed transforms, mating/pole positions, input/output contact thresholds, signal/reference independence and separate positive rails. Focused strict TypeScript passes.

`inspect-tracker-servo-hub-clearance.cjs` passes 38 sampled configurations: fifteen tilt positions at pan 90 degrees plus four combined travel limits, with factory plugs and input jumpers both seated and fully raised. Checks include 24 rendered wire paths, 401 interwire samples, and 1001 samples per factory core/new input lead against actual world-space hardware triangles, including scaled Uno geometry and instanced breadboard contacts. The corresponding own copper/crimp termination is excluded; other contacts and housings remain checked. The bench floor is decorative and excluded. This is sampled visual clearance evidence, not exhaustive collision, cable stress or electrical certification.

Native mating/interaction and 42-part/label checks are retained in the adjacent scripts. Their current results are recorded below after each completed browser run. Only one native GPU job runs at a time.

## Remaining release work

USB/programming, controller-driven optical tracking and weather boot-latch trials, complete sequential assembly/undo/persistence, aligned five guide stages, narrated working demo and public six-stage desktop/phone verification are still required. No workshop is registered at this checkpoint. Published workshops remain 105 of the frozen original 150; 45 Phase 1 and 61 Phase 2 guides remain.

## Controller coupling foundation

`solar-tracker-runtime.ts` now joins the retained sketch-equivalent controller to actual optical readings at the physical pan/tilt pose. Requested angles are distinct from physical angles; each powered, referenced, programmed axis approaches its request at an explicit illustrative no-load 180 degrees/second. USB loss preserves physical pose while clearing sketch SRAM. Weather availability is probed at boot and remains latched; a later broken bus returns failed readings without affecting steering. A missing light path suspends the teaching trial rather than inventing deterministic floating ADC values. Reset reprobes after repairs.

Five runtime tests pass: USB/upload gates; boot/reset and weather disconnect behaviour; gradual light acquisition and dark hold with ongoing weather reports; independent command interruption and physical slew; fractional-frame clock accounting. Focused strict TypeScript passes. This foundation is not yet connected to a public workshop or a rendered USB/programming scene.

## Completed native checkpoint

- `inspect-tracker-servo-hub-parts.cjs`: all 42 physical owners directly ray-clicked from a different selection at 1300/390 px, actual material highlight and explanatory text verified. Candidate points use actual triangle centres with a screen-grid fallback and five subpixel occlusion checks; hidden surfaces are not clicked through.
- `inspect-tracker-servo-hub.cjs`: eight independent fits, actual output/input metal overlap and plastic gap, immediate enable lockout while fitting, output/command distinction, actual 3D rocker interaction, paused withdrawal and refit, stable GPU buffer ownership and rendered 250 mm leads within 0.75 mm discretisation tolerance. Both widths pass without page errors or overflow.
- `inspect-tracker-servo-hub-labels.cjs`: all 42 labels stay within 0.01 mm of actual rendered surfaces across three combined travel poses at both widths.
- All 50 tracker data/behaviour tests pass together. Hub/runtime focused strict TypeScript passes. The new desktop whole-bench screenshot was reviewed; individual inspection remains important at this overview scale. Matte bench and offline lights give hardware a consistent setting.

Evidence: `/tmp/tracker-hub-parts.log`, `/tmp/tracker-hub-native.log`, `/tmp/tracker-hub-labels.log`, `/tmp/tracker-hub-clearance.log`, `/tmp/tracker-all-unit.log`, `/tmp/tracker-hub-types.log`, `/tmp/tracker-runtime-types.log`; screenshots `/tmp/tracker-servo-hub-1300.png`, `/tmp/tracker-servo-hub-390.png`. All native browser jobs finished and closed. The earlier partial part-test run was interrupted by a development-page reload; the full final run passes with source files held unchanged.
