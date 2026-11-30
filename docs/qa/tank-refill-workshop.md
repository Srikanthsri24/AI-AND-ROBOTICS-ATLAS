# Two-tank refill workshop — directory-54

Status: controller foundation only. The existing five-stage guide remains available; no sixth-stage registration or completed-count increase yet. Phase1 stays100/150.

## Hardware and layout requirements

Use the actual three SEN0485 point-level sensors (supply reserve, receiving low and receiving high), source-based Uno, STEMMA MOSFET driver, independently supplied5 V peristaltic pump, two thin-wall tanks, elevated dry electronics, spill tray and a secured inlet/outlet with an air gap. Model the actual contacts and separate motor current from sensor/breadboard distribution. Reuse accurate component geometry where it represents the same physical part, while authoring a distinct two-tank installation, hoses, wiring and assembly. Do not reuse the older simplified demo reducer as the controller reference.

Manufacturer references checked:

- [DFRobot SEN0485 documentation](https://wiki.dfrobot.com/sen0485/): active-low digital detection, green OUT/red VCC/black GND and nonmetal sensing wall limits. These three sensors indicate threshold states, not measured continuous depth.
- [Adafruit MOSFET driver overview](https://learn.adafruit.com/adafruit-mosfet-driver?view=all): active-high low-side driver, terminal output and flyback diode. Retain the existing source-board attribution when using its PCB geometry.

These sources belong in engineering documentation; the product remains a standalone lesson without outbound-reference navigation.

## Controller reference checkpoint

`tank-refill-controller.ts` follows the shipped `tank_refill.ino` loop order. It preserves the three-bit candidate and200 ms stability qualification, demand hysteresis, immediate raw upper/dry-source/conflict stop, confirmed conflict latch,45-second uninterrupted-run timeout and serial R/r reset qualification before the loop's new pump command. The350 ms report cadence and emitted CRLF text match. D9 is a command; independent supply availability and authored water motion will be separate scene state.

Focused strict TypeScript and five tests pass. `check-tank-refill-sketch.cjs` compiles the unchanged downloadable sketch with host Arduino IO stubs. Four deterministic timelines produce12,021 snapshots matching all controller fields, actual D9 output and serial bytes. The host uses native unsigned long, not AVR-width rollover; uint32 rollover and invalid-input handling are separate browser-reference tests. No hardware latency, capacitance/noise, actual pump flow or AVR timing is inferred from host parity.

## Remaining implementation and release evidence

Create the distinct realistic bench and all important actual-part/wire selection/highlights with what/why/connections. Animate sensor placement, electronics mounting, hose and wire assembly. Couple authored water transfer to a visibly operating peristaltic mechanism and the verified control command. Teach low/high hysteresis, source-empty stop, contradictory inputs, blocked flow/run timeout and qualified reset with clear labels and calibration instructions. Verify native desktop/phone clicks, moving labels, placement and connector fits, stop/reset/pause, source/download agreement, guide navigation and independent compiled routes before registering and updating inventory.

## Wet-side geometry checkpoint

Added an independent two-tank layout and private `scripts/fixtures/tank-refill-wet.html` preview, not a public sixth route. Tanks have separate floor/wall solids and open tops:43x43x75 mm exterior,2.4 mm walls,60 mm illustrated usable range (87.6 mL). Water sits above the floor, inside the walls, below the rim. Three separate SEN0485 instances occupy the source15%, receiving30% and receiving75% marks, with distinct housing/face/potting IDs and what/why/connection explanations. Their bodies follow the documented nominal10.6x16.9x4 mm external envelope; the sealed interior is not invented. Full factory leads are explicitly absent at this stage.

Two layout tests and focused strict TypeScript pass. Native `inspect-tank-refill-wet.cjs` passes at desktop and phone sizes: actual face/wall contact probes for all three sensors, clearance between receiving housings, each housing's actual surface click/owner/material highlight/visible label, water-volume removal at0%, and independent wet-mask updates through actual keyboard-operated sliders. No page errors or horizontal overflow. Reviewed the selected phone sensor and whole bench render. An additional native camera check confirms Whole bench restores the initial camera after close inspection.

The verified loop controller is not yet driving a physical pump or water transfer here. This remains a geometry fixture with manual illustrated levels, not a completed workshop. Dry electronics, source-accurate motor/driver, complete leads/tubing, assembly, flow/controller integration and release verification remain pending.

## Dry electronics and mounting checkpoint

Added the source-based Uno R3 and Adafruit MOSFET driver on a190x80 mm shelf behind the spill tray, with four supports and six actual PCB-aligned mounting axes. Each has a bored6 mm spacer, downward shank, upper washer/head and bored lower nut; the shelf has matching holes. Separate metadata identifies the boards, driver contacts/components and each mounting spacer/screw/nut. No electrical wiring or power is connected yet.

The shared MOSFET renderer now accepts an optional partPrefix; its default remains tap-. New refill instances use refill- throughout actual surface ownership, click callbacks, material selection and named indicator meshes. Original PCB attribution remains in the existing data/renderer.

Three layout tests pass. Focused strict TypeScript includes both the new fixture and existing AutomaticTapWorkshop. Native `inspect-refill-dry-electronics.cjs` passes on desktop and phone: six rendered PCB/spacer/shelf centre rays miss the bores while offset rays hit surrounding material; spacers meet PCB undersides, washers meet tops and nuts meet the shelf underside. Actual MCU, MOSFET, SIG and OUT+ contacts plus representative spacer/nut selections highlight and label correctly. The existing tap workshop's default-prefix MOSFET also passes an actual click/highlight compatibility check. These probes cover authored mounting geometry, not bolt-thread physics or every connector fit.

Reviewed whole-bench desktop/phone renders. Added shadows for the shelf/supports/Uno and verified the updated render without page errors. The dry shelf stays outside the wet tray footprint. Pump installation, full wiring and plumbing, assembly animation, controller/flow coupling and release verification remain pending; directory-54 stays unregistered and the total stays100/150.

## Raised pump and cutaway checkpoint

Added the existing detailed3910-envelope peristaltic model under project-specific refill- IDs, with a distinct raised bracket and anchored stand between the tanks. The motor stays below the dry shelf; the foot is entirely behind the wet tray. The bracket has a motor clearance bore and matching50 mm-pitch flange holes. Foot anchors pass through newly pierced work-surface holes rather than solid board geometry. Fastener dimensions are authored nominal teaching fits, without threads or tightening physics.

The private controls open the cutaway and run/pause an explicitly labelled mechanical demonstration. Three rollers and the deformed silicone tube move at an illustrative60 RPM. This is independent of electrical power and does not move the manually set tank water. Closing the cutaway clears selection and stops/disables the mechanism preview. Full wiring, external tubing, automatic controller/flow integration and assembly remain absent.

Focused strict TypeScript and four layout tests pass. Native `inspect-refill-pump.cjs` passes desktop and phone: actual pump envelopes clear the tanks/shelf; the sampled motor surfaces clear the bracket bore; centre rays miss real flange/bracket/anchor bores while offset rays hit surrounding material; the foot contacts the work surface outside the tray. Actual motor, flange, foot, fastener and roller clicks highlight and show labels. Rotating roller geometry matches the committed phase, its selected surface marker follows the moving object, pause holds phase and manual water remains unchanged. Closing the cover disables the unpowered cutaway preview. No page errors or horizontal overflow. Reviewed the full desktop bench and selected phone cutaway. These are mesh probes and illustrative motion, not a continuous collision, motor or fluid-pressure solver.

Directory-54 remains private/unregistered; total100/150.

## Continuous hoses and rim guides checkpoint

Raised/moved the pump to[0,80,4] mm to leave room for smooth downward bends at its original free tube leads. The motor/terminals now clear the electronics shelf in front rather than relying on being entirely below it. Updated the prepared stand and added diagonal braces; foot anchors remain behind the tray. The pump's earlier pose is historical.

Added two hollow silicone runs,5 mm OD/3.5 mm bore, continuous with the original pump leads. Rounded routes pass over tank rims without piercing the walls. The intake ends at y16, above the floor and below the y21.4 reserve mark. The outlet ends downward at y90,5 mm above the rim and17.6 mm above the maximum illustrated surface. Prepared rim saddles seat on the tank tops; bored5.3 mm guides hold the vertical tube runs. There are no invented butt-joint/barb connections: these are selectable sections of one continuous tube path.

Focused strict TypeScript and five layout tests pass. Radius-padded path samples clear tank wall regions. Native `inspect-refill-plumbing.cjs` passes desktop and phone: actual external starts meet averaged original pump end-ring centres, actual hose vertices avoid the tank wall solids, end-centre rays pass through while offset rays hit tube material, guide bores are open and saddles meet tank rims. Both hose and guide selections highlight and label. Reviewed desktop/phone whole-bench renders.

The relocated-pump native regression also passes both sizes: motor/bracket and mounting/anchor bores, pump/tank/shelf envelopes, representative component clicks, moving roller anchors, pause and unchanged manual water. Full electrical wiring, automatic flow/controller integration, assembly and release checks remain pending. These are sampled geometric checks, not a flexible-hose stress or pressure solver. Directory-54 stays unregistered; count100/150.


## Intact sensor factory harness checkpoint

Added nine separately selectable green OUT/red VCC/black GND conductors from the three sealed sensor exits to three distinct dry factory socket housings. Three-position housings have open square channels and separate metal contact leaves/crimps. Insulating supports meet the shelf and housing undersides. Original lead order is preserved; no cut leads or jumper extensions are implied. The source socket sits clear of the Uno USB area; lower and upper sockets have separate X/Z positions to avoid routing through one another.

Each exposed centreline is507 mm plus an8 mm connector envelope, retaining the nominal515 mm teaching length. Individually solved rounded slack arches replace the initial squared loops while preserving endpoints and length. Routing stays around the wet area and above/around the shelf. The whole-bench camera now frames actual hardware and wire bounds responsively. This is authored routing, not a cable elasticity or gravity solver.

Focused strict TypeScript and six layout tests pass. Radius-padded route samples clear the tank walls and shelf; destinations are distinct. Native `inspect-refill-sensor-leads.cjs` passes desktop and phone on the rounded routes: actual nine rendered path endpoints match sensor exits and socket rear positions, nominal lengths remain515 mm, all nine housing channels are open with surrounding plastic, and socket supports contact both shelf and housings. All nine conductors, three housings and three representative OUT contacts pass actual clicks, material highlights and visible labels. IDs are unique across the combined scene. Whole desktop/phone renders were reviewed; the final rounded desktop render was additionally reviewed.

Factory leads remain disconnected from the Uno. Separate extensions, sensor power distribution, driver/pump/USB supply wiring, automatic flow/controller integration, assembly and release checks remain pending. No public registration; total100/150.


## Sensor distribution source checkpoint

Added a dry mini breadboard with two separately owned five-hole metal contact strips for sensor5 V and GND. Each reserves a Uno feed and three sensor connections, leaving one spare socket. The local wrapper replaces only the designated instanced contacts with independently selectable matching geometry. Seven layout tests and focused strict TypeScript pass. Native clicking, material highlighting and visual review remain pending for this addition; no extensions or power connection are fitted yet. Directory-54 remains private and unregistered; total100/150.


## Verified distribution and Uno feed checkpoint

Added separate male-to-male 5 V and GND-P1 feed jumpers from source Uno power sockets to row 1 of the designated independent breadboard strips. Four metal pins insert 3 mm below socket tops; connector boots meet both pins and insulated curves. All other strip contacts remain independently usable. Logic power is still disconnected.

Focused strict TypeScript and eight layout tests pass, including actual source power socket coordinates, separate strip assignments, endpoint/tangent checks and radius-separated sampled feed routes. `scripts/inspect-refill-distribution.cjs` passes 1450 px desktop and 390 px phone: only the two replaced source bars, ten rings and twenty springs are suppressed; eight remaining socket holes expose their owned metal; board base meets shelf; four rendered pin/boot/socket heights and both wire endpoints agree. Actual clicks, highlighted material and visible labels pass for board body, both strips and both feeds. No page errors or horizontal overflow. Whole-bench desktop/phone screenshots were inspected.

These checks do not prove full circuit completion. Nine sensor extensions, driver/motor and supply wiring, controller/flow integration, assembly and release verification remain pending. Directory-54 stays private, total100/150.


## Sensor extension harness checkpoint

Nine separately selectable removable male-to-male extensions now join the intact factory sockets to source D4, lower D2, upper D3 and six distinct distribution sockets. Each extension has an actual horizontal factory-socket pin/boot, vertical board pin/boot and continuous insulated curve. Pins insert3 mm; each boot meets its exposed pin and wire. Distribution feed rows remain separate and row5 remains spare. Wet=LOW descriptions agree with INPUT_PULLUP. Logic supply remains disconnected.

Focused strict TypeScript and nine layout tests pass. The extension test checks all mappings, distinct destinations, endpoints/tangents and sampled radius separation between each extension and all other extensions, existing feed jumpers and factory wires. Native `inspect-refill-extensions.cjs` passes desktop/phone actual nine rendered endpoints, eighteen insertion positions and every extension click/material highlight/visible label, with no page errors or horizontal overflow. Desktop and phone whole-bench renders reviewed. Authored elevated service loops are illustrative routing; cable gravity, length tolerances and physical installation clearance are not certified by these samples. Further realism refinement remains part of release review.

Driver/motor and USB/separate load-supply wiring, controller/flow integration, assembly and release verification remain pending. Directory-54 stays private and unregistered;100/150 completed.

Distribution/feed native regression also passes desktop/phone after the extensions are fitted. The strip inspection now zooms onto each actual spare row5 metal ring; the previous broad strip framing could no longer resolve exposed metal between occupied sockets. Both spare bores, strip selections, board selection and feed wire selections remain verified.


## Keyed driver plug and transfer-model checkpoint

The private rig now includes the source-based keyed three-position plug translated to the raised driver. A local seated/unplugged inspection control exposes its actual paired metal leaves, alignment key and attached colour-coded tails. Added an optional part prefix to the shared plug without changing its default tap IDs. Driver factory tails remain free; no D9 or load supply is represented as connected yet. This inspection toggle is not the final animated assembly flow. Updated the private header to describe the fitted sensor extensions accurately.

Focused strict TypeScript passes. Native `inspect-refill-driver-plug.cjs` passes1450/390: all three seated leaf/pin contact heights match, all channels are actually open through the housing with surrounding plastic, and actual plug/key/three tails plus three unplugged contacts pass clicks, highlights and visible labels. The desktop whole-bench render was reviewed. Existing `inspect-tap-stemma-plug.cjs` passes unchanged default namespace, all eight part selections, pin stops/floor/key fits, fitting-path checks, attached labels and VIN/SIG supply gating.

Added a separate fixed-step educational transfer model using the already sketch-verified controller loop. It conserves illustrated tank water, separates D9 command from load supply/wiring/plug gates, advances motor phase only with a complete circuit, and allows a blocked tube to rotate without water before the sketch timeout. Six tests pass: normal refill/upper stop and conservation, independent circuit gates, source-low stop/recovery, blocked-flow45-second lock/reset, conflict settling/lock/reset and input/clock wrap validation. Focused strict transfer TypeScript passes. The8 mL/s test flow and60 RPM visual phase are authored teaching values, not measured pump specifications. This model is not yet connected to the scene.

Remaining: driver and pump leads, logic and separate load supplies, automatic visible transfer integration, assembly animation/instructions and full release verification. Directory-54 stays private and unregistered;100/150 complete.


## D9 lead and animated keyed fitting checkpoint

The white driver SIG factory lead now reaches the actual Uno D9 socket with its own exposed male contact, insulated boot and selected wire surface. Its authored120 mm service route is kept constant by a slack-curve solver through the plug pose. This length is an illustrative scene choice, not a manufacturer specification. VIN and GND tails remain unconnected.

The plug and attached lead now share a smooth local fitting phase, including the source plug's lift/slide trajectory. Toggling seated/unplugged retains the current selection so its actual surface label follows the moving mesh or changing tube triangles. The fixed D9 pin and boot stay in their socket. This local fitting animation is groundwork for the full assembly sequence.

Ten layout tests and focused strict TypeScript pass. The new test checks the exact source D9 coordinates, actual plug-tail endpoints, curve tangents, constant length and radius-separated sampled clearance to sensor/factory/feed wiring at21 fitting positions. `inspect-refill-driver-signal.cjs` passes desktop and phone: inherited plug/contact fit and all part selections, actual signal-wire selection/highlight/label, intermediate animated phases, constant rendered path length, retained selection/visible label, moving barycentric surface anchor and matching wire-to-tail/boot endpoints. No page errors or overflow; final phone bench render reviewed. Clearance samples do not certify cable mechanics or physical manufacturing tolerances.

Remaining: motor leads, common reference and independent load/USB supplies, automatic visible transfer integration, full assembly flow and release verification. Directory-54 remains private and unregistered;100/150 completed.


## Motor output harness checkpoint

Added separate positive and switched-negative motor leads around the dry shelf edge and behind the pump. Each has individually selectable insulation, stripped clamp end and motor connector. The driver copper centre is raised to4 mm above its PCB origin: its lower surface touches the existing output contact and its upper surface touches the closed clamp spring. Insulation begins outside the actual terminal housing. The motor-end insulating shell has a true slot, paired metal leaves gripping the existing flat tab and a continuous boot/wire transition. No motor supply is connected yet.

Eleven layout tests and focused strict TypeScript pass. New sampled checks cover the output/lug mapping, source and destination endpoints, shelf clearance, motor-rear clearance, separate motor leads and clearance to the existing sensor/factory/feed and representative seated/unseated signal routes. Native `inspect-refill-motor-leads.cjs` passes1450/390: two contact/spring/copper touch pairs, four motor-leaf/tab interfaces, open connector slots with surrounding housing and actual wire-to-copper/boot endpoints. All six actual lead/end selections pass material highlight and visible surface labels. No page errors or horizontal overflow. Desktop and phone bench renders reviewed. Checks are authored geometric samples, not electrical or mechanical certification.

Remaining: Uno/driver common reference, independent load and USB supplies, automatic visible transfer integration, full animated assembly/instructions and release verification. Directory-54 remains private and unregistered;100/150 completed.


## Common-reference connection checkpoint

Added the GND-only driver header through actual JP3 pad1 and a separate black female-to-male jumper to actual Uno GND-P2. Header geometry has a pierced insulating base and underside solder around the square pin. The female end has an open shell, paired metal leaves, internal bridge and boot. Sensor ground still uses GND-P1. The positive sensor5 V and independent motor VIN are not bridged. VIN, SIG and OUT breakout holes remain unused. Motor supply return will still use the separate keyed black factory lead; it is not routed through this Uno reference jumper.

Twelve layout tests and focused strict TypeScript pass. New tests verify source GND nets, exact pad/socket coordinates, pin-corner/bore clearance, wire/boot endpoints and sampled clearance to the existing sensor, factory, feed, motor and21 fitting poses of the signal lead. `inspect-refill-ground-reference.cjs` passes desktop/phone actual header base/PCB and solder/underside contact, female leaf/pin and bridge/tip contact, wire-to-boot endpoints and all four pin corners clearing the actual bore. All four actual header/wire/female/male parts pass clicks, highlighted materials and visible labels. No page errors or horizontal overflow. Desktop whole-bench render reviewed. These are geometric checks of authored teaching hardware, not manufacturing-tolerance certification.

Remaining: independent motor supply and its keyed VIN/GND leads, USB logic supply, automatic visible transfer integration, complete assembly instructions/animations and release verification. Directory-54 remains private and unregistered;100/150 completed.


## Independent motor supply hardware checkpoint

Added an enclosed regulated5 V source behind the wet apparatus and a centre-positive barrel adapter on the dry shelf. The routed low-voltage cord meets the actual strain relief and source enclosure face. Barrel plug metal sleeves and separator, jack contacts, open housing bore and separate screw clamps are individually selectable. A private withdrawn/seated inspection toggle exposes the actual coaxial contacts. Its VIN/GND leads remain unfitted; this does not enable the pump. The toggle is not yet the final animated assembly operation.

Shared power hardware now accepts optional project placement, cord curve and part prefix; defaults retain the existing tap geometry/namespace. Added a refill-specific cord route. Motor leads were rerouted outside the new adapter and behind shelf supports rather than leaving their previous route intersecting the jack.

Focused strict TypeScript and13 layout tests pass. The new supply test checks external source placement, dry shelf height, cord endpoint positions and sampled radius-separated clearance to installed conductors at five barrel positions. `inspect-refill-power.cjs` passes desktop/phone actual cord endpoints, shelf contact, open jack housing bore and all14 supply part selections/highlights/labels with no page errors or overflow. Revised `inspect-refill-motor-leads.cjs` passes desktop/phone all previous clamp/lug contact and endpoint checks plus radius-padded sampled route exclusion against actual power hardware bounds. The clearance checker converts each sample to world coordinates once before testing all boxes. Existing `inspect-tap-power.cjs` passes default coaxial separation/insulator/unplug clearance, all14 actual part selections and barrel-dependent driver VIN indicator. Desktop and phone refill renders reviewed. These remain authored geometric checks, not manufacturer tolerances or physical cable simulation.

Remaining: keyed VIN/GND leads into the independent supply clamps, USB logic power, automatic visible transfer integration, full assembly instructions/animation and release verification. Directory-54 remains private and unregistered;100/150 completed.


## Keyed independent-supply leads checkpoint

Red VIN and black GND factory leads now connect the keyed driver plug to the separate supply's positive and negative screw clamps. Each has an intact square male pin, moulded grip and boot; wire exits meet the boots and original plug tails. Authored service lengths160/180 mm remain fixed through the same fitting phase as the plug and D9 lead. These are illustrative scene lengths, not a manufacturer cable specification. The Uno5 V rail remains separate; the direct black motor return and the existing Uno common-reference jumper have different roles.

The square pin's lower corners now rest on the authored.65 mm brass bore. Supply screw closing offsets are adjusted locally so each screw bottom touches the actual pin top. This corrects a small gap rather than relying on the default clamp setting. The shared tap supply default remains unchanged.

Focused strict TypeScript and14 layout tests pass. The new test checks circuit endpoints, length/tangents and sampled conductor clearances at21 plug phases, including the D9 lead and barrel-cord positions. Native `inspect-refill-supply-leads.cjs` passes desktop/phone actual lead lengths/endpoints, open clamp entries with surrounding housing, square-corner/brass and screw/pin contact, all four lead/header selections/highlights/labels and intermediate animated phases with preserved length/selection. No page errors or overflow; desktop/phone renders reviewed. These are authored geometric checks, not electrical or manufacturing certification.

Remaining: USB logic-power connection, integrated visible controller/pump/water trials, full assembly instructions/animation and release verification. Directory-54 remains private and unregistered;100/150 completed.

The focused supply-lead test also passes after strengthening barrel-cord clearance to2.3 mm (wire and cord radii plus margin), while keeping1.25 mm for the smaller conductors.


## USB logic-power hardware checkpoint

Added a separately positioned programming computer, actual open USB-A/B shields and contact inserts, grips/strain reliefs and a routed USB jacket. The Uno face is derived from its source X2 socket. The host platform and port are translated together beside the rig. The refill screen title is project-specific. Shared USB hardware accepts optional names/placement/pose/title while preserving tap defaults.

A local animated USB connection uses the existing ordered motion helper: computer first, then Uno; disconnect Uno before computer. Logic power and the actual Uno ON indicator require both visible ends to be seated. A local slack-height solver retains an illustrated200 mm jacket through fitting; this is an authored service length, not a manufacturer specification. The host has no real USB/browser device access. Controller reports and automatic water transfer are not yet integrated.

Focused strict TypeScript and three new USB tests pass: exact Uno/host endpoints and service length, ordered/time-partition-independent connection gating, and sampled radius-separated cord clearance to installed conductor families through11 connection states. Native `inspect-refill-usb.cjs` passes desktop/phone four actual Uno contact pairs and four host pairs, cord-to-grip endpoints, radius clearance to actual hardware bounds, two-phase connection/power gating and disconnect power-off. The actual rendered tube's motion path keeps200 mm throughout sampled intermediate frames, and all121 rendered cross-section centres agree with that path in both free and mated states. All12 actual computer/USB part selections/highlights/visible labels pass, without page errors or horizontal overflow. Desktop and phone bench renders reviewed. Existing `inspect-tap-usb.cjs` passes original contact pairs, cable clearance, all12 selections and connect/disconnect power gating. These checks concern authored educational geometry and simulated logic power, not USB hardware certification.

Remaining: integrate controller, driver indicators and visible pump/water transfer trials; full assembly instructions/animation and release verification. Directory-54 remains private and unregistered;100/150 completed.


## Integrated controller, motor and visible transfer checkpoint

The private trial now consumes the sketch-verified loop reference in20 ms steps. Actual USB mating gates logic power; a separate motor-source switch, visible barrel state and keyed-plug fitting gate the load circuit. D9 request remains distinct from motor rotation. The driver VIN/SIG indicators, pump's controlled rotor phase, source/receiving water surfaces, actual hose flow pulses and outlet stream follow the same trial state. Blocked tubing permits motor rotation without water. Serial rows from the loop appear on the project computer screen. A queued serial R reset control is present.

Added an explicit low-level setup action and a return to manual inspection mode. Trial entry snapshots the manual water quantities; changing power/blockage does not reset demand/hysteresis. Manual sliders are disabled during the trial. The motor is drawn at an illustrative60 RPM and transfer at8 mL/s; these are teaching values, not measured performance or a hydraulic solver. Visible pulses are illustrations within the actual hose paths, not a fluid simulation. Fixed hardware is memoized to avoid rerendering all board/cable geometry on each water update.

The transfer state now separates overall trial time from firmware uptime. USB power loss resets firmware uptime/controller memory; serial reports therefore wait for restored uptime instead of using elapsed unpowered trial time. Seven transfer tests pass, including the new uptime/report/reset/wrap case. Focused strict TypeScript passes. The existing unchanged-sketch controller comparison remains separate evidence.

`inspect-refill-transfer.cjs` passes desktop/phone: actual D9-high/SIG indicator with load off and zero motor/flow, volume conservation, rendered tank levels, actual rotor phase, stream height/endpoints and representative inlet/outlet pulse positions, direct stream selection/highlight/label, continued filling above the lower mark and stopped phase/water/flow at the upper mark. Blocked-tube no-water rotation, clearing blockage, barrel stop/restart while D9 stays requested and USB shutdown all pass. Reads occur after module imports and the inspection snapshot is also published on scene commit, avoiding stale test snapshots across asynchronous loads. No page errors or horizontal overflow. The manual pump regression passes desktop/phone actual fits, selected parts, moving roller label anchor and pause/manual-water behaviour. Working desktop render reviewed.

Full assembly/instructions, further source-low and latched fault/reset runtime trials, camera/presentation review and production release verification remain pending. Directory-54 stays private and unregistered;100/150 completed.


## Source-low, stuck-sensor, reset and focused-view checkpoint

Added a40%-source/20%-receiving preset so the source reserve interrupts filling in the receiving tank’s middle range. Replenishing/emptying the source uses a pure water-adjustment operation that preserves controller memory, clocks, rotor phase and transferred history. New trials intentionally restart the controller; within a trial, source adjustment does not clear a latched fault.

A held-wet upper input is an explicit sensor-fault override, not a change to tank water. Actual lower/source bits remain derived from their visible water. Readouts and trial inputs use the same effective mask. Restore valid readings, allow settling and send R with a wet source and stopped command to clear a lock; resetting while conflict remains or the source is dry is rejected by the unchanged sketch reference. Fault readouts now use student-facing descriptions.

Added Pump & tanks framing based on actual tank/pump/hose bounds, selected automatically on trial entry. Whole bench remains available. Desktop/phone bounds checks prove the main tank/pump extents stay in view; both focused renders were reviewed.

Eight transfer tests and focused strict TypeScript pass, including water adjustment preserving state/validation. `inspect-refill-faults.cjs` passes desktop/phone source-low stop before the upper mark, source-low serial report, middle-level retained demand resuming after replenishment without reboot, upper-held-wet lock while visible receiving water is below the low mark, conflict reset rejection, persistent lock after restoring upper input, dry-source reset rejection and valid-source R recovery. Desktop additionally runs the full unaccelerated45-second simulated blocked-flow interval, confirms timeout remains latched after clearing blockage, then recovers via R. No page errors or horizontal overflow. The timeout trial has a180-second wall-clock watchdog for future runs.

Remaining: full assembly instructions/animation, final presentation/coverage review and production release verification. Directory-54 remains private and unregistered;100/150 completed.


## Animated wet-side foundation checkpoint

Added the first six physical build operations: prepared base, spill tray, four supply pads, empty supply tank, four receiving pads and empty receiving tank. Each has why/how/check instructions, actual-group staging, one-second eased fitting, previous-step reversal and a return to assembled inspection. Cameras frame only visible hardware during assembly and refit as each next part appears. Normal trial/power controls are hidden and disabled, both tank quantities are empty, and power requests are switched off on entry. Later dry-side/pump/sensor/wiring phases are explicitly not represented as assembled in this partial build view.

Corrected the six-millimetre unsupported gap beneath both tank floors with eight prepared insulating support pads. Their bases meet the actual tray floor and their tops meet the actual tank bottoms. Eight printed location rings and the SUPPLY/RECEIVING text belong to the tray, so they move with that actual part. Empty-tank build opacity is increased for visibility; no dimensions change. Existing guide materials/first placement instruction now include the eight pads without changing the component lookup label.

The motion controller remembers real object poses and visibility, moves those objects instead of proxy diagrams, retains selected surface anchors through movement and restores the fitted rig on completion/exit or mid-animation cancellation. Next/previous targets are clamped to the six-step range. Factory sensor cables and electronics remain hidden in this first build phase; they are not shown as detached from moving sensor housings.

Two assembly tests and focused strict TypeScript pass. `inspect-refill-foundation.cjs` passes desktop/phone all six actual part selections/highlights/labels, intermediate fitting poses and exact moving-anchor displacement, reverse tank lift/refit, unique metadata IDs, actual base/tray and eight pad/tray/tank interfaces, empty tanks and hidden later hardware, fitted-pose/visibility restoration and mid-animation cancellation. A powered working refill trial remains available after returning from assembly/undo/cancellation. No page errors or horizontal overflow; desktop and phone foundation renders reviewed.

This is the first build phase, not full assembly completion. Dry supports/boards, pump fittings, attached sensor harness routing, tubing/wiring assembly, final presentation/coverage and production release checks remain pending. Directory-54 stays private and unregistered;100/150 completed.


## Dry electronics assembly checkpoint

Expanded the private refill foundation sequence to 28 individually instructed placements: wet supports and tanks, dry posts and shelf, six spacers, both boards, six screws and six underside nuts. Staging, fitting and fitted-part review are separate actions, so the next loose part does not obscure the current close-up. Actual selected surfaces and labels travel with the fitted part; automatic underside views expose the nuts. Nuts approach from below and turn only after shank engagement; the six illustrated turns are not a torque or thread-pitch simulation.

Four assembly unit tests and focused strict TypeScript pass. Native desktop and phone checks pass all 28 real-part selections, moving labels, reversible fitting, board/support contacts, cancellation restoration and subsequent working refill trial. Pump, attached sensors, tubing and wiring assembly remain pending. This is a private checkpoint, not a completed or published workshop; the completed count remains 100/150.


## Pump mounting assembly checkpoint

The private build now contains 38 placements. Ten new placements seat the prepared rigid pump frame, insert its two anchor bolts, raise and turn the separate lower nuts, slide the complete pump motor through the actual central bracket bore, insert the two front flange screws and seat their separate rear nuts. The frame/foot move together as a supplied rigid subassembly; this lesson does not fabricate or weld it. Anchor nuts approach from below; flange nuts approach from behind. Automatic rear framing follows the rear-nut steps. Original fitted geometry is preserved, with four new individually selectable nut owners and named washer/head/shank surfaces. Six illustrative turns are not a torque/pitch simulation.

Five assembly unit tests cover ordering, continuous three-axis staging and seated endpoints, separate accessible fasteners and final-only nut turning. Focused strict TypeScript passes. Native Chrome desktop/phone checks pass all 38 actual selections and highlights, label travel along all three axes, final rear-nut undo/refit, support contacts, cancellation restoration and subsequent working refill. Pump regression checks pass both sizes: four separate open nut bores, washer/plate/nut contact stacks, motor/bracket clearance, all four new nut selections/labels, actual roller motion and pause. Automatic lower-nut, front-screw and rear-nut close-up checks pass actual unchanged-camera visibility and direct surface click/label; the rear render was reviewed. The runner now requires exactly three captures, preventing a step-ID mismatch from silently skipping them. Inventory audit passes with 100 registered workshops. Sensor/cable placement, tube routing and electrical assembly are still pending; directory-54 remains private and the release total remains 100/150.


## Attached sensor placement checkpoint

The private sequence now has 44 placements. Each of three dry socket cradles seats before its sealed level sensor. The socket and three actual conductors appear together with that sensor; only the sensor translates 30 mm onto the outer tank wall. The socket stays in its cradle. A live constant-length slack-curve solution bends each of the nine factory conductors between the moving sealed exit and fixed socket, retaining the nominal 515 mm route including its 8 mm connector envelope. This is an authored cable-routing animation, not a gravity or elastic-material solver. Sensor close-ups frame the moving housing rather than zooming out to the entire cable route.

Six sequence tests and four cable-placement tests pass, including all nine routes at eight offsets, exact endpoints/nominal lengths and invalid-offset rejection. Direct rendered ring-centre measurements exposed 0.9–1.3 mm chord shortening at 240 segments; 600 segments keep staged and seated cable centrelines within 0.5 mm of the 507 mm exposed route. Geometry replacement disposes previous GPU buffers and lets TubeGeometry.copy maintain its own path metadata. Automatic source/lower/upper close-ups pass direct visible-triangle clicks with exactly three required captures; the source render was reviewed. Native desktop/phone 44-step placement, return/undo, cancellation and subsequent powered refill checks pass. All nine rendered cable centreline/endpoints and original socket/contact selection checks pass both sizes. A further 61-offset supply-route test found the low conductor crossing the raised tray lip during movement; a temporary smooth 4 mm lift now clears the lip while the constant-length solver retains both endpoints and nominal length. The final native desktop/phone run passes actual rendered cable-vertex clearance against the front-lip volume during every sampled supply-placement frame, cable endpoint/length checks for all three moving sensors, all 44 real-part selections/highlights/labels, reverse fitting, pose/visibility restoration, cancellation and the subsequent working refill trial. No page errors or horizontal overflow. Ten unit checks and focused strict TypeScript pass. The native click runner waits for automatic stage selection and safely waits for a real anchor rather than dereferencing a transient null label. Tubing, removable electrical extensions and full public release verification remain pending. Directory-54 remains private; completed total stays 100/150.


## Continuous tubing assembly checkpoint

The private sequence now has 48 placements: both rim saddles seat before the intake and outlet routing steps. Each hollow hose retains its actual pump port while its free end lowers vertically through the guide. The upper slack bend changes height to preserve the original route length. Intake staging lifts the tip 100 mm and outlet staging lifts it 30 mm, both above the guide; fitted endpoints remain 16 mm and 90 mm respectively. This is a constant-length authored routing illustration rather than a material/gravity solver. The 5 mm OD / 3.5 mm ID bore is retained throughout the actual extruded geometry.

Two hose tests cover 41 poses per side, nominal length, fixed port and moving tip, guide clearance, final floor/air-gap clearance and invalid placement rejection. Seven sequence tests pass, as does focused strict TypeScript. Native desktop/phone checks pass all 48 placements, both fixed-port constant-length moving hollow hoses, actual upper-bend label travel during reverse fitting, cancellation/restore and subsequent working refill. The click runner targets the moving upper bend rather than incorrectly requiring a label on the stationary pump-side hose section to move. Desktop/phone plumbing regression passes actual pump continuity, open ends, tank-wall clearance, rim contact, guide bores and selections/highlights/labels. Thirteen unit checks and the inventory audit pass. All four automatic guide/hose views pass unchanged-camera visible-triangle selection and attached labels; exactly four captures are required. Intake and receiving-guide renders were reviewed. No page errors or horizontal overflow. This checkpoint is verified and remains private pending electrical assembly and full release gates. Electrical assembly and public release verification remain pending. Directory-54 remains private; completed total stays 100/150.


## Sensor distribution and feed insertion checkpoint

The private assembly sequence now has 53 placements. The real mini breadboard seats on the dry shelf before the ground and 5 V feeds. Each feed has separate Uno-end and distribution-end insertion steps. Both metal pins start 12 mm above their sockets; the Uno end seats while the distribution end remains raised, then the distribution pin seats while the Uno end stays fixed. Actual pins and boots move with a constant-length cubic wire route; the two feed domains remain separate and power stays disconnected. Shared wire roots appear once and persist across their second-end step.

Seven sequence checks plus three feed-specific tests pass ordering, both endpoint states, 201 sampled poses per feed, nominal length, both boot joins and invalid offsets. Focused strict TypeScript passes. Native desktop/phone checks pass all 53 placements, four independent feed-end movements, constant wire lengths and actual boot joins, moving selected-wire label undo/refit, support contacts, cancellation/restore and subsequent working refill. Distribution regression passes both sizes: the actual designated metal contact instances remain isolated, spare holes stay unobstructed, the board rests on the shelf, both feeds have exact pin/boot/socket fits and all distribution/feed selections/highlights/labels work. Sixteen related unit checks and the inventory audit pass. All five automatic distribution/feed stage views pass actual visible-triangle clicks and attached labels, with exactly five required captures. The first Uno-ground-end render was reviewed and shows the other pin raised. Descriptions now explain the intended contact assignments without claiming that staged pins are already connected. No page errors or horizontal overflow. Sensor extensions, motor wiring and power assembly plus full public release verification remain pending. Directory-54 stays private; count remains 100/150.


## Nine independent sensor extension assemblies (private)

The private sequence now has 71 placements. All nine removable extensions have separate horizontal factory-socket and vertical Uno/distribution insertion steps. Ground, VCC and signal are fitted for each of the three sensors, with dedicated rows and D4/D2/D3 destinations identified in the instruction cards. Both contacts start 12 mm clear; the first remains seated while the second fits. Actual metal pins/boots and the wire move together. The original sealed 515 mm factory conductors remain intact.

A constant-length two-cubic slack route preserves both boot joins and the original fully fitted path. A shortened straight approach while the board pin is raised prevents source VCC/GND reversal cusps; final routing remains unchanged. Three extension tests cover all nine two-end sequences, 81 poses each, held opposite ends, nominal lengths, endpoints, smooth downward board approaches, final-path continuity and invalid offsets. Seven sequence tests and focused strict TypeScript pass. Native desktop/phone checks pass all 71 placements, all 18 extension-end insertions, opposite-end holds, both actual boot joins, nominal wire lengths, smooth downward approaches, selected-label undo/refit, support restoration, cancellation and subsequent working refill. Detailed extension regression passes all nine actual wire endpoints, eighteen inserted pin envelopes and selections/highlights/labels on both sizes. Nineteen related unit tests and the inventory audit pass. Current-end close-ups frame the actual moving pin/boot with its full insertion envelope; the camera test clicks only meshes inside that connector group. The initial rear-header D2 view was occluded, so signal-pin views now approach from the rear. All 36 endpoint views pass: 18 on desktop and 18 at 390 px. Each view requires a visible triangle from the current connector group, a real surface click, its label and an exact 18-capture count per viewport. Revised desktop and mobile D2 renders were reviewed; the actual pin/boot and concise destination label remain clear. No page errors or horizontal overflow in the full native assembly/contact checks. Surface captions now name the destination (D4/D2/D3, 5 V or GND). Motor wiring, power assembly and full public release verification remain pending. Directory-54 remains private; public workshop count stays 100/150.


## Motor sockets and release-clamp assembly (private)

The private sequence now contains 79 placements. Each motor lead has four distinct actions: seat the slotted motor socket, depress the matching driver release, insert the stripped copper end horizontally, then release the spring onto it. The opposite output remains closed. Actual lever/spring meshes move together using the existing authored driver stroke; no shared Tap driver defaults were changed. Each wire remains joined to its stripped conductor and motor boot with constant route length. The outer route and rear bend share displacement to retain length and stay outside the shelf posts. Copper side faces have four axial segments so its small exposed section can be selected in the actual terminal opening.

Three motor tests pass the ordered contact states, 161 poses per lead, nominal lengths, endpoint joins, held-open insertion, closed retention and invalid offsets. Seven sequence tests and focused strict TypeScript pass. Native desktop/phone checks pass all 79 placements and eight motor actions, actual lever/spring travel, held opposite output, constant wire lengths, actual copper/boot joins, selected-label reverse fitting, cancellation/restoration and subsequent working refill. The runner now selects the current extension connector, matching the current-end close-up, instead of requiring a distant wire-loop label to remain on screen. Motor contact regression passes both sizes: lower-contact/copper/spring interfaces, slotted sockets and motor tabs, wire joins, hardware clearance, actual selections/highlights/labels. Twenty-two related unit checks and the inventory audit pass. All 16 motor close-ups pass (eight per viewport), with direct physical-part clicks and labels. A projected-surface ray grid supplements triangle-centre sampling for the small copper section exposed outside the terminal; first-hit ownership, real click, highlight and label checks are retained. Socket and copper renders were reviewed on desktop, plus the negative-clamp mobile render. No page errors or horizontal overflow in the full native assembly/contact runs. Ground-reference, signal/power harness and supply assembly plus full public release verification remain pending. Before reference wiring, include the instructor-prepared soldered ground header with the driver board placement rather than attempting to move a finished solder joint through the board later. Directory-54 stays private; public count remains 100/150.


## Prepared driver header and two-end ground reference (private)

The private sequence now has 81 placements. The GND-only header is part of the instructor-prepared driver placement, moving with its PCB and solder joint before mounting. The reference jumper then appears separately: its open female sleeve seats over that header before the male contact seats in Uno GND-P2. The opposite end remains raised/seated as appropriate; the black wire retains nominal length and both boot joins. Its purpose is a shared control-voltage reference, with positive supplies kept separate and motor current on the independent return.

Three reference tests cover preparation/ordering, 161 insertion poses, held opposite ends, both boot joins, nominal length and invalid offsets. Seven sequence tests and focused strict TypeScript pass. Native desktop/phone checks pass all 81 placements: the prepared header stays fixed relative to its PCB, both reference contacts insert independently, the opposite end holds, wire length/actual boot joins remain constant, selected-label reverse fitting works, cancellation restores the model and the subsequent refill trial runs. Ground-reference regression passes both sizes: actual GND bore, pierced base and solder, paired leaves/header tip, wire/boot surfaces and all four selections/highlights/labels. Twenty-five related unit checks and the inventory audit pass. Both reference close-ups initially pass on desktop and mobile. Visual review found the long female-socket caption covering too much of the connector, so surface captions are shortened to Driver GND socket / Uno GND-P2 pin, with full explanations retained in the panel. The final four close-ups pass direct surface clicks and visible labels (two per viewport). Reference callouts now use longer leaders scaled to canvas height (minimum 76 px) so captions stay above the small connector bodies. Desktop and mobile socket renders were reviewed after the spacing change; the housing remains unobstructed. No page errors or horizontal overflow in the full native assembly/contact runs. Signal/power harness, source/USB assembly and full public release checks remain pending. Directory-54 remains private; public total stays 100/150.
